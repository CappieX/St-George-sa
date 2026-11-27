import { createProviders } from "../ai/providers";
import type { GroundingFact } from "../ai/providers/types";
import { ProviderRouter } from "../ai/router";
import {
  listEnabledCapabilities,
  type CapabilityDefinition,
  type ToolResult,
} from "../capabilities";
import { toCitation } from "../capabilities/support";
import { getSanjawConfig } from "../config";
import { retrieve } from "../knowledge";
import type { RetrievedDocument } from "../knowledge";
import { buildSystemPrompt, getPersonality } from "../personality";
import { resolveLocalized } from "@/lib/localized";
import { SanjawProviderError } from "../services/errors";
import type {
  Citation,
  ProviderId,
  SanjawCard,
  SanjawStreamEvent,
  ToolExecutionSummary,
} from "../types";
import type { Locale } from "@/i18n/config";

/**
 * Sanjaw orchestrator (spec §7).
 *
 * One turn: detect language, retrieve verified knowledge, run the enabled
 * capabilities whose triggers match, then ask the provider router to speak.
 * Tool choice is made here from the registry. The model never picks a tool id
 * or supplies arguments.
 */

export type OrchestratorTurn = {
  messages: { role: "user" | "assistant"; content: string }[];
  locale: Locale;
  signal?: AbortSignal;
};

const MAX_TOOLS = 3;
const MAX_FACTS = 8;

let router: ProviderRouter | null = null;

function getRouter(): ProviderRouter {
  if (!router) {
    router = new ProviderRouter(
      createProviders(),
      getSanjawConfig().providerOrder,
    );
  }
  return router;
}

/** Ethiopic script wins when the visitor writes in Amharic. */
export function detectLanguage(text: string, fallback: Locale): "am" | "en" {
  const ethiopic = text.match(/[\u1200-\u137F]/g)?.length ?? 0;
  const latin = text.match(/[A-Za-z]/g)?.length ?? 0;
  if (ethiopic === 0 && latin === 0) return fallback;
  return ethiopic >= latin ? "am" : "en";
}

function scoreCapability(definition: CapabilityDefinition, query: string): number {
  const haystack = query.toLowerCase();
  let score = 0;
  for (const trigger of [...definition.triggers.am, ...definition.triggers.en]) {
    const needle = trigger.trim().toLowerCase();
    if (needle.length < 2) continue;
    if (haystack.includes(needle) || query.includes(trigger)) {
      score += needle.length >= 4 ? 2 : 1;
    }
  }
  return score;
}

function clip(text: string, max: number): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  return collapsed.length <= max ? collapsed : `${collapsed.slice(0, max).trimEnd()}…`;
}

function citationsFrom(
  locale: Locale,
  hits: RetrievedDocument[],
  tools: ToolResult[],
): Citation[] {
  const citations: Citation[] = [];
  const seen = new Set<string>();

  for (const hit of hits) {
    if (hit.score <= 0) continue;
    const citation = toCitation(hit.document, locale);
    if (seen.has(citation.id)) continue;
    seen.add(citation.id);
    citations.push(citation);
    if (citations.length >= 5) return citations;
  }

  for (const tool of tools) {
    for (const fact of tool.facts) {
      const id = `${tool.capabilityId}:${fact.title}`;
      if (seen.has(id)) continue;
      seen.add(id);
      citations.push({
        id,
        title: fact.title,
        sourceType: fact.sourceType,
        href: fact.href,
        snippet: clip(fact.snippet, 200),
        verification: "snapshot",
      });
      if (citations.length >= 5) return citations;
    }
  }

  return citations;
}

