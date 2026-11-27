import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlayerNavigation, PlayerProfile } from "@/components/club";
import { Breadcrumb, Container, type BreadcrumbItem } from "@/components/ui";
import { getPlayerBySlug, getPlayersByTeam, players } from "@/data/players";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

/** Prerender one page per captured player. */
export function generateStaticParams() {
  return players.map((player) => ({ slug: player.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/players/[slug]">): Promise<Metadata> {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  const player = getPlayerBySlug(slug);
  return buildMetadata({
    locale,
    title: resolveLocalized(player?.name, locale) ?? dict.nav.teams,
    description: player?.position ?? undefined,
    path: `${routePaths.players}/${slug}`,
  });
}

/**
 * A single player profile.
 *
 * The portrait falls back to the club crest and placeholder biographies are
 * labelled rather than presented as authored copy (handled inside
 * `PlayerProfile`).
 */
export default async function PlayerPage({
  params,
}: PageProps<"/[locale]/players/[slug]">) {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const player = getPlayerBySlug(slug);
  if (!player) notFound();

  const dict = getDictionary(locale);
  const playerName =
    resolveLocalized(player.name, locale) ?? dict.common.unknown;
  const teamName = resolveLocalized(player.teamName, locale);
  const teamHref = player.teamSlug
    ? localePath(locale, `${routePaths.teams}/${player.teamSlug}`)
    : null;

  const trail: BreadcrumbItem[] = [
    { label: dict.nav.home, href: localePath(locale, routePaths.home) },
    { label: dict.nav.teams, href: localePath(locale, routePaths.teams) },
    ...(teamHref
      ? [{ label: teamName ?? dict.common.unknown, href: teamHref }]
      : []),
    { label: playerName },
  ];

  // Walk the squad in archived order so previous/next stay within the team.
  const squad = player.teamSlug ? getPlayersByTeam(player.teamSlug) : [...players];
  const index = squad.findIndex((entry) => entry.slug === player.slug);
  const previous = index > 0 ? (squad[index - 1] ?? null) : null;
  const next =
    index >= 0 && index < squad.length - 1 ? (squad[index + 1] ?? null) : null;

  return (
    <section className="py-section">
      <Container size="wide" className="flex flex-col gap-8">
        <Breadcrumb label={dict.breadcrumb.label} items={trail} />
        <PlayerProfile player={player} locale={locale} headingLevel="h1" />
        {squad.length > 1 ? (
          <PlayerNavigation
            previous={previous}
            next={next}
            teamName={teamName}
            teamHref={teamHref}
            locale={locale}
          />
        ) : null}
      </Container>
    </section>
  );
}
