import Link from "next/link";
import { MediaImage, VerificationBadge } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import type { Player } from "@/types/content";

type PlayerProfileProps = {
  player: Player;
  locale?: Locale;
  headingLevel?: "h1" | "h2" | "h3";
  className?: string;
};

type MetaEntry = {
  label: string;
  value: string;
  href?: string;
  flag?: Player["flag"];
};

/**
 * PlayerProfile — one squad member.
 *
 * The portrait falls back to the club crest when the archived photo cannot be
 * rendered. Placeholder biographies from the archive are never presented as
 * authored copy: they are replaced with an explicit "on its way" note and the
 * record's verification badge.
 */
export function PlayerProfile({
  player,
  locale = defaultLocale,
  headingLevel = "h2",
  className,
}: PlayerProfileProps) {
  const dict = getDictionary(locale);
  const Heading = headingLevel;
  const name = resolveLocalized(player.name, locale) ?? dict.common.unknown;
  const squad = resolveLocalized(player.teamName, locale);
  const biography = resolveLocalized(player.biography, locale);

  const metaEntries: (MetaEntry | null)[] = [
    squad
      ? {
          label: dict.player.squad,
          value: squad,
          href: player.teamSlug
            ? localePath(locale, `${routePaths.teams}/${player.teamSlug}`)
            : undefined,
        }
      : null,
    player.position
      ? { label: dict.player.position, value: player.position }
      : null,
    player.nationality
      ? {
          label: dict.player.nationality,
          value: player.nationality,
          flag: player.flag,
        }
      : null,
    player.shirtNumber !== null
      ? { label: dict.player.shirt, value: String(player.shirtNumber) }
      : null,
  ];

  const meta = metaEntries.filter((entry): entry is MetaEntry => entry !== null);

  return (
    <article
      className={cn(
        "grid gap-8 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]",
        className,
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-xl">
          <MediaImage
            asset={player.photo}
            alt={name}
            aspect="portrait"
            sizes="(min-width: 1024px) 300px, 100vw"
          />
          {player.shirtNumber !== null ? (
            <span
              aria-hidden
              className="absolute left-4 top-4 flex h-14 w-14 items-center justify-center rounded-xl bg-charcoal-900/85 font-display text-title font-extrabold tabular-nums text-club-400 backdrop-blur"
            >
              {player.shirtNumber}
            </span>
          ) : null}
        </div>
        <VerificationBadge
          status={player.verification}
          locale={locale}
          className="self-start"
        />
      </div>

      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          {player.position ? (
            <span className="text-micro font-semibold uppercase tracking-[0.18em] text-heritage-600">
              {player.position}
            </span>
          ) : null}
          <Heading className="font-display text-heading font-bold tracking-[-0.01em] text-foreground">
            {name}
          </Heading>
        </header>

        {meta.length > 0 ? (
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-y border-border py-6 sm:grid-cols-2">
            {meta.map((entry) => (
              <div key={entry.label} className="flex flex-col gap-1">
                <dt className="text-micro font-semibold uppercase tracking-[0.16em] text-muted">
                  {entry.label}
                </dt>
                <dd className="flex items-center gap-2 text-body font-medium text-foreground">
                  {entry.flag ? (
                    <MediaImage
                      asset={entry.flag}
                      alt={entry.value}
                      aspect="square"
                      sizes="24px"
                      className="h-4 w-6 rounded-[0.2rem]"
                    />
                  ) : null}
                  {entry.href ? (
                    <Link
                      href={entry.href}
                      className="rounded-xs text-heritage-600 underline-offset-4 hover:underline"
                    >
                      {entry.value}
                    </Link>
                  ) : (
                    entry.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div className="flex flex-col gap-3">
          <h3 className="font-display text-title-sm font-semibold text-foreground">
            {dict.player.biography}
          </h3>
          {player.biographyIsPlaceholder || !biography ? (
            <p className="rounded-lg border border-dashed border-border bg-surface-muted px-4 py-3 text-body-sm italic text-muted">
              {dict.player.placeholderBio}
            </p>
          ) : (
            <p className="text-body text-muted">{biography}</p>
          )}
        </div>
      </div>
    </article>
  );
}
