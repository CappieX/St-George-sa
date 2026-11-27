import type { ProviderId } from "../types";

/**
 * Normalised provider errors.
 *
 * Every adapter funnels its failures through {@link normalizeProviderError} so
 * the router can make one consistent retry/fallback decision without knowing
 * which provider misbehaved.
 */

export type SanjawErrorCode =
  | "rate_limit"
  | "timeout"
  | "auth"
  | "server"
  | "bad_request"
  | "network"
  | "aborted"
  | "not_configured"
  | "unknown";

const RETRYABLE: ReadonlySet<SanjawErrorCode> = new Set<SanjawErrorCode>([
  "rate_limit",
  "timeout",
  "server",
  "network",
]);

export class SanjawProviderError extends Error {
  readonly code: SanjawErrorCode;
  readonly status?: number;
  readonly providerId?: ProviderId;

  constructor(
    code: SanjawErrorCode,
    message: string,
    options: { status?: number; providerId?: ProviderId; cause?: unknown } = {},
  ) {
    super(message);
    this.name = "SanjawProviderError";
    this.code = code;
    this.status = options.status;
    this.providerId = options.providerId;
    if (options.cause !== undefined) this.cause = options.cause;
  }

  /** Whether the router may try the next provider for this failure. */
  get retryable(): boolean {
    return RETRYABLE.has(this.code);
  }
}

/** Maps an HTTP status onto a normalized error code. */
export function codeFromStatus(status: number): SanjawErrorCode {
  if (status === 429) return "rate_limit";
  if (status === 401 || status === 403) return "auth";
  if (status === 408) return "timeout";
  if (status === 400 || status === 404 || status === 422) return "bad_request";
  if (status >= 500) return "server";
  return "unknown";
}

/** Coerces anything thrown by an adapter into a {@link SanjawProviderError}. */
export function normalizeProviderError(
  error: unknown,
  providerId: ProviderId,
): SanjawProviderError {
  if (error instanceof SanjawProviderError) return error;

  if (error instanceof Error) {
    if (error.name === "AbortError" || error.name === "TimeoutError") {
      return new SanjawProviderError("timeout", "Provider request timed out", {
        providerId,
        cause: error,
      });
    }
    return new SanjawProviderError("network", error.message, {
      providerId,
      cause: error,
    });
  }

  return new SanjawProviderError(
    "unknown",
    "Unexpected provider error",
    { providerId },
  );
}
