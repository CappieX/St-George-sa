import {
  SanjawProviderError,
  codeFromStatus,
  normalizeProviderError,
} from "../../services/errors";
import type { ProviderSettings } from "../../config";
import type { ProviderId } from "../../types";
import type {
  AiProvider,
  CompletionRequest,
  CompletionResult,
  ProviderCapabilities,
  StreamEvent,
  TokenUsage,
} from "./types";

/**
 * Shared transport for OpenAI-compatible chat-completions APIs.
 *
 * Groq and OpenAI both speak this protocol, so their adapters are thin
 * instantiations of this class; only the base URL, model and credentials
 * differ. Provider-specific behaviour must stay inside these adapters, never in
 * the orchestrator.
 */

type ChatCompletionChunk = {
  choices?: { delta?: { content?: string | null } }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  } | null;
};

type ChatCompletionResponse = {
  choices?: { message?: { content?: string | null } }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  } | null;
};

function toUsage(usage: ChatCompletionChunk["usage"]): TokenUsage | undefined {
  if (!usage) return undefined;
  return {
    promptTokens: usage.prompt_tokens,
    completionTokens: usage.completion_tokens,
    totalTokens: usage.total_tokens,
  };
}

/** Splits an SSE byte stream into trimmed data lines. */
async function* readSseLines(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index = buffer.indexOf("\n");
      while (index !== -1) {
        const line = buffer.slice(0, index).trim();
        buffer = buffer.slice(index + 1);
        if (line.length > 0) yield line;
        index = buffer.indexOf("\n");
      }
    }
    const tail = buffer.trim();
    if (tail.length > 0) yield tail;
  } finally {
    reader.releaseLock();
  }
}

function combineSignals(
  signal: AbortSignal | undefined,
  timeoutMs: number,
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", onAbort, { once: true });
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    },
  };
}

export class OpenAiCompatibleProvider implements AiProvider {
  readonly id: ProviderId;
  readonly model: string;
  readonly capabilities: ProviderCapabilities = {
    streaming: true,
    tools: false,
    json: false,
  };

  constructor(private readonly settings: ProviderSettings) {
    this.id = settings.id;
    this.model = settings.model;
  }

  isConfigured(): boolean {
    return this.settings.apiKey !== null;
  }

  private headers(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.settings.apiKey ?? ""}`,
    };
  }

  private body(request: CompletionRequest, stream: boolean) {
    return JSON.stringify({
      model: this.settings.model,
      messages: [
        { role: "system", content: request.system },
        ...request.messages.map((turn) => ({
          role: turn.role,
          content: turn.content,
        })),
      ],
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens,
      stream,
      ...(stream ? { stream_options: { include_usage: true } } : {}),
    });
  }

  private async send(
    request: CompletionRequest,
    stream: boolean,
  ): Promise<{ response: Response; cleanup: () => void }> {
    if (!this.isConfigured()) {
      throw new SanjawProviderError(
        "not_configured",
        `${this.id} is not configured`,
        { providerId: this.id },
      );
    }
    const { signal, cleanup } = combineSignals(
      request.signal,
      this.settings.timeoutMs,
    );
    try {
      const response = await fetch(`${this.settings.baseUrl}/chat/completions`, {
        method: "POST",
        headers: this.headers(),
        body: this.body(request, stream),
        signal,
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        cleanup();
        throw new SanjawProviderError(
          codeFromStatus(response.status),
          `${this.id} responded ${response.status}${detail ? `: ${detail.slice(0, 200)}` : ""}`,
          { status: response.status, providerId: this.id },
        );
      }
      return { response, cleanup };
    } catch (error) {
      cleanup();
      if (request.signal?.aborted) {
        throw new SanjawProviderError("aborted", "Request cancelled", {
          providerId: this.id,
        });
      }
      throw normalizeProviderError(error, this.id);
    }
  }

  async complete(request: CompletionRequest): Promise<CompletionResult> {
    const { response, cleanup } = await this.send(request, false);
    try {
      const json = (await response.json()) as ChatCompletionResponse;
      const text = json.choices?.[0]?.message?.content ?? "";
      return {
        text,
        usage: toUsage(json.usage),
        model: this.settings.model,
        provider: this.id,
      };
    } catch (error) {
      throw normalizeProviderError(error, this.id);
    } finally {
      cleanup();
    }
  }

  async *stream(request: CompletionRequest): AsyncGenerator<StreamEvent, void, void> {
    const { response, cleanup } = await this.send(request, true);
    const body = response.body;
    if (!body) {
      cleanup();
      throw new SanjawProviderError("server", "Empty stream body", {
        providerId: this.id,
      });
    }

    try {
      for await (const line of readSseLines(body)) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") return;
        let chunk: ChatCompletionChunk;
        try {
          chunk = JSON.parse(payload) as ChatCompletionChunk;
        } catch {
          continue;
        }
        const delta = chunk.choices?.[0]?.delta?.content;
        if (delta) yield { type: "delta", text: delta };
        const usage = toUsage(chunk.usage);
        if (usage) yield { type: "usage", usage };
      }
    } catch (error) {
      if (request.signal?.aborted) {
        throw new SanjawProviderError("aborted", "Request cancelled", {
          providerId: this.id,
        });
      }
      throw normalizeProviderError(error, this.id);
    } finally {
      cleanup();
    }
  }
}
