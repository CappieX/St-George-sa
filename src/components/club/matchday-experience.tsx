import Link from "next/link";
import { Radio } from "lucide-react";
import {
  Badge,
  Card,
  Container,
  SectionHeading,
  buttonClass,
} from "@/components/ui";
import { matches } from "@/data/matches";
import { standings } from "@/data/standings";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { localePath, routePaths } from "@/lib/routes";
import type { Match, StandingsTable } from "@/types/content";
import { MatchResultCard } from "./match-result-card";

/**
 * The archive is ordered by record id, which tracks the season week. Sorting by
 * id descending therefore yields the most recent fixtures first.
 */
const byIdDescending = [...matches].sort((a, b) => Number(b.id) - Number(a.id));
const defaultFixture: Match | null =
  byIdDescending.find((match) => match.status === "scheduled") ?? null;
const defaultResults: readonly Match[] = byIdDescending
  .filter((match) => match.status === "completed")
  .slice(0, 4);

type MatchdayExperienceProps = {
  locale?: Locale;
  fixture?: Match | null;
  results?: readonly Match[];
  table?: StandingsTable | null;
  className?: string;
};

/**
 * MatchdayExperience — the matchday stage.
 *
 * One fixture poster, the latest results, and the league-table snapshot that
 * the archive captured. All three are point-in-time records, so the snapshot
 * notice is always present and the table is never presented as a live feed.
 */
export function MatchdayExperience({
  locale = defaultLocale,
  fixture = defaultFixture,
  results = defaultResults,
  table = standings,
  className,
}: MatchdayExperienceProps) {
  const dict = getDictionary(locale);
  const rows = table?.rows ?? [];
  const topRows = rows.slice(0, 5);
  const ownRow = rows.find((row) => row.isOwnClub) ?? null;
  const tableRows =
    ownRow && !topRows.includes(ownRow) ? [...topRows, ownRow] : topRows;

  return (
    <section
      id="matchday"
      className={cn("bg-background py-section", className)}
    >
      <Container size="wide" className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={dict.matchday.eyebrow}
          title={dict.matchday.nextMatch}
          description={dict.common.snapshotNotice}
          action={
            <Link
              href={localePath(locale, routePaths.matches)}
              className={buttonClass("outline", "md")}
            >
              {dict.actions.viewAll}
            </Link>
          }
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-4">
            {fixture ? (
              <MatchResultCard match={fixture} locale={locale} variant="feature" />
            ) : (
              <Card className="items-center justify-center gap-4 border-dashed p-12 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-50 text-heritage-500">
                  <Radio aria-hidden className="h-6 w-6" />
                </span>
                <h3 className="font-display text-title-sm font-semibold text-foreground">
                  {dict.matchday.toBeConfirmed}
                </h3>
                <p className="max-w-sm text-body-sm text-muted">
                  {dict.common.snapshotNotice}
                </p>
                <Badge tone="outline">{dict.common.snapshot}</Badge>
              </Card>
            )}
          </div>

          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <h3 className="font-display text-title-sm font-semibold text-foreground">
                {dict.matchday.latestResults}
              </h3>
              {results.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {results.map((match) => (
                    <li key={match.id}>
                      <MatchResultCard
                        match={match}
                        locale={locale}
                        variant="compact"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-lg border border-dashed border-border px-4 py-6 text-body-sm text-muted">
                  {dict.common.empty}
                </p>
              )}
            </div>

            {table ? (
              <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-micro font-semibold uppercase tracking-[0.16em] text-heritage-600">
                      {dict.matchday.competition}
                    </span>
                    <h3 className="font-display text-title-sm font-semibold text-foreground">
                      {table.competition}
                    </h3>
                    {table.season ? (
                      <span className="text-caption text-muted">
                        {table.season}
                      </span>
                    ) : null}
                  </div>
                  <Badge tone="outline">{dict.common.snapshot}</Badge>
                </div>

                <table className="w-full border-collapse text-body-sm">
                  <caption className="sr-only">{table.competition}</caption>
                  <thead>
                    <tr className="text-micro uppercase tracking-[0.14em] text-muted">
                      <th scope="col" className="w-8 py-2 text-start">
                        #
                      </th>
                      <th scope="col" className="py-2 text-start">
                        {dict.nav.club}
                      </th>
                      <th scope="col" className="w-10 py-2 text-end">
                        P
                      </th>
                      <th scope="col" className="w-10 py-2 text-end">
                        Pts
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((row) => (
                      <tr
                        key={`${row.position}-${row.club}`}
                        className={cn(
                          "border-t border-border",
                          row.isOwnClub && "bg-heritage-50",
                        )}
                      >
                        <td className="py-2 text-start tabular-nums text-muted">
                          {row.position}
                        </td>
                        <td
                          className={cn(
                            "py-2 text-start",
                            row.isOwnClub
                              ? "font-semibold text-heritage-700"
                              : "text-foreground",
                          )}
                        >
                          {row.club}
                        </td>
                        <td className="py-2 text-end tabular-nums text-muted">
                          {row.played ?? "–"}
                        </td>
                        <td
                          className={cn(
                            "py-2 text-end font-semibold tabular-nums",
                            row.isOwnClub ? "text-heritage-700" : "text-foreground",
                          )}
                        >
                          {row.points ?? "–"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <Link
                  href={localePath(locale, routePaths.standings)}
                  className={buttonClass("ghost", "sm", "self-start")}
                >
                  {dict.actions.viewAll}
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
