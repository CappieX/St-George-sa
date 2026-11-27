import { getSanjawConfig } from "../config";
import { tokenize, tokenizeQuery } from "./tokenize";
import { buildKnowledgeDocuments } from "./documents";
import type {
  KnowledgeDocument,
  RetrievalOptions,
  RetrievedDocument,
  Retriever,
} from "./types";

/**
 * Lexical retriever over the verified club content.
 *
 * This is the default implementation of the `Retriever` abstraction. It scores
 * documents with an inverted index (term frequency weighted by inverse document
 * frequency, with a title boost and a preference for the requested locale), so
 * it needs no external service. A semantic/vector retriever can later implement
 * the same `Retriever` interface — callers never depend on this class.
 *
 * Documents index *both* languages, so an Amharic query and an English query
 * are matched against the same corpus. Answers are always returned with their
 * source attribution and verification status intact.
 */

type IndexedDocument = {
  document: KnowledgeDocument;
  /** token → accumulated weight (title terms weigh more than body terms). */
  termWeights: Map<string, number>;
  titleTerms: Set<string>;
  /** Whether the document carries real text in each locale. */
  hasLocale: Record<"am" | "en", boolean>;
};

const TITLE_WEIGHT = 3;
const BODY_WEIGHT = 1;
const TITLE_BOOST = 2;
const LOCALE_BOOST = 1.15;

function indexDocument(document: KnowledgeDocument): IndexedDocument {
  const termWeights = new Map<string, number>();

  const add = (text: string | null | undefined, weight: number) => {
    for (const token of tokenize(text)) {
      termWeights.set(token, (termWeights.get(token) ?? 0) + weight);
    }
  };

  add(document.title.am, TITLE_WEIGHT);
  add(document.title.en, TITLE_WEIGHT);
  add(document.text.am, BODY_WEIGHT);
  add(document.text.en, BODY_WEIGHT);
  add(document.sourceType, BODY_WEIGHT);

  const titleTerms = new Set<string>([
    ...tokenize(document.title.am),
    ...tokenize(document.title.en),
  ]);

  return {
    document,
    termWeights,
    titleTerms,
    hasLocale: {
      am: Boolean(document.text.am && document.text.am.trim()),
      en: Boolean(document.text.en && document.text.en.trim()),
    },
  };
}

export class LexicalRetriever implements Retriever {
  readonly id = "lexical-local";
  private readonly index: IndexedDocument[];
  private readonly documentFrequency: Map<string, number>;

  constructor(documents: KnowledgeDocument[]) {
    this.index = documents.map(indexDocument);
    this.documentFrequency = new Map();
    for (const entry of this.index) {
      for (const token of entry.termWeights.keys()) {
        this.documentFrequency.set(
          token,
          (this.documentFrequency.get(token) ?? 0) + 1,
        );
      }
    }
  }

  retrieve(query: string, options: RetrievalOptions = {}): RetrievedDocument[] {
    const tokens = Array.from(new Set(tokenizeQuery(query)));
    if (tokens.length === 0) return [];

    const total = this.index.length || 1;
    const limit = options.limit ?? getSanjawConfig().retrievalLimit;
    const categories = options.categories;
    const scored: RetrievedDocument[] = [];

    for (const entry of this.index) {
      const { document, termWeights, titleTerms } = entry;

      if (categories && categories.length > 0 && !categories.includes(document.category)) {
        continue;
      }

      let score = 0;
      for (const token of tokens) {
        const weight = termWeights.get(token);
        if (!weight) continue;
        const df = this.documentFrequency.get(token) ?? 1;
        const idf = Math.log(1 + total / (1 + df));
        const boost = titleTerms.has(token) ? TITLE_BOOST : 1;
        score += weight * idf * boost;
      }

      if (score <= 0) continue;

      if (options.locale && entry.hasLocale[options.locale]) {
        score *= LOCALE_BOOST;
      }

      scored.push({ document, score });
    }

    scored.sort((a, b) =>
      b.score === a.score
        ? a.document.id.localeCompare(b.document.id)
        : b.score - a.score,
    );

    return scored.slice(0, Math.max(0, limit));
  }
}

let cached: Retriever | null = null;

/** The active knowledge retriever for the process. */
export function getRetriever(): Retriever {
  if (cached) return cached;
  cached = new LexicalRetriever(buildKnowledgeDocuments());
  return cached;
}

/** Convenience wrapper: retrieve from the active retriever. */
export function retrieve(
  query: string,
  options?: RetrievalOptions,
): RetrievedDocument[] {
  return getRetriever().retrieve(query, options);
}
