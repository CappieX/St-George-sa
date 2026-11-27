import type { ProviderId } from "../types";

/**
 * In-process usage log for Sanjaw model calls.
 *
 * Records provider, model, latency, token usage (where the provider reports it)
 * and outcome so an operator can inspect request behaviour and cost. Capped to
 * bound memory; a production deployment would forward these to a store.
 */

export type UsageEntry = {
  at: string;
  providerId: ProviderId;
  model: string;
  ok: boolean;
  latencyMs: number;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  errorCode?: string;
};

const MAX_ENTRIES = 200;
const log: UsageEntry[] = [];

export function recordUsage(entry: UsageEntry): void {
  log.push(entry);
  if (log.length > MAX_ENTRIES) log.splice(0, log.length - MAX_ENTRIES);
}

export function getRecentUsage(limit = 50): UsageEntry[] {
  return log.slice(-limit).reverse();
}

export type UsageSummary = {
  count: number;
  failures: number;
  totalTokens: number;
  byProvider: Record<string, { count: number; failures: number; totalTokens: number }>;
};

export function getUsageSummary(): UsageSummary {
  const summary: UsageSummary = {
    count: 0,
    failures: 0,
    totalTokens: 0,
    byProvider: {},
  };
  for (const entry of log) {
    summary.count += 1;
    if (!entry.ok) summary.failures += 1;
    const tokens = entry.totalTokens ?? 0;
    summary.totalTokens += tokens;
    const bucket = (summary.byProvider[entry.providerId] ??= {
      count: 0,
      failures: 0,
      totalTokens: 0,
    });
    bucket.count += 1;
    if (!entry.ok) bucket.failures += 1;
    bucket.totalTokens += tokens;
  }
  return summary;
}
