import Image from "next/image";
import Link from "next/link";
import { ChevronDown, MoveRight } from "lucide-react";
import { Container, Stat, buttonClass } from "@/components/ui";
import { club } from "@/data/club";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";

type LegacyHeroProps = {
  locale?: Locale;
  /** Optional section id the scroll hint should link to. */
  scrollTargetId?: string;
  className?: string;
};

/**
 * LegacyHero — the club's front door.
 *
 * A full-bleed stadium portrait sets the matchday atmosphere behind the club
 * name, motto and verified facts (founded, home ground, supporters). Nothing
 * here is invented: every figure comes from the validated club profile, and any
 * absent figure is simply omitted.
 */
export function LegacyHero({
  locale = defaultLocale,
  scrollTargetId,
  className,
}: LegacyHeroProps) {
  const dict = getDictionary(locale);
  const motto = resolveLocalized(club?.motto, locale);
  const about = resolveLocalized(club?.about, locale);

  const facts = [
    club?.founded ? { label: dict.fact.founded, value: club.founded } : null,
    club?.homeStadium
      ? { label: dict.fact.home, value: club.homeStadium }
      : null,
    club?.supporters
      ? { label: dict.fact.supporters, value: club.supporters }
      : null,
  ].filter((fact): fact is { label: string; value: string } => fact !== null);

  return (
    <section
      className={cn(
        "relative isolate min-h-[calc(100svh-4.25rem)] overflow-hidden bg-charcoal-900 text-ivory-100 lg:min-h-[calc(100svh-5.25rem)]",
        className,
      )}
    >
      <Image
        src="/brand/hero-stadium-lion.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[62%_center]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(23,23,26,0.98)_0%,rgba(23,23,26,0.88)_38%,rgba(23,23,26,0.28)_68%,rgba(23,23,26,0.12)_100%),linear-gradient(0deg,rgba(23,23,26,0.92)_0%,transparent_38%,rgba(23,23,26,0.18)_100%)]"
      />

      <Container
        size="wide"
        className="relative grid min-h-[calc(100svh-4.25rem)] items-center py-20 sm:py-24 lg:min-h-[calc(100svh-5.25rem)] lg:py-28"
      >
        <div className="relative z-10 max-w-3xl">
          <span className="flex items-center gap-3 text-micro font-semibold uppercase tracking-[0.22em] text-club-400">
            <span aria-hidden className="club-rule h-px w-10" />
            {dict.hero.kicker}
          </span>

          <h1 className="mt-6 max-w-[12ch] font-display text-hero font-extrabold leading-[1.02] tracking-[-0.03em] text-ivory-50">
            {dict.brand.name}
          </h1>

          {motto ? (
            <p className="mt-5 font-display text-lead font-semibold text-club-300">
              {motto}
            </p>
          ) : null}

          {about ? (
            <p className="mt-5 max-w-2xl text-body-lg text-charcoal-100/80">
              {about}
            </p>
          ) : null}

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href={localePath(locale, routePaths.news)}
              className={buttonClass("primary", "lg")}
            >
              {dict.actions.readMore}
            </Link>
            <Link
              href={localePath(locale, routePaths.matches)}
              className={buttonClass(
                "outline",
                "lg",
                "border-ivory-100/25 text-ivory-100 hover:border-club-400 hover:text-club-400",
              )}
            >
              {dict.nav.matches}
              <MoveRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="relative z-10 mt-16 flex flex-col justify-end sm:mt-20 lg:absolute lg:inset-x-0 lg:bottom-8 lg:flex-row lg:items-end lg:justify-between lg:border-t lg:border-ivory-100/12 lg:pt-8">
          {facts.length > 0 ? (
            <dl className="grid grid-cols-1 gap-7 sm:grid-cols-3 lg:max-w-3xl lg:flex-1">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <Stat tone="dark" value={fact.value} label={fact.label} />
                </div>
              ))}
            </dl>
          ) : null}

          {scrollTargetId ? (
            <a
              href={`#${scrollTargetId}`}
              className="group mt-8 inline-flex w-fit items-center gap-2 text-caption font-semibold uppercase tracking-[0.16em] text-charcoal-100/70 transition-colors duration-300 ease-sg-out hover:text-club-400 lg:mt-0 lg:ml-8"
            >
              {dict.hero.scrollHint}
              <ChevronDown
                aria-hidden
                className="h-4 w-4 animate-pulse-soft transition-transform duration-300 ease-sg-out group-hover:translate-y-0.5"
              />
            </a>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
