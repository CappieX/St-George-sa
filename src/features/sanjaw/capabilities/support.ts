import type { Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/messages";
import { resolveLocalized } from "@/lib/localized";
import { localePath } from "@/lib/routes";
import type { GroundingFact } from "../ai/providers/types";
import type { KnowledgeDocument } from "../knowledge";
import type { Citation, SanjawCard } from "../types";
import type { ToolResult } from "./types";

/** Selects the string matching the requested locale. */
export function pick(locale: Locale, am: string, en: string): string {
  return locale === "am" ? am : en;
}

/** Resolves a navigation label from the shared dictionary. */
export function navLabel(locale: Locale, key: keyof Dictionary["nav"]): string {
  return getDictionary(locale).nav[key];
}

/** Collapses whitespace and truncates to a readable snippet. */
export function snippet(text: string | null | undefined, max = 280): string {
  const collapsed = (text ?? "").replace(/\s+/g, " ").trim();
  return collapsed.length <= max
    ? collapsed
    : `${collapsed.slice(0, max).trimEnd()}\u2026`;
}

/** Converts a knowledge document into the model-facing grounding fact. */
export function toFact(doc: KnowledgeDocument, locale: Locale): GroundingFact {
  return {
    title: resolveLocalized(doc.title, locale) ?? doc.id,
    snippet: snippet(resolveLocalized(doc.text, locale)),
    sourceType: doc.sourceType,
    href: doc.href ? localePath(locale, doc.href) : undefined,
  };
}

/** Converts a knowledge document into a user-facing citation. */
export function toCitation(doc: KnowledgeDocument, locale: Locale): Citation {
  return {
    id: doc.id,
    title: resolveLocalized(doc.title, locale) ?? doc.id,
    sourceType: doc.sourceType,
    href: doc.href ? localePath(locale, doc.href) : undefined,
    externalUrl: doc.externalUrl,
    snippet: snippet(resolveLocalized(doc.text, locale), 200),
    verification: doc.verification,
  };
}

/** A navigation card linking to a real, existing route. */
export function linkCard(
  title: string,
  href: string,
  description?: string,
): SanjawCard {
  return { kind: "link", title, description, href };
}

/** Builds a fully-formed `ToolResult` with sensible empty defaults. */
export function result(
  capabilityId: string,
  toolId: string,
  label: string,
  partial: Partial<Omit<ToolResult, "capabilityId" | "toolId" | "label">> = {},
): ToolResult {
  return {
    capabilityId,
    toolId,
    label,
    ok: partial.ok ?? true,
    text: partial.text ?? "",
    facts: partial.facts ?? [],
    cards: partial.cards ?? [],
    unavailable: partial.unavailable ?? [],
  };
}
