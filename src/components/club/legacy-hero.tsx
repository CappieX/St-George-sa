import Image from "next/image";
import Link from "next/link";
import { MoveRight } from "lucide-react";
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
      id="home-hero"
      className={cn(
        "relative isolate min-h-[calc(100svh-5rem)] overflow-hidden bg-charcoal-900 text-ivory-100",
        className,
      )}
    >
      <div aria-hidden className="sg-home-hero__art pointer-events-none absolute inset-0">
        <Image
          src="/brand/hero-stadium-lion.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[62%_center]"
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0.28)_0%,rgba(11,11,12,0.06)_36%,rgba(11,11,12,0.34)_65%,rgba(11,11,12,0.92)_100%),linear-gradient(90deg,rgba(11,11,12,0.3)_0%,transparent_58%,rgba(11,11,12,0.35)_100%)]"
      />

      <Container
        size="wide"
        className="sg-home-hero__content relative flex min-h-[calc(100svh-5rem)] flex-col justify-start pb-0 pt-[17rem] sm:justify-end sm:pb-28 sm:pt-[22rem] lg:pb-10 lg:pt-32"
      >
        <div className="relative z-10 max-w-3xl pb-4 sm:pb-16 lg:pb-40">
          <span className="flex items-center gap-3 text-micro font-semibold uppercase tracking-[0.22em] text-club-400">
            <span aria-hidden className="club-rule h-px w-10" />
            {dict.hero.kicker}
          </span>

          {motto ? (
            <h1 className="mt-5 max-w-[28ch] font-display text-display-sm font-bold leading-tight tracking-[-0.03em] text-ivory-50">
              {motto}
            </h1>
          ) : null}

          {about ? (
            <p className="mt-5 max-w-2xl text-body-lg text-charcoal-100/80">
              {about}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-10">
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

        <div className="sg-home-hero__facts relative z-10 mt-10 flex flex-col justify-end sm:mt-12 lg:absolute lg:inset-x-0 lg:bottom-8 lg:mt-0 lg:flex-row lg:items-end lg:justify-between">
          {facts.length > 0 ? (
            <dl className="sg-home-hero__stats grid grid-cols-1 gap-7 sm:grid-cols-3 lg:max-w-3xl lg:flex-1">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <Stat tone="dark" value={fact.value} label={fact.label} />
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </Container>

      {scrollTargetId ? (
        <a
          href={`#${scrollTargetId}`}
          aria-label={dict.hero.scrollHint}
          className="sg-hero-scroll-indicator"
        >
          <span>{dict.hero.scrollHint}</span>
          <span aria-hidden className="sg-hero-scroll-indicator__track">
            <span className="sg-hero-scroll-indicator__beacon" />
          </span>
        </a>
      ) : null}
    </section>
  );
}
