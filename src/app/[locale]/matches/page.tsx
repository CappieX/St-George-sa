import type { Metadata } from "next";
import {
  MatchdayExperience,
  MatchExplorer,
  PageIntro,
  type MatchListItem,
} from "@/components/club";
import { DataSourceBadge, Container } from "@/components/ui";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import {
  baseCompetition,
  footballData,
  liveDataAvailable,
} from "@/lib/football-data";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/matches">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.matches,
    description: dict.common.snapshotNotice,
    path: routePaths.matches,
  });
}

/**
 * Matches index.
 *
 * Leads with the matchday stage (next fixture, latest results, table snapshot)
 * and follows with the complete captured fixture list, filterable by phase and
 * competition. Each row states its provenance through the football data
 * service, and the header states plainly that live data is unavailable because
 * the archive contains no live feed. Every record is a point-in-time snapshot.
 */
export default async function MatchesPage({
  params,
}: PageProps<"/[locale]/matches">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  const items: MatchListItem[] = footballData.listMatches().map((match) => ({
    match,
    freshness: footballData.describe(match).freshness,
    competition: baseCompetition(match.competition),
  }));

  return (
    <>
      <PageIntro
        eyebrow={dict.matchday.eyebrow}
        title={dict.nav.matches}
        description={dict.common.snapshotNotice}
      />
      <MatchdayExperience locale={locale} />

      {!liveDataAvailable ? (
        <section className="border-y border-border bg-surface">
          <Container
            size="wide"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 py-5"
          >
            <DataSourceBadge freshness="live-unavailable" locale={locale} />
            <p className="text-body-sm text-muted">{dict.status.liveNote}</p>
          </Container>
        </section>
      ) : null}

      <MatchExplorer items={items} locale={locale} />
    </>
  );
}
