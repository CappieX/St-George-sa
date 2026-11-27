import Link from "next/link";
import { ArrowLeft, ArrowRight, Users } from "lucide-react";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import type { Player } from "@/types/content";

type PlayerNavigationProps = {
  previous: Player | null;
  next: Player | null;
  teamName: string | null;
  teamHref: string | null;
  locale?: Locale;
  className?: string;
};

/**
 * PlayerNavigation — move between squad members.
 *
 * Ordered by the archive's own sequence, so "previous/next" walks the squad as
 * captured. Missing neighbours are rendered as inert labels rather than broken
 * links, and the centre control returns to the parent team page when known.
 */
export function PlayerNavigation({
  previous,
  next,
  teamName,
  teamHref,
  locale = defaultLocale,
  className,
}: PlayerNavigationProps) {
  const dict = getDictionary(locale);

  const neighbour = (
    player: Player | null,
    direction: "previous" | "next",
  ) => {
    const label = dict.player[direction];
    const Icon = direction === "previous" ? ArrowLeft : ArrowRight;
    if (!player) {
      return (
        <span
          aria-disabled="true"
          className={cn(
            "flex flex-1 items-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-body-sm text-muted/70",
            direction === "next" && "flex-row-reverse text-right",
          )}
        >
          <Icon aria-hidden className="h-4 w-4 shrink-0 opacity-50" />
          <span className="truncate">{label}</span>
        </span>
      );
    }
    const name = resolveLocalized(player.name, locale) ?? dict.common.unknown;
    return (
      <Link
        href={localePath(locale, `${routePaths.players}/${player.slug}`)}
        className={cn(
          "group flex flex-1 items-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-body-sm text-foreground transition-colors duration-300 ease-sg-out hover:border-heritage-400 hover:text-heritage-600",
          direction === "next" && "flex-row-reverse text-right",
        )}
      >
        <Icon aria-hidden className="h-4 w-4 shrink-0" />
        <span className="flex min-w-0 flex-col">
          <span className="text-micro font-semibold uppercase tracking-[0.12em] text-muted">
            {label}
          </span>
          <span className="truncate font-medium">{name}</span>
        </span>
      </Link>
    );
  };

  return (
    <nav
      aria-label={dict.player.squadNav}
      className={cn("flex flex-wrap items-stretch gap-3", className)}
    >
      {neighbour(previous, "previous")}

      {teamHref ? (
        <Link
          href={teamHref}
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface-muted px-4 py-3 text-body-sm font-semibold text-foreground transition-colors duration-300 ease-sg-out hover:border-heritage-400 hover:text-heritage-600"
        >
          <Users aria-hidden className="h-4 w-4" />
          <span className="truncate">{teamName ?? dict.player.backToTeam}</span>
        </Link>
      ) : null}

      {neighbour(next, "next")}
    </nav>
  );
}
