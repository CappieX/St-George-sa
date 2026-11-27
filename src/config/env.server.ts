import "server-only";

import { z } from "zod";

/**
 * Server-only environment configuration.
 *
 * This is the single place the application reads secrets from. The `server-only`
 * guard makes importing it from a Client Component fail the build, so a
 * credential can never be pulled into the browser bundle.
 *
 * Validation is deliberately lazy: the module is imported by route handlers and
 * services, and parsing runs on first access. The application therefore still
 * builds and renders when optional integrations (an AI provider, Supabase, a
 * live football feed, the contact webhook) are not configured. A value that is
 * *present but malformed* fails fast with a clear error.
 *
 * Every error names the offending variable and never prints its value.
 */

/* -------------------------------------------------------------------------- */
/* Errors                                                                      */
/* -------------------------------------------------------------------------- */

/** Raised when present configuration is malformed, or a required value is absent. */
export class EnvConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvConfigurationError";
  }
}

/* -------------------------------------------------------------------------- */
/* Coercion helpers                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Empty and whitespace-only values are treated as "unset" rather than as an
 * empty string, so a blank line in `.env.local` reads as "not configured".
 */
function emptyToUndefined(value: unknown): unknown {
  return typeof value === "string" && value.trim() === "" ? undefined : value;
}

/** An optional, non-empty, trimmed string. */
function text() {
  return z.preprocess(emptyToUndefined, z.string().trim().min(1).optional());
}

/** An optional string that must parse as an absolute URL. */
function url() {
  return z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .min(1)
      .refine((value) => {
        try {
          new URL(value);
          return true;
        } catch {
          return false;
        }
      }, "must be a valid URL")
      .optional(),
  );
}

/** A number with a default, falling back only when the variable is unset. */
function number(fallback: number) {
  return z.preprocess(emptyToUndefined, z.coerce.number().finite().nonnegative().default(fallback));
}

/** An integer with a default, falling back only when the variable is unset. */
function integer(fallback: number) {
  return z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().nonnegative().default(fallback),
  );
}

/** One of the AI providers Sanjaw can route to. */
const providerId = z.preprocess(
  emptyToUndefined,
  z.enum(["groq", "openai", "gemini", "mock"]).optional(),
);

/* -------------------------------------------------------------------------- */
/* Schema                                                                      */
/* -------------------------------------------------------------------------- */

const serverEnvSchema = z.object({
  // AI provider credentials (server-side only).
  GROQ_API_KEY: text(),
  OPENAI_API_KEY: text(),
  GEMINI_API_KEY: text(),
  GROQ_BASE_URL: url(),
  OPENAI_BASE_URL: url(),
  GEMINI_BASE_URL: url(),
  SANJAW_GROQ_MODEL: text(),
  SANJAW_OPENAI_MODEL: text(),
  SANJAW_GEMINI_MODEL: text(),

  // Provider fallback order.
  SANJAW_PRIMARY_PROVIDER: providerId,
  SANJAW_SECONDARY_PROVIDER: providerId,
  SANJAW_TERTIARY_PROVIDER: providerId,

  // Sanjaw tuning.
  SANJAW_REQUEST_TIMEOUT_MS: integer(30_000),
  SANJAW_PROVIDER_MAX_RETRIES: integer(2),
  SANJAW_TEMPERATURE: number(0.7),
  SANJAW_MAX_TOKENS: integer(1024),
  SANJAW_HISTORY_WINDOW: integer(12),
  SANJAW_RATE_LIMIT: integer(20),
  SANJAW_RATE_WINDOW_MS: integer(60_000),
  SANJAW_RETRIEVAL_LIMIT: integer(6),

  // Supabase (server-side, service-role access).
  SUPABASE_URL: url(),
  SUPABASE_SERVICE_ROLE_KEY: text(),

  // Football data provider (reserved for the live feed behind lib/football-data).
  FOOTBALL_API_KEY: text(),
  FOOTBALL_API_BASE_URL: url(),

  // Contact form delivery webhook.
  CONTACT_FORM_ENDPOINT: url(),
});

/** The validated server environment. Unset optional values are `undefined`. */
export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Reads the known server variables explicitly — never by dynamic key — so
 * validation errors reference stable names and the set stays auditable.
 */
