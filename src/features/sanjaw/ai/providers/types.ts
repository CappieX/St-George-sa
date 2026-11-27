import type { ProviderId } from "../../types";

/** Capability flags a provider advertises to the orchestrator. */
export type ProviderCapabilities = {
  streaming: boolean;
  tools: boolean;
  json: boolean;
};

export type ChatTurn = { role: "system" | "user" | "assistant"; content: string };

/**
 * A minimal, layer-neutral view of grounded evidence.
 *
 * The orchestrator builds this from its richer knowledge/capability results so
 * a provider that can compose answers itself (the local provider) does not need
 * to import the knowledge or capability modules.
 */
export type GroundingFact = {
  title: string;
  snippet: string;
  sourceType: string;
  href?: string;
};

export type GroundingToolResult = { label: string; text: string };

export type GroundingContext = {
  locale: "am" | "en";
  facts: GroundingFact[];
  toolResults: GroundingToolResult[];
  /** Human-readable notes about data that is genuinely not available. */
  unavailable: string[];
};

export type CompletionRequest = {
  system: string;
  messages: ChatTurn[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  signal?: AbortSignal;
  grounding?: GroundingContext;
};

export type TokenUsage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
};

export type CompletionResult = {
  text: string;
  usage?: TokenUsage;
  model: string;
  provider: ProviderId;
};

export type StreamEvent =
  | { type: "delta"; text: string }
  | { type: "usage"; usage: TokenUsage };

/** The contract every AI provider must satisfy. */
export interface AiProvider {
  readonly id: ProviderId;
  readonly model: string;
  readonly capabilities: ProviderCapabilities;
  /** Whether the provider has everything it needs to be called. */
  isConfigured(): boolean;
  complete(request: CompletionRequest): Promise<CompletionResult>;
  stream(request: CompletionRequest): AsyncGenerator<StreamEvent, void, void>;
}
