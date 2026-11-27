import type { ChatRole } from "../types";

/**
 * Optional, consent-based conversation memory (spec §17).
 *
 * The browser owns the live session. This store keeps a server copy only after
 * the visitor opts in, keyed by an anonymous session id. One session cannot
 * read another. Forgetting deletes the copy immediately.
 */

export type MemoryTurn = { role: ChatRole; content: string };

type MemoryRecord = {
  sessionId: string;
  turns: MemoryTurn[];
  updatedAt: number;
};

const SESSION_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
const MAX_TURNS = 24;
const TTL_MS = 12 * 60 * 60 * 1000;

const records = new Map<string, MemoryRecord>();

export function isSessionId(value: string): boolean {
  return SESSION_PATTERN.test(value);
}

function prune(now: number): void {
  for (const [id, record] of records) {
    if (now - record.updatedAt > TTL_MS) records.delete(id);
  }
}

/** Stores a consented transcript. Replaces any previous copy for the session. */
export function remember(sessionId: string, turns: MemoryTurn[]): void {
  if (!isSessionId(sessionId)) return;
  const now = Date.now();
  prune(now);
  const clean = turns
    .filter((turn) => turn.content.trim().length > 0)
    .slice(-MAX_TURNS)
    .map((turn) => ({ role: turn.role, content: turn.content.trim() }));
  records.set(sessionId, { sessionId, turns: clean, updatedAt: now });
}

/** Returns the consented transcript, or null when none is stored. */
export function recall(sessionId: string): MemoryTurn[] | null {
  if (!isSessionId(sessionId)) return null;
  const record = records.get(sessionId);
  if (!record) return null;
  if (Date.now() - record.updatedAt > TTL_MS) {
    records.delete(sessionId);
    return null;
  }
  return record.turns.map((turn) => ({ ...turn }));
}

/** Deletes a session. Returns whether a record existed. */
export function forget(sessionId: string): boolean {
  if (!isSessionId(sessionId)) return false;
  return records.delete(sessionId);
}
