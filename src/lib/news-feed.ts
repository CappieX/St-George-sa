import { newsArticles } from "@/data/news";
import type { Locale } from "@/i18n/config";
import { excerpt } from "./html";
import { resolveLocalized } from "./localized";
import { localePath, routePaths } from "./routes";
import type { MediaAsset } from "@/types/content";

/**
 * A news card pre-resolved for one locale.
 *
 * Building this on the server keeps data access, date formatting and bilingual
 * fallback out of the client filter surface, which only narrows and renders the
 * list it is handed. Every field is plain JSON so it serialises across the
 * server/client boundary.
 */
export type NewsFeedItem = {
  id: string;
  title: string;
  summary: string | null;
  /** Squad axis, the only populated classification in the archive. */
  squad: string | null;
  publishedAt: string | null;
  publishedLabel: string | null;
  href: string;
  cover: MediaAsset | null;
  coverAlt: string;
};

function formatDate(iso: string | null, locale: Locale): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Builds the localized news feed.
 *
 * Articles without a resolvable title in either language are skipped rather
 * than shown untitled, so the feed never renders invented copy.
 */
export function buildNewsFeed(locale: Locale): NewsFeedItem[] {
  const items: NewsFeedItem[] = [];

  for (const article of newsArticles) {
    const title = resolveLocalized(article.title, locale);
    if (!title) continue;
    items.push({
      id: article.id,
      title,
      summary: excerpt(resolveLocalized(article.body, locale), 160) || null,
      squad: article.squad,
      publishedAt: article.publishedAt,
      publishedLabel: formatDate(article.publishedAt, locale),
      href: localePath(locale, `${routePaths.news}/${article.slug}`),
      cover: article.coverImage,
      coverAlt: resolveLocalized(article.coverImage?.alt, locale) ?? title,
    });
  }

  return items;
}
