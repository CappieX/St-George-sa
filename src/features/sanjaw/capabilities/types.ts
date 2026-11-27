import type { Locale } from "@/i18n/config";
import type { LocalizedText } from "@/types/content";
import type { GroundingFact } from "../ai/providers/types";
import type { SanjawCard } from "../types";

/**
 * Dynamic capability contracts (spec §8).
 *
 * A capability is a self-contained skill the assistant can use: it declares its
 * identity, the tools it exposes, the server-side permissions it relies on and
 * the handler that executes a tool. The orchestrator discovers capabilities
 * dynamically and never hard-codes a list, so capabilities can be enabled or
 * disabled without touching the orchestrator.
 */

export type CapabilityCategory =
  | "club"
  | "match"
  | "news"
  | "navigation"
  | "assistant"
  | "analysis";

/** Whether a capability can currently serve an answer from real data. */
export type CapabilityAvailability = "available" | "degraded" | "unavailable";

export type ToolParameterType = "string" | "number" | "boolean";

export type ToolParameter = {
  name: string;
  type: ToolParameterType;
  description: string;
  required?: boolean;
};

export type ToolDefinition = {
  id: string;
  name: string;
  description: string;
  parameters: ToolParameter[];
};

/** The context the orchestrator hands to a capability's handler. */
export type CapabilityContext = {
  query: string;
  locale: Locale;
  /** Terms the orchestrator extracted that may identify entities (names…). */
  entities: string[];
  sessionId?: string;
};

/** The normalized result of running a tool. */
export type ToolResult = {
  toolId: string;
  capabilityId: string;
  /** Short, human-readable label for the "used a tool" status line. */
  label: string;
  /** False when the capability could not produce an answer from real data. */
  ok: boolean;
  /** Grounding text handed to the model (plain text; both languages allowed). */
  text: string;
  facts: GroundingFact[];
  cards: SanjawCard[];
  /** Notes about data that is genuinely not available (never fabricated). */
  unavailable: string[];
};

export type CapabilityDefinition = {
  id: string;
  name: LocalizedText;
  description: string;
  category: CapabilityCategory;
  version: string;
  /** Internal, server-side permissions this capability relies on. */
  permissions: string[];
  /** Intent keywords (per locale) the orchestrator matches against a turn. */
  triggers: { am: string[]; en: string[] };
  tools: ToolDefinition[];
  /** Whether the capability's data source can currently serve an answer. */
  availability(): CapabilityAvailability;
  /**
   * Executes one of the capability's tools. Arguments are validated inside the
   * handler — the model never supplies unvalidated arguments.
   */
  execute(
    toolId: string,
    context: CapabilityContext,
  ): Promise<ToolResult> | ToolResult;
};

/** Admin-controlled state for a capability (spec §8, §16). */
export type CapabilityConfig = {
  id: string;
  enabled: boolean;
  settings: Record<string, unknown>;
};

export type RegisteredCapability = {
  definition: CapabilityDefinition;
  enabled: boolean;
  settings: Record<string, unknown>;
};
