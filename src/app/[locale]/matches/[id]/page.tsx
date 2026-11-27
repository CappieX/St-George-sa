import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MatchResultCard, PageIntro } from "@/components/club";
import {
  Badge,
  Breadcrumb,
  Container,
  DataSourceBadge,
  VerificationBadge,
  dataSourceNote,
  type BreadcrumbItem,
} from "@/components/ui";
import { getMatchById, matches } from "@/data/matches";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { classifyMatch } from "@/lib/football-data";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

/** Prerender one page per captured fixture/event. */
export function generateStaticParams() {
  return matches.map((match) => ({ id: match.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/matches/[id]">): Promise<Metadata> {
  const { locale: segment, id } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  const match = getMatchById(id);
  return buildMetadata({
    locale,
    title: resolveLocalized(match?.title, locale) ?? dict.nav.matches,
    path: `${routePaths.matches}/${id}`,
  });
}

/**
 * A single match / event.
 *
 * Every captured match is a point-in-time snapshot, so the page presents the
 * captured facts (competition, week, both calendars, venue, score) and labels
 * missing fields honestly rather than guessing a result or a kick-off.
 */
export default async function MatchDetailPage({
  params,
}: PageProps<"/[locale]/matches/[id]">) {
  const { locale: segment, id } = await params;
  const locale = toLocale(segment);
  const match = getMatchById(id);
  if (!match) notFound();

  const dict = getDictionary(locale);
  const title = resolveLocalized(match.title, locale) ?? dict.match.details;
  const venue = resolveLocalized(match.venue, locale);
  const freshness = classifyMatch(match).freshness;

  const trail: BreadcrumbItem[] = [
    { label: dict.nav.home, href: localePath(locale, routePaths.home) },
    { label: dict.nav.matches, href: localePath(locale, routePaths.matches) },
    { label: title },
  ];

  const details: { label: string; value: string }[] = [
    { label: dict.match.status, value: dict.match.statuses[match.status] },
    match.competition
      ? { label: dict.match.competition, value: match.competition }
      : null,
    match.matchWeek
      ? { label: dict.match.round, value: match.matchWeek }
      : null,
    match.dateGregorian
      ? { label: dict.match.dateGregorian, value: match.dateGregorian }
      : null,
    match.dateEthiopian
      ? { label: dict.match.dateEthiopian, value: match.dateEthiopian }
      : null,
    venue ? { label: dict.match.venue, value: venue } : null,
    match.kickoffLocal ?? match.kickoffAt
      ? {
          label: dict.match.kickoff,
          value: (match.kickoffLocal ?? match.kickoffAt) as string,
        }
      : null,
  ].filter((entry): entry is { label: string; value: string } => entry !== null);

  return (
    <>
      <PageIntro
        breadcrumb={<Breadcrumb label={dict.breadcrumb.label} items={trail} />}
        eyebrow={dict.matchday.eyebrow}
        title={title}
        description={match.competition ?? undefined}
      />

      <section className="bg-surface py-section">
        <Container
          size="wide"
          className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start"
        >
          <MatchResultCard match={match} locale={locale} variant="feature" />

          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <DataSourceBadge freshness={freshness} locale={locale} />
              {match.typeLabel ? (
                <Badge tone="outline">{match.typeLabel}</Badge>
              ) : null}
              <VerificationBadge status={match.verification} locale={locale} />
            </div>

            <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-y border-border py-6 sm:grid-cols-2">
              {details.map((entry) => (
                <div key={entry.label} className="flex flex-col gap-1">
                  <dt className="text-micro font-semibold uppercase tracking-[0.16em] text-muted">
                    {entry.label}
                  </dt>
                  <dd className="text-body font-medium text-foreground">
                    {entry.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="text-caption text-muted">
              {dataSourceNote(freshness, locale)}
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
