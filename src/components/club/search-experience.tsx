"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Badge, Chip, buttonClass } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import type { SearchEntry, SearchKind } from "@/lib/search";

type SearchExperienceProps = {
  entries: readonly SearchEntry[];
  locale?: Locale;
  className?: string;
};

/** Stable display order for the kind facets. */
const kindOrder: readonly SearchKind[] = [
  "page",
  "news",
  "player",
  "coach",
  "team",
  "match",
];

/** Case-insensitive substring test across an entry's cross-language keywords. */
function matchesEntry(entry: SearchEntry, needle: string): boolean {
  return entry.keywords.includes(needle);
}

/**
 * SearchExperience — the interactive site search surface.
 *
 * Filtering happens entirely on the client over the pre-built index handed in
 * from the route, so no per-keystroke request is made and no destination or
 * title is fabricated here. Because each entry carries cross-language keywords,
 * a query typed in Amharic or English matches the same record set. Kind facets
 * narrow the results by content class; an empty query shows a prompt and a
 * query with no matches shows an explicit empty state.
 */
export function SearchExperience({
  entries,
  locale = defaultLocale,
  className,
}: SearchExperienceProps) {
  const dict = getDictionary(locale);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<SearchKind | "all">("all");

  const needle = query.trim().toLowerCase();

  const queryMatches = useMemo(() => {
    if (!needle) return [];
    return entries.filter((entry) => matchesEntry(entry, needle));
  }, [entries, needle]);

  const counts = useMemo(() => {
    const map = new Map<SearchKind, number>();
    for (const entry of queryMatches) {
      map.set(entry.kind, (map.get(entry.kind) ?? 0) + 1);
    }
    return map;
  }, [queryMatches]);

  const results = useMemo(
    () =>
      queryMatches
        .filter((entry) => kind === "all" || entry.kind === kind)
        .slice(0, 40),
    [queryMatches, kind],
  );

  const availableKinds = kindOrder.filter((entry) => (counts.get(entry) ?? 0) > 0);

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <label htmlFor="site-search" className="sr-only">
          {dict.search.title}
        </label>
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute inset-y-0 start-4 my-auto h-5 w-5 text-muted"
          />
          <input
            id="site-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dict.search.placeholder}
            autoComplete="off"
            className="h-14 w-full rounded-pill border border-border bg-surface ps-12 pe-12 text-body text-foreground outline-none transition-colors duration-300 ease-sg-out placeholder:text-muted focus-visible:border-heritage-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heritage-500"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={dict.search.clear}
              className="absolute inset-y-0 end-2 my-auto inline-flex h-10 w-10 items-center justify-center rounded-pill text-muted transition-colors duration-300 ease-sg-out hover:text-heritage-600"
            >
              <X aria-hidden className="h-5 w-5" />
            </button>
          ) : null}
        </div>
        <button type="submit" className={buttonClass("primary", "lg")}>
          {dict.search.submit}
        </button>
      </form>

      {!needle ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-6 text-body-sm text-muted">
          {dict.search.hint}
        </p>
      ) : (
        <>
          {availableKinds.length > 1 ? (
            <div
              role="group"
              aria-label={dict.search.filterLabel}
              className="flex flex-wrap items-center gap-2"
            >
              <Chip active={kind === "all"} onClick={() => setKind("all")}>
                {dict.search.filterAll}
                <span className="ms-1 text-micro opacity-70">
                  {queryMatches.length}
                </span>
              </Chip>
              {availableKinds.map((entry) => (
                <Chip
                  key={entry}
                  active={kind === entry}
                  onClick={() => setKind(entry)}
                >
                  {dict.search.kinds[entry]}
                  <span className="ms-1 text-micro opacity-70">
                    {counts.get(entry)}
                  </span>
                </Chip>
              ))}
            </div>
          ) : null}

          {results.length > 0 ? (
            <section className="flex flex-col gap-4">
              <h2 className="text-micro font-semibold uppercase tracking-[0.18em] text-muted">
                {dict.search.resultsLabel} · {results.length}
              </h2>
              <ul className="flex flex-col gap-3">
                {results.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      href={entry.href}
                      className="group flex items-start gap-4 rounded-lg border border-border bg-surface px-4 py-3 transition-colors duration-300 ease-sg-out hover:border-heritage-300"
                    >
                      <Badge tone="outline" className="mt-0.5 shrink-0">
                        {dict.search.kinds[entry.kind]}
                      </Badge>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate font-display text-body font-semibold text-foreground group-hover:text-heritage-700">
                          {entry.title}
                        </span>
                        {entry.subtitle ? (
                          <span className="truncate text-caption text-muted">
                            {entry.subtitle}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-4 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-surface-muted text-muted">
                <Search aria-hidden className="h-5 w-5" />
              </span>
              <h2 className="font-display text-title-sm font-semibold text-foreground">
                {dict.search.emptyTitle}
              </h2>
              <p className="max-w-md text-body-sm text-muted">
                {dict.search.emptyBody}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
