import { excerpt } from "./html";
import { resolveLocalized } from "./localized";
import { localePath, routePaths } from "./routes";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/messages";
import { matches } from "@/data/matches";
import { newsArticles } from "@/data/news";
import { players } from "@/data/players";
import { coachingStaff } from "@/data/staff";
import { teams } from "@/data/teams";
import type { LocalizedText } from "@/types/content";

/** The classes of result the search surface can return. */
export type SearchKind = keyof Dictionary["search"]["kinds"];

/** A single, already-localized and locale-prefixed search result. */
export type SearchEntry = {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string | null;
  /**
   * Lower-cased terms drawn from *both* locales plus contextual fields, so a
   * query typed in either Amharic or English matches the record even when its
   * displayed title is only available in one language.
   */
  keywords: string;
  href: string;
};

/** Static destinations offered as "page" results (search itself is excluded). */
const pageRoutes = [
  "news",
  "matches",
  "teams",
  "club",
  "heritage",
  "history",
  "achievements",
  "management",
  "coaches",
  "standings",
  "media",
  "membership",
  "contact",
] as const;

/** Joins the non-empty parts into a lower-cased, space-separated term blob. */
function termBlob(...parts: (string | null | undefined)[]): string {
  return parts
    .filter((part): part is string => Boolean(part && part.trim().length > 0))
    .join(" ")
    .toLowerCase();
}

/** Both sides of a bilingual field, so the index is searchable in either. */
function bilingual(text: LocalizedText | null | undefined): (string | null)[] {
  return [text?.am ?? null, text?.en ?? null];
}

/**
 * Builds the localized search index for a locale.
 *
 * Entries are assembled from the validated content modules plus the static
 * destination map, with titles/subtitles resolved for the requested locale and
 * hrefs already locale-prefixed. Each entry also carries a cross-language
 * `keywords` blob (both locales' text plus contextual fields), so one index
 * serves searches typed in Amharic or English. The client surface only filters
 * and renders — it never touches the data layer or invents a destination.
 * Records whose title is absent from the source are skipped rather than shown
 * untitled.
 */
export function buildSearchIndex(locale: Locale = defaultLocale): SearchEntry[] {
  const dict = getDictionary(locale);
  const amDict = getDictionary("am");
  const enDict = getDictionary("en");
  const entries: SearchEntry[] = [];

  for (const route of pageRoutes) {
    entries.push({
      id: `page:${route}`,
      kind: "page",
      title: dict.nav[route],
      subtitle: null,
      keywords: termBlob(amDict.nav[route], enDict.nav[route]),
      href: localePath(locale, routePaths[route]),
    });
  }

  for (const article of newsArticles) {
    const title = resolveLocalized(article.title, locale);
    if (!title) continue;
    entries.push({
      id: `news:${article.id}`,
      kind: "news",
      title,
      subtitle: excerpt(resolveLocalized(article.body, locale), 120) || null,
      keywords: termBlob(
        ...bilingual(article.title),
        excerpt(article.body?.am, 240),
        excerpt(article.body?.en, 240),
        article.squad,
        article.category,
      ),
      href: localePath(locale, `${routePaths.news}/${article.slug}`),
    });
  }

  for (const player of players) {
    const title = resolveLocalized(player.name, locale);
    if (!title) continue;
    entries.push({
      id: `player:${player.id}`,
      kind: "player",
      title,
      subtitle: player.position,
      keywords: termBlob(
        ...bilingual(player.name),
        ...bilingual(player.teamName),
        player.position,
        player.nationality,
        player.shirtNumber !== null ? String(player.shirtNumber) : null,
      ),
      href: localePath(locale, `${routePaths.players}/${player.slug}`),
    });
  }

  for (const member of coachingStaff) {
    const title = resolveLocalized(member.name, locale);
    if (!title) continue;
    entries.push({
      id: `coach:${member.id}`,
      kind: "coach",
      title,
      subtitle: member.role,
      keywords: termBlob(
        ...bilingual(member.name),
        ...bilingual(member.teamName),
        member.role,
        member.nationality,
      ),
      href: localePath(locale, `${routePaths.coaches}/${member.slug}`),
    });
  }

  for (const team of teams) {
    const title = resolveLocalized(team.name, locale);
    if (!title) continue;
    entries.push({
      id: `team:${team.id}`,
      kind: "team",
      title,
      subtitle: team.ageGroup,
      keywords: termBlob(...bilingual(team.name), team.ageGroup),
      href: localePath(locale, `${routePaths.teams}/${team.slug}`),
    });
  }

  for (const match of matches) {
    const fixture = [match.homeTeam, match.awayTeam]
      .filter((team): team is string => Boolean(team))
      .join(" vs ");
    const title = resolveLocalized(match.title, locale) ?? (fixture || null);
    if (!title) continue;
    entries.push({
      id: `match:${match.id}`,
      kind: "match",
      title,
      subtitle: match.competition,
      keywords: termBlob(
        ...bilingual(match.title),
        match.homeTeam,
        match.awayTeam,
        match.competition,
        match.matchWeek,
      ),
      href: localePath(locale, `${routePaths.matches}/${match.id}`),
    });
  }

  return entries;
}
