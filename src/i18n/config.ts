import { locales, type Locale } from "@/types/content";

export { locales };
export type { Locale };

/**
 * Amharic is the club's primary language and the default for every route.
 * English remains available as a secondary locale.
 */
export const defaultLocale: Locale = "am";

/** Fallback order used when resolving a localized value for display. */
export const localeFallback: Record<Locale, readonly Locale[]> = {
  am: ["am", "en"],
  en: ["en", "am"],
};

export const localeMeta: Record<
  Locale,
  { endonym: string; english: string; htmlLang: string; dir: "ltr" | "rtl" }
> = {
  am: { endonym: "አማርኛ", english: "Amharic", htmlLang: "am", dir: "ltr" },
  en: { endonym: "English", english: "English", htmlLang: "en", dir: "ltr" },
};

/** Narrows an arbitrary route segment to a supported locale. */
export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Resolves a route segment to a locale, falling back to the default. */
export function toLocale(value: string | undefined): Locale {
  return value && isLocale(value) ? value : defaultLocale;
}
