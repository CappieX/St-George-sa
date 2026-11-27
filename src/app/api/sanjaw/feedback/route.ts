import { isSessionId } from "@/features/sanjaw/memory";
import { recordFeedback } from "@/features/sanjaw/services/feedback";
import { checkRateLimit } from "@/features/sanjaw/services/rate-limit";
import { z } from "zod";

/**
 * Visitor feedback on a single Sanjaw reply.
 * The conversation itself is not stored here.
 *
 * Reads the request body, so it runs per request without any segment config.
 */

const feedbackSchema = z.object({
  sessionId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{8,64}$/)
    .optional(),
  messageId: z.string().trim().min(8).max(80),
  rating: z.enum(["up", "down"]),
  comment: z.string().trim().max(500).optional(),
});

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit("feedback", 30, 60_000);
  if (!limit.allowed) {
    return Response.json({ error: "Too many feedback notes." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = feedbackSchema.safeParse(payload);
  if (!parsed.success) {
    return Response.json({ error: "Invalid feedback." }, { status: 400 });
  }

  const { sessionId, messageId, rating, comment } = parsed.data;
  recordFeedback({
    at: new Date().toISOString(),
    sessionId: sessionId && isSessionId(sessionId) ? sessionId : undefined,
    messageId,
    rating,
    comment: comment && comment.length > 0 ? comment : undefined,
  });

  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
