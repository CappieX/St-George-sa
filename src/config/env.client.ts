/**
 * Client-safe environment configuration.
 *
 * Only `NEXT_PUBLIC_*` variables belong here — Next.js inlines them into the
 * browser bundle at build time, so everything in this file is public. A secret
 * (an API key, a service-role key) must never be added here; private values
 * live in `env.server.ts` behind the `server-only` guard.
 *
 * Each variable is referenced with a literal `process.env.NEXT_PUBLIC_*`
 * expression, because the bundler only substitutes static keys — a dynamic
 * lookup such as `process.env[name]` is left untouched and reads `undefined`
 * in the browser.
 *
 * This module intentionally avoids `zod` so the validation library is not
 * shipped to the client; parsing is a few explicit guards instead.
 */

/** Public configuration safe to read from Client Components. */
export type ClientEnv = {
  /** Public canonical website origin used by metadata and social previews. */
  siteUrl: string | null;
  /** Supabase project URL (shared with the server). */
  supabaseUrl: string | null;
  /** Supabase publishable/anon key — public by design, constrained by RLS. */
  supabaseAnonKey: string | null;
};

function read(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function isAbsoluteUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

let cached: ClientEnv | null = null;

/**
 * Resolves the public environment once per page.
 *
 * Every value is optional: an integration checks for `null` and stays
 * disabled, so the application renders without it configured.
 */
export function getClientEnv(): ClientEnv {
  if (cached) return cached;

  const siteUrl = read(process.env.NEXT_PUBLIC_SITE_URL);
  const supabaseUrl = read(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const supabaseAnonKey = read(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (siteUrl && !isAbsoluteUrl(siteUrl)) {
    throw new Error(
      "Invalid public environment — NEXT_PUBLIC_SITE_URL must be a valid URL.",
    );
  }

  if (supabaseUrl && !isAbsoluteUrl(supabaseUrl)) {
    throw new Error(
      "Invalid public environment — NEXT_PUBLIC_SUPABASE_URL must be a valid URL.",
    );
  }

  cached = { siteUrl, supabaseUrl, supabaseAnonKey };
  return cached;
}

/**
 * True when the public Supabase pair is present, so a client integration can
 * opt in. Accessing Supabase from the browser never requires a server secret.
 */
export function isSupabaseClientConfigured(): boolean {
  const env = getClientEnv();
  return env.supabaseUrl !== null && env.supabaseAnonKey !== null;
}
