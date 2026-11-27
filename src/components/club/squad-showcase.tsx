import Link from "next/link";
import { Shield, Users } from "lucide-react";
import {
  Badge,
  Card,
  CardBody,
  CardMeta,
  CardTitle,
  Container,
  MediaImage,
  SectionHeading,
  buttonClass,
} from "@/components/ui";
import { players } from "@/data/players";
import { teams } from "@/data/teams";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import type { Player, Team } from "@/types/content";

type SquadShowcaseProps = {
  locale?: Locale;
  teams?: readonly Team[];
  players?: readonly Player[];
  /** How many players to feature from the largest captured squad. */
  limit?: number;
  id?: string;
  className?: string;
};

/**
 * SquadShowcase — the club's teams at a glance.
 *
 * Every captured team is listed with its squad size; squads the archive left
 * empty are labelled as awaiting confirmation rather than shown as zero-player
 * lists. Beneath the overview, a strip of players is drawn from the largest
 * captured squad, each linking through to its profile.
 */
export function SquadShowcase({
  locale = defaultLocale,
  teams: teamList = teams,
  players: playerList = players,
  limit = 8,
  id,
  className,
}: SquadShowcaseProps) {
  const dict = getDictionary(locale);
  const primaryTeam =
    [...teamList].sort(
      (a, b) => b.squadPlayerIds.length - a.squadPlayerIds.length,
    )[0] ?? null;

  const featured = primaryTeam
    ? playerList.filter((player) => player.teamSlug === primaryTeam.slug)
    : [];

  const visiblePlayers = featured.slice(0, limit);

  return (
    <section id={id} className={cn("bg-surface-muted py-section", className)}>
      <Container size="wide" className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={dict.squad.eyebrow}
          title={dict.squad.title}
          description={dict.squad.description}
          action={
            <Link
              href={localePath(locale, routePaths.teams)}
              className={buttonClass("outline", "md")}
            >
              {dict.actions.viewAll}
            </Link>
          }
        />

        {teamList.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teamList.map((team) => {
              const name = resolveLocalized(team.name, locale) ?? dict.common.unknown;
              const playerCount = team.squadPlayerIds.length;
              const staffCount = team.squadStaffIds.length;
              return (
                <Card key={team.id} interactive className="group relative">
                  <CardBody>
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-heritage-500/15 text-heritage-300">
                      <Shield aria-hidden className="h-5 w-5" />
                    </span>
                    <CardTitle as="h3">
                      <Link
                        href={localePath(locale, `${routePaths.teams}/${team.slug}`)}
                        className="after:absolute after:inset-0 focus-visible:outline-none"
                      >
                        {name}
                      </Link>
                    </CardTitle>
                    <CardMeta>
                      {team.ageGroup ? (
                        <Badge tone="gold">{team.ageGroup}</Badge>
                      ) : null}
                      <span>
                        {playerCount} {dict.squad.playersLabel}
                      </span>
                      <span>
                        {staffCount} {dict.squad.staffLabel}
                      </span>
                    </CardMeta>
                    {team.isEmpty ? (
                      <Badge tone="outline" className="self-start">
                        {dict.squad.awaitingSquad}
                      </Badge>
                    ) : null}
                  </CardBody>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="items-center gap-3 border-dashed p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-surface text-muted">
              <Users aria-hidden className="h-5 w-5" />
            </span>
            <p className="text-body-sm text-muted">{dict.squad.empty}</p>
          </Card>
        )}

        {visiblePlayers.length > 0 ? (
          <div className="flex flex-col gap-6">
            <h3 className="font-display text-title-sm font-semibold text-foreground">
              {dict.squad.featuredLabel}
            </h3>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {visiblePlayers.map((player) => {
                const name =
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
                          alt={name}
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
                          {name}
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
          </div>
        ) : null}
      </Container>
    </section>
  );
}
