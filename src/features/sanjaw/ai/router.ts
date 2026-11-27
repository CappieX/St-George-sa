import { getSanjawConfig } from "../config";
import type { ProviderId } from "../types";
import {
  SanjawProviderError,
  normalizeProviderError,
} from "../services/errors";
import {
  recordProviderFailure,
  recordProviderSuccess,
} from "../services/health";
import { recordUsage } from "../services/usage";
import type {
  AiProvider,
  CompletionRequest,
  CompletionResult,
  StreamEvent,
  TokenUsage,
} from "./providers/types";

/**
 * Provider router — the single place that decides which provider answers.
 *
 * It walks the configured priority order (Groq → OpenAI → Gemini), retries
 * transient failures a bounded number of times, and falls back to the next
 * provider on rate limits, timeouts and temporary server errors. Invalid
 * requests are never retried. The offline `mock` provider ends the chain so a
 * response is always produced.
 *
 * The orchestrator depends on this class, never on an individual provider.
 */

/** Emitted once a provider has been selected, before any tokens arrive. */
export type RouterProviderEvent = {
  type: "provider";
  providerId: ProviderId;
  model: string;
};

export type RouterStreamEvent = StreamEvent | RouterProviderEvent;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class ProviderRouter {
  constructor(
    private readonly providers: Map<ProviderId, AiProvider>,
    private readonly order: ProviderId[],
  ) {}

  /** Whether at least one *real* (non-mock) provider is configured. */
  hasLiveProvider(): boolean {
    return this.order.some((id) => {
      const provider = this.providers.get(id);
      return id !== "mock" && Boolean(provider?.isConfigured());
    });
  }

  /** The ordered list of providers that can actually be called. */
  private chain(): AiProvider[] {
    const config = getSanjawConfig();
    const chain: AiProvider[] = [];
    const seen = new Set<ProviderId>();

    for (const id of this.order) {
      const provider = this.providers.get(id);
      if (provider?.isConfigured() && !seen.has(id)) {
        chain.push(provider);
        seen.add(id);
      }
    }

    const mock = this.providers.get("mock");
    if (mock && !seen.has("mock")) chain.push(mock);

    void config;
    return chain;
  }

  private maxRetriesFor(id: ProviderId): number {
    return getSanjawConfig().providers[id].maxRetries;
  }

  /**
   * Streams a completion, falling back across providers.
   *
   * A provider may only be abandoned *before* it has emitted a token; once
   * tokens have been sent the stream cannot be restarted, so the error is
   * surfaced instead.
   */
  async *stream(request: CompletionRequest): AsyncGenerator<RouterStreamEvent, void, void> {
    const chain = this.chain();
    if (chain.length === 0) {
      throw new SanjawProviderError(
        "not_configured",
        "No providers are available",
      );
    }

    let lastError: SanjawProviderError | null = null;

    for (const provider of chain) {
      const maxRetries = this.maxRetriesFor(provider.id);
      let emitted = false;

      for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
        const startedAt = Date.now();
        let usage: TokenUsage | undefined;

        try {
          for await (const event of provider.stream(request)) {
            if (event.type === "delta") {
              if (!emitted) {
                emitted = true;
                yield { type: "provider", providerId: provider.id, model: provider.model };
              }
              yield event;
            } else {
              usage = event.usage;
            }
          }

          recordProviderSuccess(provider.id);
          recordUsage({
            at: new Date().toISOString(),
            providerId: provider.id,
            model: provider.model,
            ok: true,
            latencyMs: Date.now() - startedAt,
            promptTokens: usage?.promptTokens,
            completionTokens: usage?.completionTokens,
            totalTokens: usage?.totalTokens,
          });
          return;
        } catch (error) {
          const normalized = normalizeProviderError(error, provider.id);
          recordProviderFailure(provider.id, normalized.message);
          recordUsage({
            at: new Date().toISOString(),
            providerId: provider.id,
            model: provider.model,
            ok: false,
            latencyMs: Date.now() - startedAt,
            errorCode: normalized.code,
          });
          lastError = normalized;

          // Client cancelled, or the stream is already partially delivered.
          if (normalized.code === "aborted") throw normalized;
          if (emitted) throw normalized;
          // Non-retryable (auth, bad request) — try the next provider directly.
          if (!normalized.retryable) break;
          if (attempt < maxRetries) {
            await sleep(200 * (attempt + 1));
            continue;
          }
          break;
        }
      }
    }

    throw (
      lastError ??
      new SanjawProviderError("unknown", "Every provider failed to respond")
    );
  }

  /** Non-streaming completion, used by lightweight capability calls. */
  async complete(request: CompletionRequest): Promise<CompletionResult> {
    const chain = this.chain();
    let lastError: SanjawProviderError | null = null;

    for (const provider of chain) {
      const startedAt = Date.now();
      try {
        const result = await provider.complete(request);
        recordProviderSuccess(provider.id);
        recordUsage({
          at: new Date().toISOString(),
          providerId: provider.id,
          model: provider.model,
          ok: true,
          latencyMs: Date.now() - startedAt,
          promptTokens: result.usage?.promptTokens,
          completionTokens: result.usage?.completionTokens,
          totalTokens: result.usage?.totalTokens,
        });
        return result;
      } catch (error) {
        const normalized = normalizeProviderError(error, provider.id);
        recordProviderFailure(provider.id, normalized.message);
        recordUsage({
          at: new Date().toISOString(),
          providerId: provider.id,
          model: provider.model,
          ok: false,
          latencyMs: Date.now() - startedAt,
          errorCode: normalized.code,
        });
        lastError = normalized;
        if (normalized.code === "aborted") throw normalized;
      }
    }

    throw (
      lastError ??
      new SanjawProviderError("unknown", "Every provider failed to respond")
    );
  }
}
