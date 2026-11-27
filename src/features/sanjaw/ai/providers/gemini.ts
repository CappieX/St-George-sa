import {
  SanjawProviderError,
  codeFromStatus,
  normalizeProviderError,
} from "../../services/errors";
import type { ProviderSettings } from "../../config";
import type {
  AiProvider,
  CompletionRequest,
  CompletionResult,
  ProviderCapabilities,
  StreamEvent,
  TokenUsage,
} from "./types";

/**
 * Google Gemini adapter (REST `generateContent` / `streamGenerateContent`).
 *
 * Gemini speaks its own protocol rather than the OpenAI one, so it is
 * implemented directly here. Roles are mapped (`assistant` → `model`) and the
 * system prompt becomes `systemInstruction`.
 */

type GeminiPart = { text?: string };
type GeminiCandidate = { content?: { parts?: GeminiPart[] } };
type GeminiUsage = {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  totalTokenCount?: number;
};
type GeminiResponse = { candidates?: GeminiCandidate[]; usageMetadata?: GeminiUsage };

function toUsage(usage: GeminiUsage | undefined): TokenUsage | undefined {
  if (!usage) return undefined;
  return {
    promptTokens: usage.promptTokenCount,
    completionTokens: usage.candidatesTokenCount,
    totalTokens: usage.totalTokenCount,
  };
}

function extractText(response: GeminiResponse): string {
  const parts = response.candidates?.[0]?.content?.parts ?? [];
  return parts.map((part) => part.text ?? "").join("");
}

export class GeminiProvider implements AiProvider {
  readonly id = "gemini" as const;
  readonly model: string;
  readonly capabilities: ProviderCapabilities = {
    streaming: true,
    tools: false,
    json: false,
  };

  constructor(private readonly settings: ProviderSettings) {
    this.model = settings.model;
  }

  isConfigured(): boolean {
    return this.settings.apiKey !== null;
  }

  private body(request: CompletionRequest) {
    return JSON.stringify({
      systemInstruction: { parts: [{ text: request.system }] },
      contents: request.messages.map((turn) => ({
        role: turn.role === "assistant" ? "model" : "user",
        parts: [{ text: turn.content }],
      })),
      generationConfig: {
        temperature: request.temperature ?? 0.7,
        maxOutputTokens: request.maxTokens,
      },
    });
  }

  private url(method: "generateContent" | "streamGenerateContent", stream: boolean) {
    const suffix = stream ? "?alt=sse&key=" : "?key=";
    return `${this.settings.baseUrl}/models/${this.model}:${method}${suffix}${this.settings.apiKey ?? ""}`;
  }

  async complete(request: CompletionRequest): Promise<CompletionResult> {
    if (!this.isConfigured()) {
      throw new SanjawProviderError("not_configured", "gemini is not configured", {
        providerId: this.id,
      });
    }
    try {
      const response = await fetch(this.url("generateContent", false), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: this.body(request),
        signal: request.signal,
      });
      if (!response.ok) {
        throw new SanjawProviderError(
          codeFromStatus(response.status),
          `gemini responded ${response.status}`,
          { status: response.status, providerId: this.id },
        );
      }
      const json = (await response.json()) as GeminiResponse;
      return {
        text: extractText(json),
        usage: toUsage(json.usageMetadata),
        model: this.model,
        provider: this.id,
      };
    } catch (error) {
      if (request.signal?.aborted) {
        throw new SanjawProviderError("aborted", "Request cancelled", {
          providerId: this.id,
        });
      }
      throw normalizeProviderError(error, this.id);
    }
  }

  async *stream(request: CompletionRequest): AsyncGenerator<StreamEvent, void, void> {
    if (!this.isConfigured()) {
      throw new SanjawProviderError("not_configured", "gemini is not configured", {
        providerId: this.id,
      });
    }

    let response: Response;
    try {
      response = await fetch(this.url("streamGenerateContent", true), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: this.body(request),
        signal: request.signal,
      });
    } catch (error) {
      if (request.signal?.aborted) {
        throw new SanjawProviderError("aborted", "Request cancelled", {
          providerId: this.id,
        });
      }
      throw normalizeProviderError(error, this.id);
    }

    if (!response.ok) {
      throw new SanjawProviderError(
        codeFromStatus(response.status),
        `gemini responded ${response.status}`,
        { status: response.status, providerId: this.id },
      );
    }
    if (!response.body) {
      throw new SanjawProviderError("server", "Empty stream body", {
        providerId: this.id,
      });
    }

    const reader = response.body.getReader();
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
          if (line.startsWith("data:")) {
            const payload = line.slice(5).trim();
            if (payload && payload !== "[DONE]") {
              try {
                const json = JSON.parse(payload) as GeminiResponse;
                const text = extractText(json);
                if (text) yield { type: "delta", text };
                const usage = toUsage(json.usageMetadata);
                if (usage) yield { type: "usage", usage };
              } catch {
                // Ignore malformed keep-alive frames.
              }
            }
          }
          index = buffer.indexOf("\n");
        }
      }
    } catch (error) {
      if (request.signal?.aborted) {
        throw new SanjawProviderError("aborted", "Request cancelled", {
          providerId: this.id,
        });
      }
      throw normalizeProviderError(error, this.id);
    } finally {
      reader.releaseLock();
    }
  }
}
