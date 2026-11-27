import type {
  AiProvider,
  CompletionRequest,
  CompletionResult,
  ProviderCapabilities,
  StreamEvent,
} from "./types";

/**
 * Local knowledge provider — the offline fallback.
 *
 * When no real provider is configured, Sanjaw must still answer from the club's
 * verified archive rather than failing. This provider composes a grounded,
 * clearly-labelled answer from the evidence the orchestrator already gathered
 * (see {@link import("./types").GroundingContext}) and streams it in small
 * chunks so the widget's streaming path is exercised identically.
 *
 * It never claims to be a language model and never invents facts.
 */
export class LocalKnowledgeProvider implements AiProvider {
  readonly id = "mock" as const;
  readonly model = "sanjaw-local";
  readonly capabilities: ProviderCapabilities = {
    streaming: true,
    tools: false,
    json: false,
  };

  isConfigured(): boolean {
    return true;
  }

  private compose(request: CompletionRequest): string {
    const grounding = request.grounding;
    const locale = grounding?.locale ?? "am";
    const am = locale === "am";
    const lines: string[] = [];

    lines.push(
      am
        ? "እኔ ሳንጃው ነኝ። የቀጥታ የ AI አገልግሎት ገና አልተገናኘም፣ ስለዚህ በተረጋገጠው የክለብ ማህደር ላይ ተመስርቼ እመልሳለሁ።"
        : "I'm Sanjaw. The live AI service isn't connected yet, so I'm answering from the club's verified archive.",
    );

    const toolResults = grounding?.toolResults ?? [];
    const facts = grounding?.facts ?? [];

    if (toolResults.length > 0) {
      lines.push("");
      lines.push(am ? "ካገኘሁት መረጃ፦" : "Here's what I found:");
      for (const result of toolResults) {
        lines.push(`• ${result.label}: ${result.text}`);
      }
    } else if (facts.length > 0) {
      lines.push("");
      lines.push(am ? "ካገኘሁት መረጃ፦" : "Here's what I found:");
      for (const fact of facts.slice(0, 4)) {
        lines.push(`• ${fact.title} — ${fact.snippet}`);
      }
    } else {
      lines.push("");
      lines.push(
        am
          ? "ለዚህ ጥያቄ በተረጋገጠው ማህደር ውስጥ መረጃ አላገኘሁም። ከተረጋገጠ መረጃ ውጭ አልፈጥርም።"
          : "I couldn't find verified information for that in the archive, and I won't invent any.",
      );
    }

    const unavailable = grounding?.unavailable ?? [];
    if (unavailable.length > 0) {
      lines.push("");
      lines.push(am ? "ማስታወሻ፦" : "Note:");
      for (const note of unavailable) lines.push(`• ${note}`);
    }

    return lines.join("\n");
  }

  async complete(request: CompletionRequest): Promise<CompletionResult> {
    return {
      text: this.compose(request),
      model: this.model,
      provider: this.id,
    };
  }

  async *stream(request: CompletionRequest): AsyncGenerator<StreamEvent, void, void> {
    const text = this.compose(request);
    // Split on whitespace but keep it, so the rendered text is unchanged.
    for (const token of text.split(/(\s+)/)) {
      if (!token) continue;
      yield { type: "delta", text: token };
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }
}
