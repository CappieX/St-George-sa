import type { Locale } from "@/i18n/config";

/**
 * Lightweight, dependency-free text tokenisation.
 *
 * The retriever is lexical, so tokenisation must work for both Amharic
 * (Ethiopic script) and English without a language-specific model. Splitting on
 * anything that is not a Unicode letter or number handles Ethiopic, Latin text
 * and the Ethiopic word-space/paragraph marks (`፣ ፤ ።`) uniformly.
 */

/** Common function words that add noise to a keyword lookup. */
const STOPWORDS: Record<Locale, ReadonlySet<string>> = {
  am: new Set([
    "እና",
    "ና",
    "ነው",
    "ናት",
    "ናቸው",
    "የ",
    "ለ",
    "በ",
    "ከ",
    "ስለ",
    "ምን",
    "ማን",
    "የት",
    "መቼ",
    "እንዴት",
    "ለምን",
    "ይህ",
    "ያ",
    "ግን",
    "ወይም",
    "ላይ",
    "ውስጥ",
    "ሁሉ",
  ]),
  en: new Set([
    "the",
    "a",
    "an",
    "is",
    "are",
    "was",
    "were",
    "be",
    "being",
    "been",
    "of",
    "to",
    "in",
    "on",
    "for",
    "and",
    "or",
    "with",
    "at",
    "by",
    "from",
    "as",
    "what",
    "who",
    "whom",
    "whose",
    "where",
    "when",
    "why",
    "how",
    "do",
    "does",
    "did",
    "can",
    "could",
    "should",
    "would",
    "will",
    "about",
    "tell",
    "me",
    "please",
    "i",
    "you",
    "it",
    "this",
    "that",
    "these",
    "those",
    "has",
    "have",
    "had",
  ]),
};

/** Splits text into lower-cased letter/number tokens (script-agnostic). */
export function tokenize(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 0);
}

/** True when a token is a stop word in either supported language. */
export function isStopWord(token: string): boolean {
  return STOPWORDS.am.has(token) || STOPWORDS.en.has(token);
}

/** Tokens for a search query, with stop words removed. */
export function tokenizeQuery(text: string | null | undefined): string[] {
  return tokenize(text).filter((token) => !isStopWord(token));
}
