/**
 * Fixed-window rate limiter.
 *
 * Keyed by an opaque session identifier (never an identity). State is held in
 * memory for the process lifetime; a multi-instance deployment would back this
 * with a shared store, but the interface here does not change.
 */

type Window = { count: number; resetAt: number };

const windows = new Map<string, Window>();
let lastPruned = 0;

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
};

function prune(now: number): void {
  // Cheap sweep at most once a minute to bound map growth.
  if (now - lastPruned < 60_000) return;
  lastPruned = now;
  for (const [key, window] of windows) {
    if (window.resetAt <= now) windows.delete(key);
  }
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  prune(now);

  const existing = windows.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    windows.set(key, { count: 1, resetAt });
    return { allowed: true, limit, remaining: limit - 1, resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, limit, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    limit,
    remaining: limit - existing.count,
    resetAt: existing.resetAt,
  };
}
