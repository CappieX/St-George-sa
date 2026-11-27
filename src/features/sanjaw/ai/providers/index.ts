import { getSanjawConfig } from "../../config";
import type { ProviderId } from "../../types";
import { GeminiProvider } from "./gemini";
import { LocalKnowledgeProvider } from "./local";
import { OpenAiCompatibleProvider } from "./openai-compatible";
import type { AiProvider } from "./types";

export type { AiProvider } from "./types";

/**
 * Builds the concrete provider set from configuration.
 *
 * Adapters are constructed once and reused. No provider credential is ever
 * placed in a response payload — only `isConfigured()` is observable.
 */
export function createProviders(): Map<ProviderId, AiProvider> {
  const config = getSanjawConfig();
  const providers = new Map<ProviderId, AiProvider>();
  providers.set("groq", new OpenAiCompatibleProvider(config.providers.groq));
  providers.set("openai", new OpenAiCompatibleProvider(config.providers.openai));
  providers.set("gemini", new GeminiProvider(config.providers.gemini));
  providers.set("mock", new LocalKnowledgeProvider());
  return providers;
}
