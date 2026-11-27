import type { Metadata } from "next";
import { Table2 } from "lucide-react";
import { PageIntro } from "@/components/club";
import { Badge, Card, Container } from "@/components/ui";
import { standings, standingsRows } from "@/data/standings";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/standings">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    title: dict.standings.title,
    description: dict.standings.description,
    path: routePaths.standings,
  });
}

/**
 * Standings. The archive captured a single point-in-time league table; it is
 * presented as a snapshot, never as a live feed. When no table was captured the
 * page renders an explicit "awaiting confirmation" state.
 */
export default async function StandingsPage({
  params,
}: PageProps<"/[locale]/standings">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.standings.eyebrow}
        title={dict.standings.title}
        description={dict.standings.description}
      />

      <section className="bg-background py-section">
        <Container size="wide" className="flex flex-col gap-6">
          {standingsRows.length > 0 ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                {standings?.competition ? (
                  <span className="font-display text-title-sm font-semibold text-foreground">
                    {standings.competition}
                  </span>
                ) : null}
                {standings?.season ? (
                  <Badge tone="gold">{standings.season}</Badge>
                ) : null}
                <Badge tone="neutral">{dict.common.snapshot}</Badge>
              </div>

              <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                <table className="w-full min-w-[44rem] border-collapse text-body-sm">
                  <caption className="sr-only">{dict.standings.title}</caption>
                  <thead>
                    <tr className="bg-surface-muted text-micro uppercase tracking-[0.14em] text-muted">
                      <th scope="col" className="px-3 py-3 text-start">
                        #
                      </th>
                      <th scope="col" className="px-3 py-3 text-start">
                        {dict.standings.club}
                      </th>
                      <th scope="col" className="px-3 py-3 text-end">
                        {dict.standings.played}
                      </th>
                      <th scope="col" className="px-3 py-3 text-end">
                        {dict.standings.won}
                      </th>
                      <th scope="col" className="px-3 py-3 text-end">
                        {dict.standings.drawn}
                      </th>
                      <th scope="col" className="px-3 py-3 text-end">
                        {dict.standings.lost}
                      </th>
                      <th scope="col" className="px-3 py-3 text-end">
                        {dict.standings.goalsFor}
                      </th>
                      <th scope="col" className="px-3 py-3 text-end">
                        {dict.standings.goalsAgainst}
                      </th>
                      <th scope="col" className="px-3 py-3 text-end">
                        {dict.standings.goalDifference}
                      </th>
                      <th scope="col" className="px-3 py-3 text-end">
                        {dict.standings.points}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {standingsRows.map((row) => (
                      <tr
                        key={`${row.position}-${row.club}`}
                        className={cn(
                          "border-t border-border",
                          row.isOwnClub && "bg-heritage-50",
                        )}
                      >
                        <td className="px-3 py-3 text-start tabular-nums text-muted">
                          {row.position}
                        </td>
                        <td
                          className={cn(
                            "px-3 py-3 text-start",
                            row.isOwnClub
                              ? "font-semibold text-heritage-700"
                              : "text-foreground",
                          )}
                        >
                          {row.club}
                        </td>
                        <td className="px-3 py-3 text-end tabular-nums text-muted">
                          {row.played ?? "–"}
                        </td>
                        <td className="px-3 py-3 text-end tabular-nums text-muted">
                          {row.won ?? "–"}
                        </td>
                        <td className="px-3 py-3 text-end tabular-nums text-muted">
                          {row.drawn ?? "–"}
                        </td>
                        <td className="px-3 py-3 text-end tabular-nums text-muted">
                          {row.lost ?? "–"}
                        </td>
                        <td className="px-3 py-3 text-end tabular-nums text-muted">
                          {row.goalsFor ?? "–"}
                        </td>
                        <td className="px-3 py-3 text-end tabular-nums text-muted">
                          {row.goalsAgainst ?? "–"}
                        </td>
                        <td className="px-3 py-3 text-end tabular-nums text-muted">
                          {row.goalDifference ?? "–"}
                        </td>
                        <td
                          className={cn(
                            "px-3 py-3 text-end font-semibold tabular-nums",
                            row.isOwnClub
                              ? "text-heritage-700"
                              : "text-foreground",
                          )}
                        >
                          {row.points ?? "–"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-caption text-muted">
                {dict.common.snapshotNotice}
              </p>
            </>
          ) : (
            <Card className="items-center gap-4 border-dashed p-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-50 text-heritage-500">
                <Table2 aria-hidden className="h-6 w-6" />
              </span>
              <Badge tone="outline">{dict.verification.missing}</Badge>
              <h2 className="font-display text-title font-semibold text-foreground">
                {dict.standings.emptyTitle}
              </h2>
              <p className="max-w-xl text-body text-muted">
                {dict.standings.emptyBody}
              </p>
            </Card>
          )}
        </Container>
      </section>
    </>
  );
}
