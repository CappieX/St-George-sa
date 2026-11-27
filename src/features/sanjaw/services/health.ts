import type { ProviderId, ProviderHealthReport } from "../types";
import { getSanjawConfig } from "../config";

/**
 * In-process provider health tracking.
 *
 * Keeps a rolling view of which providers are answering so the router can
 * demote a consistently failing provider and the widget can render an honest
 * status. State lives in memory for the lifetime of the server process.
 */

type HealthState = {
  consecutiveFailures: number;
  lastCheckedAt: string | null;
  lastError?: string;
};

const state = new Map<ProviderId, HealthState>();

function ensure(id: ProviderId): HealthState {
  let entry = state.get(id);
  if (!entry) {
    entry = { consecutiveFailures: 0, lastCheckedAt: null };
    state.set(id, entry);
  }
  return entry;
}

/** A provider is demoted from healthy after this many consecutive failures. */
const DEGRADE_THRESHOLD = 3;

export function recordProviderSuccess(id: ProviderId): void {
  const entry = ensure(id);
  entry.consecutiveFailures = 0;
  entry.lastCheckedAt = new Date().toISOString();
  delete entry.lastError;
}

export function recordProviderFailure(id: ProviderId, message: string): void {
  const entry = ensure(id);
  entry.consecutiveFailures += 1;
  entry.lastCheckedAt = new Date().toISOString();
  entry.lastError = message;
}

/** Reports the current health of every known provider. */
export function getProviderHealth(): ProviderHealthReport[] {
  const config = getSanjawConfig();
  const order: ProviderId[] = [...config.providerOrder, "mock"];

  return order.map((id) => {
    const configured = id === "mock" ? true : config.providers[id].apiKey !== null;
    const entry = ensure(id);
    let status: ProviderHealthReport["status"];
    if (!configured) status = "unavailable";
    else if (entry.consecutiveFailures >= DEGRADE_THRESHOLD) status = "degraded";
    else status = "healthy";
    return {
      id,
      configured,
      status,
      consecutiveFailures: entry.consecutiveFailures,
      lastCheckedAt: entry.lastCheckedAt,
      lastError: entry.lastError,
    };
  });
}
