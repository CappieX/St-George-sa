/**
 * Runs once when a Next.js server instance starts.
 *
 * Server configuration is validated here so a malformed value fails fast with a
 * clear message, while optional integrations (AI providers, Supabase, the
 * football feed, the contact webhook) are only reported as unset. This keeps
 * the application buildable and runnable with nothing configured, as the local
 * demo requires.
 *
 * The import is dynamic and Node-only so the `server-only` environment module
 * is never pulled into the Edge runtime.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateServerEnvOnStartup } = await import("@/config/env.server");
    validateServerEnvOnStartup();
  }
}
