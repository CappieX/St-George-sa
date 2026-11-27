import type { Locale } from "@/i18n/config";
import type { LocalizedText } from "@/types/content";

/** Broad knowledge areas, used for filtered retrieval and attribution. */
export type KnowledgeCategory =
  | "overview"
  | "identity"
  | "history"
  | "achievements"
  | "players"
  | "coaches"
  | "management"
  | "news"
  | "matches"
  | "standings"
  | "supporters"
  | "docs";

/**
 * How much a document can be trusted, mirroring the content verification
 * taxonomy but expressed in assistant-friendly terms.
 */
export type KnowledgeVerification =
  | "verified"
  | "snapshot"
  | "unverified"
  | "missing";

/** A single retrievable unit of knowledge, bilingual by construction. */
export type KnowledgeDocument = {
  id: string;
  category: KnowledgeCategory;
  title: LocalizedText;
  text: LocalizedText;
  verification: KnowledgeVerification;
  /** Human label for the origin of the fact, e.g. "player profile". */
  sourceType: string;
  /** Locale-neutral internal path this document is about. */
  href?: string;
  /** Original capture URL, when available. */
  externalUrl?: string;
  /** ISO timestamp of the archived capture, when known. */
  capturedAt?: string | null;
};

export type RetrievedDocument = {
  document: KnowledgeDocument;
  score: number;
};

export type RetrievalOptions = {
  locale?: Locale;
  limit?: number;
  categories?: KnowledgeCategory[];
};

/**
 * Retrieval abstraction.
 *
 * The default implementation is lexical (no external vector store), but the
 * interface is intentionally narrow so a semantic/vector retriever can replace
 * it without touching callers.
 */
export interface Retriever {
  readonly id: string;
  retrieve(query: string, options?: RetrievalOptions): RetrievedDocument[];
}
