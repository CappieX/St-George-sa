import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/club";
import {
  Breadcrumb,
  Card,
  CardBody,
  CardTitle,
  Container,
  MediaImage,
  VerificationBadge,
} from "@/components/ui";
import { getPlayersByTeam } from "@/data/players";
import { getStaffByTeam } from "@/data/staff";
import { getTeamBySlug, teams } from "@/data/teams";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

/** Prerender one page per captured team. */
export function generateStaticParams() {
  return teams.map((team) => ({ slug: team.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/teams/[slug]">): Promise<Metadata> {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  const team = getTeamBySlug(slug);
  return buildMetadata({
    locale,
    title: resolveLocalized(team?.name, locale) ?? dict.nav.teams,
    description: dict.squad.description,
    path: `${routePaths.teams}/${slug}`,
  });
}

/**
 * A single team: its squad and its coaching/support staff.
 *
 * Squads and staff the archive left empty render explicit "awaiting" states;
 * no players or staff are invented to fill them.
 */
export default async function TeamPage({
  params,
}: PageProps<"/[locale]/teams/[slug]">) {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const team = getTeamBySlug(slug);
  if (!team) notFound();

  const dict = getDictionary(locale);
  const name = resolveLocalized(team.name, locale) ?? dict.common.unknown;
  const squad = getPlayersByTeam(team.slug);
  const staff = getStaffByTeam(team.slug);

  return (
    <>
      <PageIntro
        breadcrumb={
          <Breadcrumb
            label={dict.breadcrumb.label}
            items={[
              { label: dict.nav.home, href: localePath(locale, routePaths.home) },
              { label: dict.nav.teams, href: localePath(locale, routePaths.teams) },
              { label: name },
            ]}
          />
        }
        eyebrow={dict.squad.eyebrow}
        title={name}
        description={dict.squad.description}
      />

      <section className="py-section">
        <Container size="wide" className="flex flex-col gap-12">
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-heading font-bold tracking-[-0.01em] text-foreground">
              {dict.team.squadTitle}
            </h2>
            {squad.length > 0 ? (
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {squad.map((player) => {
                  const playerName =
                    resolveLocalized(player.name, locale) ?? dict.common.unknown;
                  return (
                    <li key={player.id}>
                      <Link
                        href={localePath(
                          locale,
                          `${routePaths.players}/${player.slug}`,
                        )}
                        className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card transition-[transform,box-shadow,border-color] duration-500 ease-sg-out hover:-translate-y-1 hover:border-heritage-500/60 hover:shadow-raised"
                      >
                        <div className="relative">
                          <MediaImage
                            asset={player.photo}
                            alt={playerName}
                            aspect="portrait"
                            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 50vw"
                            imageClassName="transition-transform duration-700 ease-sg-out group-hover:scale-105"
                          />
                          {player.shirtNumber !== null ? (
                            <span
                              aria-hidden
                              className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg bg-charcoal-900/85 font-display text-title-sm font-extrabold tabular-nums text-club-400 backdrop-blur"
                            >
                              {player.shirtNumber}
                            </span>
                          ) : null}
                        </div>
                        <div className="flex flex-col gap-0.5 p-4">
                          <span className="font-display text-body font-semibold text-foreground">
                            {playerName}
                          </span>
                          {player.position ? (
                            <span className="text-caption text-muted">
                              {player.position}
                            </span>
                          ) : null}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-lg border border-dashed border-border px-4 py-6 text-body-sm text-muted">
                {dict.team.squadEmpty}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="font-display text-heading font-bold tracking-[-0.01em] text-foreground">
              {dict.team.staffTitle}
            </h2>
            {staff.length > 0 ? (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {staff.map((member) => {
                  const memberName =
                    resolveLocalized(member.name, locale) ?? dict.common.unknown;
                  return (
                    <li key={member.id}>
                      <Card>
                        <CardBody>
                          <MediaImage
                            asset={member.photo}
                            alt={memberName}
                            aspect="square"
                            sizes="(min-width: 640px) 30vw, 100vw"
                            className="rounded-lg"
                          />
                          <CardTitle as="h3">{memberName}</CardTitle>
                          {member.role ? (
                            <span className="text-body-sm text-muted">
                              {member.role}
                            </span>
                          ) : null}
                          <VerificationBadge
                            status={member.verification}
                            locale={locale}
                            className="self-start"
                          />
                        </CardBody>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-lg border border-dashed border-border px-4 py-6 text-body-sm text-muted">
                {dict.team.staffEmpty}
              </p>
            )}
          </div>

        </Container>
      </section>
    </>
  );
}
