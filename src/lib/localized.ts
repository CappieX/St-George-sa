import { localeFallback, type Locale } from "@/i18n/config";
import type { LocalizedText } from "@/types/content";

/**
 * Resolves a bilingual field for display.
 *
 * Amharic is preferred (the club's primary language); English is used when the
 * Amharic side is absent. Returns `null` when neither side was present in the
 * source — callers must render an explicit empty state rather than inventing
 * text.
 */
export function resolveLocalized(
  text: LocalizedText | null | undefined,
  locale: Locale,
): string | null {
  return resolveLocalizedWithLocale(text, locale)?.value ?? null;
}

export function resolveLocalizedWithLocale(
  text: LocalizedText | null | undefined,
  locale: Locale,
): { value: string; locale: Locale } | null {
  if (!text) return null;
  for (const candidate of localeFallback[locale]) {
    const value = text[candidate];
    if (value && value.trim().length > 0) {
      return { value, locale: candidate };
    }
  }
  return null;
}

/** True when at least one side of a bilingual field carries real text. */
export function hasLocalized(text: LocalizedText | null | undefined): boolean {
  return resolveLocalized(text, "am") !== null;
}
