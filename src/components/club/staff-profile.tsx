import Link from "next/link";
import { MediaImage, VerificationBadge } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import type { StaffMember } from "@/types/content";

type StaffProfileProps = {
  member: StaffMember;
  locale?: Locale;
  headingLevel?: "h1" | "h2" | "h3";
  className?: string;
};

type MetaEntry = {
  label: string;
  value: string;
  href?: string;
  flag?: StaffMember["flag"];
};

/**
 * StaffProfile — one coaching or support staff member.
 *
 * Portraits fall back to the club crest when the archived photo cannot be
 * rendered. Every biography in the archive was the generic placeholder text, so
 * placeholder profiles are labelled as such rather than presented as authored
 * copy, alongside the record's verification badge.
 */
export function StaffProfile({
  member,
  locale = defaultLocale,
  headingLevel = "h2",
  className,
}: StaffProfileProps) {
  const dict = getDictionary(locale);
  const Heading = headingLevel;
  const name = resolveLocalized(member.name, locale) ?? dict.common.unknown;
  const team = resolveLocalized(member.teamName, locale);
  const biography = resolveLocalized(member.biography, locale);

  const metaEntries: (MetaEntry | null)[] = [
    member.role ? { label: dict.coaches.role, value: member.role } : null,
    team
      ? {
          label: dict.coaches.team,
          value: team,
          href: member.teamSlug
            ? localePath(locale, `${routePaths.teams}/${member.teamSlug}`)
            : undefined,
        }
      : null,
    member.nationality
      ? {
          label: dict.coaches.nationality,
          value: member.nationality,
          flag: member.flag,
        }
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
        <MediaImage
          asset={member.photo}
          alt={name}
          aspect="portrait"
          sizes="(min-width: 1024px) 300px, 100vw"
          className="rounded-xl"
        />
        <VerificationBadge
          status={member.verification}
          locale={locale}
          className="self-start"
        />
      </div>

      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          {member.role ? (
            <span className="text-micro font-semibold uppercase tracking-[0.18em] text-heritage-600">
              {member.role}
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
            {dict.coaches.biography}
          </h3>
          {member.biographyIsPlaceholder || !biography ? (
            <p className="rounded-lg border border-dashed border-border bg-surface-muted px-4 py-3 text-body-sm italic text-muted">
              {dict.coaches.placeholderBio}
            </p>
          ) : (
            <p className="text-body text-muted">{biography}</p>
          )}
        </div>
      </div>
    </article>
  );
}
