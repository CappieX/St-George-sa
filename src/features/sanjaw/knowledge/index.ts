/**
 * Knowledge / RAG layer for Sanjaw (ሳንጃው).
 *
 * The corpus is built from the verified `src/data/*` records and queried
 * through the `Retriever` abstraction, so the underlying store (lexical today,
 * vector tomorrow) can be replaced without touching the orchestrator.
 */
export {
  buildKnowledgeDocuments,
  getKnowledgeDocument,
  listKnowledgeDocuments,
} from "./documents";
export { getRetriever, retrieve, LexicalRetriever } from "./retriever";
export { tokenize, tokenizeQuery, isStopWord } from "./tokenize";
export type {
  KnowledgeCategory,
  KnowledgeDocument,
  KnowledgeVerification,
  RetrievalOptions,
  RetrievedDocument,
  Retriever,
} from "./types";
