/**
 * In-process feedback log (spec §16).
 *
 * Comments are stored without the conversation text. A production deployment
 * would persist this behind an authenticated admin review screen.
 */

export type FeedbackEntry = {
  at: string;
  sessionId?: string;
  messageId: string;
  rating: "up" | "down";
  comment?: string;
};

const entries: FeedbackEntry[] = [];

export function recordFeedback(entry: FeedbackEntry): void {
  entries.push(entry);
  if (entries.length > 500) entries.shift();
}

export function getRecentFeedback(limit = 50): FeedbackEntry[] {
  return entries.slice(-limit).reverse();
}
