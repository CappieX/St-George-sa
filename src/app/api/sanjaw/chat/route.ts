import { listCapabilities, safeAvailability } from "@/features/sanjaw/capabilities";
import { forget, isSessionId, remember } from "@/features/sanjaw/memory";
import { orchestrate } from "@/features/sanjaw/orchestrator";
import { getProviderHealth } from "@/features/sanjaw/services/health";
import { checkRateLimit } from "@/features/sanjaw/services/rate-limit";
import { getSanjawConfig } from "@/features/sanjaw/config";
import { getPersonalityVersion } from "@/features/sanjaw/personality";
import type { SanjawStatus, SanjawStreamEvent } from "@/features/sanjaw/types";
import { z } from "zod";

/**
 * Sanjaw chat endpoint.
 *
 * POST streams newline-delimited events. GET reports provider and capability
 * status without revealing credentials. DELETE forgets a consented session.
 *
 * With Cache Components enabled, request-time APIs (the request body, headers
 * and `request.signal`) already run per request, so no `dynamic`/`runtime`
 * segment config is needed — and both are rejected by the build.
 */

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(4000),
});

const chatSchema = z.object({
  messages: z.array(messageSchema).min(1).max(24),
  locale: z.enum(["am", "en"]),
  sessionId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{8,64}$/)
    .optional(),
  memoryConsent: z.boolean().optional(),
});

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded && forwarded.length > 0 && forwarded.length < 80) return forwarded;
  return "local";
}

function json(body: unknown, status: number, extra?: HeadersInit): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extra },
  });
}

export async function GET(): Promise<Response> {
  const providers = getProviderHealth();
  const status: SanjawStatus = {
    live: providers.some(
      (provider) =>
        provider.id !== "mock" && provider.configured && provider.status !== "unavailable",
    ),
    providers,
    personalityVersion: getPersonalityVersion(),
    capabilities: listCapabilities()
      .filter((entry) => entry.enabled)
      .map((entry) => ({
        id: entry.definition.id,
        name: entry.definition.name.en ?? entry.definition.name.am ?? entry.definition.id,
        availability: safeAvailability(entry.definition),
      })),
  };
  return json(status, 200);
}

export async function POST(request: Request): Promise<Response> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }

  const parsed = chatSchema.safeParse(payload);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") {
    return json({ error: "A valid conversation ending with a visitor message is required." }, 400);
  }

  const config = getSanjawConfig();
  const limit = checkRateLimit(
    clientKey(request),
    config.rateLimit.limit,
    config.rateLimit.windowMs,
  );
  if (!limit.allowed) {
    return json(
      { error: "Too many messages. Please wait a moment." },
      429,
      { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) },
    );
  }

  const { messages, locale, sessionId, memoryConsent } = parsed.data;
  if (sessionId && memoryConsent === false) forget(sessionId);

  const encoder = new TextEncoder();
  let assistant = "";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: SanjawStreamEvent) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        for await (const event of orchestrate({
          messages,
          locale,
          signal: request.signal,
        })) {
          if (event.type === "delta") assistant += event.text;
          send(event);
        }
        if (sessionId && memoryConsent && isSessionId(sessionId) && assistant.trim()) {
          remember(sessionId, [
            ...messages,
            { role: "assistant", content: assistant.trim() },
          ]);
        }
      } catch {
        // The visitor stopped the request, or the stream broke. Nothing to add.
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function DELETE(request: Request): Promise<Response> {
  const sessionId = new URL(request.url).searchParams.get("sessionId") ?? "";
  if (!isSessionId(sessionId)) {
    return json({ error: "A valid session id is required." }, 400);
  }
  forget(sessionId);
  return json({ ok: true }, 200);
}
