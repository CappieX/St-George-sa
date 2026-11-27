/**
 * Public data API for Saint George FC.
 *
 * Each module below re-exports a validated, immutable-by-convention collection
 * migrated from the archived capture. Source text, media associations, dates,
 * source URLs and verification status all live on the records themselves, so
 * presentation layers never need to know how the data was obtained.
 */
export * from "./club";
export * from "./history";
export * from "./achievements";
export * from "./management";
export * from "./players";
export * from "./staff";
export * from "./teams";
export * from "./matches";
export * from "./standings";
export * from "./news";
export * from "./media";
export * from "./manifest";
