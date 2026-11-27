import type { Locale } from "@/i18n/config";

/**
 * Shared, transport-level types for Sanjaw (ሳንጃው).
 *
 * These describe the contract between the browser widget and the server API,
 * so they are deliberately free of server-only concerns and safe to import
 * from client components.
 */

/* -------------------------------------------------------------------------- */
/* Providers                                                                   */
/* -------------------------------------------------------------------------- */

/** Identifiers for the pluggable AI providers. `mock` is the offline local one. */
export type ProviderId = "groq" | "openai" | "gemini" | "mock";

export type ProviderHealthStatus = "healthy" | "degraded" | "unavailable";

export type ProviderHealthReport = {
  id: ProviderId;
  configured: boolean;
  status: ProviderHealthStatus;
  consecutiveFailures: number;
  lastCheckedAt: string | null;
  lastError?: string;
};

/* -------------------------------------------------------------------------- */
/* Conversation                                                                */
/* -------------------------------------------------------------------------- */

export type ChatRole = "user" | "assistant";

export type Citation = {
  id: string;
  title: string;
  /** Where the fact came from, e.g. "club profile", "news archive". */
  sourceType: string;
  href?: string;
  externalUrl?: string;
  snippet?: string;
  verification: "verified" | "snapshot" | "unverified" | "missing";
};

/** A structured card the widget can render (result, fixture, player, link…). */
export type SanjawCard =
  | {
      kind: "match";
      title: string;
      competition?: string;
      homeTeam: string;
      awayTeam: string;
      homeScore?: number | null;
      awayScore?: number | null;
      status: string;
      freshness: "static-historical" | "scheduled" | "completed" | "live-unavailable";
      href?: string;
    }
  | {
      kind: "player";
      title: string;
      position?: string;
      shirtNumber?: number | null;
      team?: string;
      href?: string;
    }
  | {
      kind: "standing";
      title: string;
      competition?: string;
      rows: {
        position: number;
        club: string;
        played?: number | null;
        points?: number | null;
        isOwnClub?: boolean;
      }[];
    }
  | {
      kind: "link";
      title: string;
      description?: string;
      href: string;
    };

export type ToolExecutionSummary = {
  tool: string;
  capabilityId: string;
  label: string;
  ok: boolean;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  /** True while tokens are still streaming into `content`. */
  streaming?: boolean;
  citations?: Citation[];
  cards?: SanjawCard[];
  tools?: ToolExecutionSummary[];
  /** Set when the assistant turn failed and can be retried. */
  error?: { code: string; message: string; retryable: boolean };
};

export type QuickAction = { id: string; label: string; prompt: string };

/* -------------------------------------------------------------------------- */
/* API contract                                                                */
/* -------------------------------------------------------------------------- */

export type SanjawChatRequest = {
  /** Prior turns plus the newest user message, oldest first. */
  messages: { role: ChatRole; content: string }[];
  locale: Locale;
  /** Anonymous conversation identifier; never used as an identity. */
  sessionId?: string;
  /** Whether the visitor opted into persistent memory for this browser. */
  memoryConsent?: boolean;
};

export type SanjawStreamEvent =
  | { type: "start"; messageId: string; provider: ProviderId; model: string }
  | { type: "status"; label: string }
  | { type: "delta"; text: string }
  | { type: "tool"; tool: ToolExecutionSummary }
  | { type: "citations"; citations: Citation[] }
  | { type: "cards"; cards: SanjawCard[] }
  | { type: "done"; messageId: string; provider: ProviderId; model: string }
  | {
      type: "error";
      code: string;
      message: string;
      retryable: boolean;
    };

/** GET /api/sanjaw/chat — honest runtime status for the widget. */
export type SanjawStatus = {
  live: boolean;
  providers: ProviderHealthReport[];
  personalityVersion: string;
  capabilities: {
    id: string;
    name: string;
    availability: "available" | "degraded" | "unavailable";
  }[];
};

export type SanjawFeedbackRequest = {
  sessionId?: string;
  messageId: string;
  rating: "up" | "down";
  comment?: string;
};
