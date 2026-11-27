import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  ClubCrest,
  Container,
  SectionHeading,
  Stat,
  VerificationBadge,
  buttonClass,
} from "@/components/ui";
import { club } from "@/data/club";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";

type ClubIdentityProps = {
  locale?: Locale;
  id?: string;
  className?: string;
};

/**
 * ClubIdentity — who the club is.
 *
 * The crest is presented as the mark on a dark stage; alongside it the club's
 * name, motto and the about narrative, followed by the anchoring facts
 * (founded, home ground, supporters). Every value is resolved from the
 * validated club profile — absent figures are omitted rather than invented.
 */
export function ClubIdentity({
  locale = defaultLocale,
  id,
  className,
}: ClubIdentityProps) {
  const dict = getDictionary(locale);
  const fullName = resolveLocalized(club?.name, locale) ?? dict.brand.fullName;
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
    <section id={id} className={cn("bg-surface py-section", className)}>
      <Container
        size="wide"
        className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center"
      >
        <div className="relative flex items-center justify-center overflow-hidden rounded-2xl border border-border bg-charcoal-900 p-12 shadow-card">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(100%_80%_at_50%_0%,rgb(181_31_43/0.42),transparent_65%)]"
          />
          <ClubCrest
            className="relative h-36 w-auto lg:h-52"
            title={fullName}
          />
        </div>

        <div className="flex flex-col gap-6">
          <SectionHeading
            eyebrow={dict.identity.eyebrow}
            title={fullName}
            description={motto ?? undefined}
          />

          {about ? (
            <p className="max-w-2xl text-body-lg text-muted">{about}</p>
          ) : null}

          {facts.length > 0 ? (
            <dl className="grid grid-cols-1 gap-6 border-t border-border pt-6 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <Stat value={fact.value} label={fact.label} />
                </div>
              ))}
            </dl>
          ) : null}

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={localePath(locale, routePaths.club)}
              className={buttonClass("primary", "md")}
            >
              {dict.nav.club}
              <ArrowUpRight aria-hidden className="h-4 w-4" />
            </Link>
            {club ? (
              <VerificationBadge status={club.verification} locale={locale} />
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
