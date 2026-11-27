import { z } from "zod";
import { newsArticleSchema, type NewsArticle } from "@/types/content";
import rawNews from "./generated/news.json";

/**
 * Validated news articles migrated from the archived capture, ordered
 * newest-first by publication date. Bodies are preserved as the original HTML
 * markup from the source (`bodyFormat: "html"`).
 */
export const newsArticles: readonly NewsArticle[] =
  z.array(newsArticleSchema).parse(rawNews);

const newsById = new Map(newsArticles.map((article) => [article.id, article]));
const newsBySlug = new Map(newsArticles.map((article) => [article.slug, article]));

export function getNewsArticleById(id: string): NewsArticle | undefined {
  return newsById.get(id);
}

export function getNewsArticleBySlug(slug: string): NewsArticle | undefined {
  return newsBySlug.get(slug);
}