function cardsFrom(tools: ToolResult[]): SanjawCard[] {
  const cards: SanjawCard[] = [];
  const seen = new Set<string>();
  for (const tool of tools) {
    for (const card of tool.cards) {
      const key =
        card.kind === "standing"
          ? `standing:${card.title}`
          : card.kind === "link"
            ? `link:${card.href}`
            : `${card.kind}:${card.title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      cards.push(card);
      if (cards.length >= 6) return cards;
    }
  }
  return cards;
}

function statusLabel(locale: "am" | "en", am: string, en: string): string {
  return locale === "am" ? am : en;
}

function publicFailure(
  locale: "am" | "en",
  error: SanjawProviderError,
): { code: string; message: string; retryable: boolean } {
  if (error.code === "aborted") {
    return {
      code: "aborted",
      message: statusLabel(locale, "መልሱ ቆሟል።", "The reply was stopped."),
      retryable: false,
    };
  }
  return {
    code: error.code,
    message: statusLabel(
      locale,
      "መልስ ማዘጋጀት አልተሳካም። እንደገና ይሞክሩ።",
      "I couldn't finish that reply. Please try again.",
    ),
    retryable: error.retryable || error.code === "not_configured",
  };
}

export async function* orchestrate(
  turn: OrchestratorTurn,
): AsyncGenerator<SanjawStreamEvent, void, void> {
  const config = getSanjawConfig();
  const history = turn.messages
    .filter((message) => message.content.trim().length > 0)
    .slice(-config.historyWindow);
  const latest = history.at(-1);
  if (!latest || latest.role !== "user") {
    yield {
      type: "error",
      code: "bad_request",
      message: "A visitor message is required.",
      retryable: false,
    };
    return;
  }

  const locale = detectLanguage(latest.content, turn.locale);
  const messageId = crypto.randomUUID();
  const enabled = listEnabledCapabilities();

  yield {
    type: "status",
    label: statusLabel(locale, "የክለብ ማህደርን እየፈለግሁ ነው…", "Searching the club archive…"),
  };

  const hits = retrieve(latest.content, {
    locale,
    limit: config.retrievalLimit,
  });

  const ranked = enabled
    .map((definition) => ({
      definition,
      score: scoreCapability(definition, latest.content),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_TOOLS);

  const toolResults: ToolResult[] = [];
  for (const entry of ranked) {
    const tool = entry.definition.tools[0];
    if (!tool) continue;
    yield { type: "status", label: resolveLocalized(entry.definition.name, locale) ?? tool.name };
    try {
      const result = await entry.definition.execute(tool.id, {
        query: latest.content,
        locale,
        entities: [],
      });
      toolResults.push(result);
      const summary: ToolExecutionSummary = {
        tool: result.toolId,
        capabilityId: result.capabilityId,
        label: result.label,
        ok: result.ok,
      };
      yield { type: "tool", tool: summary };
    } catch {
      toolResults.push({
        toolId: tool.id,
        capabilityId: entry.definition.id,
        label: tool.name,
        ok: false,
        text: "",
        facts: [],
        cards: [],
        unavailable: [
          statusLabel(
            locale,
            "ይህ አገልግሎት አሁን መልስ መስጠት አልቻለም።",
            "That capability could not answer just now.",
          ),
        ],
      });
    }
  }

  const facts: GroundingFact[] = [];
  for (const hit of hits) {
    if (hit.score <= 0) continue;
    const title = resolveLocalized(hit.document.title, locale) ?? hit.document.id;
    const snippet = resolveLocalized(hit.document.text, locale) ?? "";
    facts.push({
      title,
      snippet: clip(snippet, 360),
      sourceType: hit.document.sourceType,
      href: hit.document.href,
    });
    if (facts.length >= MAX_FACTS) break;
  }
  for (const result of toolResults) {
    for (const fact of result.facts) {
      if (facts.length >= MAX_FACTS) break;
      facts.push({ ...fact, snippet: clip(fact.snippet, 360) });
    }
  }

  const unavailable = toolResults.flatMap((result) => result.unavailable);
  const citations = citationsFrom(locale, hits, toolResults);
  const cards = cardsFrom(toolResults);
  if (citations.length > 0) yield { type: "citations", citations };
  if (cards.length > 0) yield { type: "cards", cards };

  const personality = getPersonality();
  const system = buildSystemPrompt({
    locale,
    personality,
    facts: facts.map((fact) => ({
      title: fact.title,
      snippet: fact.snippet,
      sourceType: fact.sourceType,
    })),
    toolResults: toolResults
      .filter((result) => result.text.trim().length > 0)
      .map((result) => ({ label: result.label, text: clip(result.text, 900) })),
    unavailable,
    availableCapabilities: enabled.map(
      (definition) => resolveLocalized(definition.name, locale) ?? definition.id,
    ),
  });

  yield {
    type: "status",
    label: statusLabel(locale, "ሳንጃው እየጻፈ ነው…", "Sanjaw is writing…"),
  };

  let provider: ProviderId = "mock";
  let model = "sanjaw-local";
  let started = false;

  try {
    for await (const event of getRouter().stream({
      system,
      messages: history.map((message) => ({
        role: message.role,
        content: message.content,
      })),
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      signal: turn.signal,
      grounding: {
        locale,
        facts,
        toolResults: toolResults
          .filter((result) => result.text.trim().length > 0)
          .map((result) => ({ label: result.label, text: clip(result.text, 900) })),
        unavailable,
      },
    })) {
      if (event.type === "provider") {
        provider = event.providerId;
        model = event.model;
        started = true;
        yield { type: "start", messageId, provider, model };
      } else if (event.type === "delta") {
        yield { type: "delta", text: event.text };
      }
    }
  } catch (error) {
    const normalized =
      error instanceof SanjawProviderError
        ? error
        : new SanjawProviderError("unknown", "Unexpected orchestrator error");
    if (normalized.code === "aborted") throw normalized;
    yield { type: "error", ...publicFailure(locale, normalized) };
    return;
  }

  if (!started) {
    yield {
      type: "error",
      code: "unknown",
      message: statusLabel(
        locale,
        "መልስ ማዘጋጀት አልተሳካም። እንደገና ይሞክሩ።",
        "I couldn't finish that reply. Please try again.",
      ),
      retryable: true,
    };
    return;
  }

  yield { type: "done", messageId, provider, model };
}
