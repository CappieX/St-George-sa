import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, MoveRight, Users } from "lucide-react";
import { Container, buttonClass } from "@/components/ui";
import { club } from "@/data/club";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalizedWithLocale } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";

const englishFacts = getDictionary("en").fact;
const amharicFacts = getDictionary("am").fact;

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
  const motto = resolveLocalizedWithLocale(club?.motto, locale);
  const about = resolveLocalizedWithLocale(club?.about, locale);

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
        className="sg-home-hero__content relative flex min-h-[calc(100svh-5rem)] flex-col justify-between pb-20 pt-[17rem] sm:justify-end sm:pb-28 sm:pt-[22rem] lg:pb-10 lg:pt-32"
      >
        <div className="sg-hero-copy relative z-10 max-w-3xl pb-0 sm:pb-16 lg:pb-40">
          <span className="sg-hero-eyebrow flex items-center gap-3 text-micro font-semibold uppercase tracking-[0.22em] text-club-400">
            <span aria-hidden className="club-rule h-px w-10" />
            {dict.hero.kicker}
          </span>

          {motto ? (
            <h1
              lang={motto.locale}
              className="sg-hero-title max-w-[18ch] text-ivory-50"
            >
              {motto.value}
            </h1>
          ) : null}

          {about ? (
            <p
              lang={about.locale}
              className="sg-hero-description max-w-[58ch] text-charcoal-100/80"
            >
              {about.value}
            </p>
          ) : null}

          <div className="sg-hero-actions mt-5 flex flex-wrap items-center gap-3 sm:mt-8">
            <Link
              href={localePath(locale, routePaths.news)}
              lang={locale}
              className={buttonClass(
                "primary",
                "md",
                "sg-hero-cta sg-hero-cta--primary sm:h-14 sm:px-8",
              )}
            >
              {dict.actions.readMore}
              <MoveRight aria-hidden className="h-4 w-4" />
            </Link>
            <Link
              href={localePath(locale, routePaths.matches)}
              lang={locale}
              className={buttonClass(
                "outline",
                "md",
                "sg-hero-cta sg-hero-cta--secondary sm:h-14 sm:px-8",
              )}
            >
              {dict.nav.matches}
              <CalendarDays aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {club?.founded || club?.homeStadium || club?.supporters ? (
          <dl className="sg-home-hero__facts relative z-10 mt-6 sm:mt-12 lg:absolute lg:inset-x-0 lg:bottom-20 lg:mt-0">
            {club?.founded ? (
              <div className="sg-home-hero__fact sg-home-hero__fact--established">
                <dt>
                  <span lang="en" className="sg-home-hero__fact-label-en">
                    {englishFacts.established}
                  </span>
                  <span lang="am" className="sg-home-hero__fact-label-am">
                    {amharicFacts.established}
                  </span>
                </dt>
                <dd lang="en">{club.founded}</dd>
              </div>
            ) : null}

            {club?.homeStadium ? (
              <div className="sg-home-hero__fact sg-home-hero__fact--icon sg-home-hero__fact--stadium">
                <dt>
                  <MapPin aria-hidden />
                  <span lang="en" className="sg-home-hero__fact-label-en">
                    {club.homeStadium}
                  </span>
                </dt>
                <dd lang="am" className="sg-home-hero__fact-label-am">
                  {amharicFacts.home}
                </dd>
              </div>
            ) : null}

            {club?.supporters ? (
              <div className="sg-home-hero__fact sg-home-hero__fact--icon sg-home-hero__fact--supporters">
                <dt>
                  <Users aria-hidden />
                  <span lang="en" className="sg-home-hero__fact-label-en">
                    {englishFacts.generationsOfLoyalty}
                  </span>
                </dt>
                <dd lang="am" className="sg-home-hero__fact-label-am">
                  {amharicFacts.generationsOfLoyalty}
                </dd>
                <dd lang="en" className="sg-home-hero__fact-note">
                  {club.supporters}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </Container>

      {scrollTargetId ? (
        <a
          href={`#${scrollTargetId}`}
          aria-label={dict.hero.scrollHint}
          lang={locale}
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