function readRawServerEnv(): Record<string, unknown> {
  return {
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GROQ_BASE_URL: process.env.GROQ_BASE_URL,
    OPENAI_BASE_URL: process.env.OPENAI_BASE_URL,
    GEMINI_BASE_URL: process.env.GEMINI_BASE_URL,
    SANJAW_GROQ_MODEL: process.env.SANJAW_GROQ_MODEL,
    SANJAW_OPENAI_MODEL: process.env.SANJAW_OPENAI_MODEL,
    SANJAW_GEMINI_MODEL: process.env.SANJAW_GEMINI_MODEL,
    SANJAW_PRIMARY_PROVIDER: process.env.SANJAW_PRIMARY_PROVIDER,
    SANJAW_SECONDARY_PROVIDER: process.env.SANJAW_SECONDARY_PROVIDER,
    SANJAW_TERTIARY_PROVIDER: process.env.SANJAW_TERTIARY_PROVIDER,
    SANJAW_REQUEST_TIMEOUT_MS: process.env.SANJAW_REQUEST_TIMEOUT_MS,
    SANJAW_PROVIDER_MAX_RETRIES: process.env.SANJAW_PROVIDER_MAX_RETRIES,
    SANJAW_TEMPERATURE: process.env.SANJAW_TEMPERATURE,
    SANJAW_MAX_TOKENS: process.env.SANJAW_MAX_TOKENS,
    SANJAW_HISTORY_WINDOW: process.env.SANJAW_HISTORY_WINDOW,
    SANJAW_RATE_LIMIT: process.env.SANJAW_RATE_LIMIT,
    SANJAW_RATE_WINDOW_MS: process.env.SANJAW_RATE_WINDOW_MS,
    SANJAW_RETRIEVAL_LIMIT: process.env.SANJAW_RETRIEVAL_LIMIT,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    FOOTBALL_API_KEY: process.env.FOOTBALL_API_KEY,
    FOOTBALL_API_BASE_URL: process.env.FOOTBALL_API_BASE_URL,
    CONTACT_FORM_ENDPOINT: process.env.CONTACT_FORM_ENDPOINT,
  };
}

let cached: ServerEnv | null = null;

/**
 * Renders Zod issues as `NAME: reason` pairs. Only variable names and reasons
 * are surfaced — never the value a variable holds.
 */
function describeIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
}

/**
 * Resolves and validates the server environment once per process.
 *
 * Throws {@link EnvConfigurationError} when a present value is malformed. A
 * missing optional variable is not an error.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const result = serverEnvSchema.safeParse(readRawServerEnv());
  if (!result.success) {
    throw new EnvConfigurationError(
      `Invalid server environment — ${describeIssues(result.error)}. ` +
        "Fix the named variables in .env.local (or your deployment settings) and restart.",
    );
  }

  cached = result.data;
  return cached;
}

/* -------------------------------------------------------------------------- */
/* Required-value helpers                                                      */
/* -------------------------------------------------------------------------- */

function isConfigured(value: string | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

/** Names of the given variables that are absent. Reveals names, never values. */
export function missingServerEnv(names: readonly string[]): string[] {
  return names.filter((name) => !isConfigured(process.env[name]));
}

/**
 * Guarantees the named variables are present, throwing a clear error otherwise.
 * Call this where a service initializes, so an unconfigured integration fails
 * at its own boundary instead of at import time.
 */
export function assertServerEnv(names: readonly string[], context: string): void {
  const missing = missingServerEnv(names);
  if (missing.length > 0) {
    throw new EnvConfigurationError(
      `${context} is not configured — missing ${missing.join(", ")}. ` +
        "Set it in .env.local (or your deployment settings).",
    );
  }
}

/**
 * Credentials for server-side (service-role) Supabase access.
 * Throws until both variables are set; callers should only invoke it from the
 * service that genuinely needs privileged access.
 */
export function getSupabaseAdminEnv(): { url: string; serviceRoleKey: string } {
  assertServerEnv(
    ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"],
    "Server-side Supabase access",
  );
  const env = getServerEnv();
  return {
    url: env.SUPABASE_URL as string,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY as string,
  };
}

/**
 * Credentials for the live football data provider. Not consumed yet — the
 * archived capture in `lib/football-data` is still the active source.
 */
export function getFootballProviderEnv(): { apiKey: string; baseUrl: string | null } {
  assertServerEnv(["FOOTBALL_API_KEY"], "Football data provider");
  const env = getServerEnv();
  return {
    apiKey: env.FOOTBALL_API_KEY as string,
    baseUrl: env.FOOTBALL_API_BASE_URL ?? null,
  };
}

/* -------------------------------------------------------------------------- */
/* Startup validation                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Validates configuration once when the server process starts.
 *
 * Malformed values throw (fail fast). Missing optional integrations do not —
 * they are reported so an operator can see, at a glance, what is enabled.
 * No value is ever logged, only the state of each integration.
 */
export function validateServerEnvOnStartup(): void {
  const env = getServerEnv();
  const enabled: string[] = [];
  const optional: string[] = [];

  const record = (name: string, on: boolean) =>
    (on ? enabled : optional).push(name);

  record("groq", isConfigured(env.GROQ_API_KEY));
  record("openai", isConfigured(env.OPENAI_API_KEY));
  record("gemini", isConfigured(env.GEMINI_API_KEY));
  record("supabase", isConfigured(env.SUPABASE_URL) && isConfigured(env.SUPABASE_SERVICE_ROLE_KEY));
  record("football", isConfigured(env.FOOTBALL_API_KEY));
  record("contact-form", isConfigured(env.CONTACT_FORM_ENDPOINT));

  console.info(
    `[env] server configuration valid — enabled: ${enabled.join(", ") || "none"}; ` +
      `unset (optional): ${optional.join(", ") || "none"}`,
  );
}
