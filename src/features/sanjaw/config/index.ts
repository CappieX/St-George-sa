import { getServerEnv, type ServerEnv } from "@/config/env.server";
import type { ProviderId } from "../types";

/**
 * Server-only Sanjaw configuration.
 *
 * Values come from the centralized environment module in `@/config/env.server`,
 * which validates them with Zod and keeps credentials server-side. The browser
 * only ever learns whether a provider is *configured*, never its credential.
 */

export type ProviderSettings = {
  id: ProviderId;
  /** `null` when the provider has no key and therefore cannot be called. */
  apiKey: string | null;
  baseUrl: string;
  model: string;
  timeoutMs: number;
  maxRetries: number;
};

export type SanjawConfig = {
  /** Real providers in fallback priority order (mock is appended internally). */
  providerOrder: ProviderId[];
  providers: Record<ProviderId, ProviderSettings>;
  defaultLocale: "am" | "en";
  temperature: number;
  maxTokens: number;
  /** How many past turns are sent to the model. */
  historyWindow: number;
  rateLimit: { limit: number; windowMs: number };
  /** Number of knowledge documents retrieved per turn. */
  retrievalLimit: number;
};

type RealProviderId = Exclude<ProviderId, "mock">;

const DEFAULT_BASE_URLS: Record<RealProviderId, string> = {
  groq: "https://api.groq.com/openai/v1",
  openai: "https://api.openai.com/v1",
  gemini: "https://generativelanguage.googleapis.com/v1beta",
};

const DEFAULT_MODELS: Record<RealProviderId, string> = {
  groq: "llama-3.3-70b-versatile",
  openai: "gpt-4o-mini",
  gemini: "gemini-1.5-flash",
};

const REAL_PROVIDERS: RealProviderId[] = ["groq", "openai", "gemini"];

/**
 * Per-provider values are read through explicit switches rather than dynamic
 * key lookups, so each credential is referenced by name and stays greppable.
 */
function providerApiKey(env: ServerEnv, id: RealProviderId): string | null {
  switch (id) {
    case "groq":
      return env.GROQ_API_KEY ?? null;
    case "openai":
      return env.OPENAI_API_KEY ?? null;
    case "gemini":
      return env.GEMINI_API_KEY ?? null;
  }
}

function providerBaseUrl(env: ServerEnv, id: RealProviderId): string {
  switch (id) {
    case "groq":
      return env.GROQ_BASE_URL ?? DEFAULT_BASE_URLS.groq;
    case "openai":
      return env.OPENAI_BASE_URL ?? DEFAULT_BASE_URLS.openai;
    case "gemini":
      return env.GEMINI_BASE_URL ?? DEFAULT_BASE_URLS.gemini;
  }
}

function providerModel(env: ServerEnv, id: RealProviderId): string {
  switch (id) {
    case "groq":
      return env.SANJAW_GROQ_MODEL ?? DEFAULT_MODELS.groq;
    case "openai":
      return env.SANJAW_OPENAI_MODEL ?? DEFAULT_MODELS.openai;
    case "gemini":
      return env.SANJAW_GEMINI_MODEL ?? DEFAULT_MODELS.gemini;
  }
}

function isProviderId(value: string | undefined): value is ProviderId {
  return (
    value === "groq" ||
    value === "openai" ||
    value === "gemini" ||
    value === "mock"
  );
}

function resolveProviderOrder(env: ServerEnv): ProviderId[] {
  const configured = [
    env.SANJAW_PRIMARY_PROVIDER,
    env.SANJAW_SECONDARY_PROVIDER,
    env.SANJAW_TERTIARY_PROVIDER,
  ].filter(isProviderId);

  if (configured.length === 0) return [...REAL_PROVIDERS];

  // Keep the declared order, drop unknown entries, and append any real provider
  // the operator forgot to list so a configured key is never silently ignored.
  const order: ProviderId[] = [];
  for (const id of configured) {
    if (!order.includes(id)) order.push(id);
  }
  for (const id of REAL_PROVIDERS) {
    if (!order.includes(id)) order.push(id);
  }
  return order;
}

function buildProviders(env: ServerEnv): Record<ProviderId, ProviderSettings> {
  const timeoutMs = env.SANJAW_REQUEST_TIMEOUT_MS;
  const maxRetries = env.SANJAW_PROVIDER_MAX_RETRIES;

  const real = REAL_PROVIDERS.reduce(
    (acc, id) => {
      acc[id] = {
        id,
        apiKey: providerApiKey(env, id),
        baseUrl: providerBaseUrl(env, id),
        model: providerModel(env, id),
        timeoutMs,
        maxRetries,
      };
      return acc;
    },
    {} as Record<RealProviderId, ProviderSettings>,
  );

  return {
    ...real,
    mock: {
      id: "mock",
      apiKey: null,
      baseUrl: "",
      model: "sanjaw-local",
      timeoutMs,
      maxRetries: 0,
    },
  };
}

/** True when at least one real provider has a credential. */
export function hasLiveProvider(
  providers: Record<ProviderId, ProviderSettings>,
): boolean {
  return REAL_PROVIDERS.some((id) => providers[id].apiKey !== null);
}

let cached: SanjawConfig | null = null;

/** Resolves Sanjaw configuration once per server process. */
export function getSanjawConfig(): SanjawConfig {
  if (cached) return cached;
  const env = getServerEnv();
  cached = {
    providerOrder: resolveProviderOrder(env),
    providers: buildProviders(env),
    defaultLocale: "am",
    temperature: env.SANJAW_TEMPERATURE,
    maxTokens: env.SANJAW_MAX_TOKENS,
    historyWindow: env.SANJAW_HISTORY_WINDOW,
    rateLimit: {
      limit: env.SANJAW_RATE_LIMIT,
      windowMs: env.SANJAW_RATE_WINDOW_MS,
    },
    retrievalLimit: env.SANJAW_RETRIEVAL_LIMIT,
  };
  return cached;
}

export { REAL_PROVIDERS };
