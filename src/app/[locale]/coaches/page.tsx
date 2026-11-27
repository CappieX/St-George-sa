import type { Metadata } from "next";
import Link from "next/link";
import { UserCog } from "lucide-react";
import { PageIntro, RelatedLinks } from "@/components/club";
import {
  Badge,
  Card,
  CardBody,
  CardTitle,
  Container,
  MediaImage,
  VerificationBadge,
} from "@/components/ui";
import { coachingStaff } from "@/data/staff";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/coaches">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.coaches,
    description: dict.coaches.description,
    path: routePaths.coaches,
  });
}

/**
 * Coaching staff. Lists every captured coaching record and links through to its
 * profile. Where the archive only held the generic placeholder biography the
 * card still resolves the name and role, and the profile labels the bio rather
 * than inventing a resume.
 */
export default async function CoachesPage({
  params,
}: PageProps<"/[locale]/coaches">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.coaches.eyebrow}
        title={dict.coaches.title}
        description={dict.coaches.description}
      />

      <section className="bg-surface py-section">
        <Container size="wide" className="flex flex-col gap-8">
          {coachingStaff.length > 0 ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {coachingStaff.map((member) => {
                const name =
                  resolveLocalized(member.name, locale) ?? dict.common.unknown;
                const team = resolveLocalized(member.teamName, locale);
                return (
                  <li key={member.id}>
                    <Card interactive className="group relative h-full">
                      <CardBody>
                        <MediaImage
                          asset={member.photo}
                          alt={name}
                          aspect="square"
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                          className="rounded-lg"
                        />
                        <CardTitle as="h3">
                          <Link
                            href={localePath(
                              locale,
                              `${routePaths.coaches}/${member.slug}`,
                            )}
                            className="after:absolute after:inset-0 focus-visible:outline-none"
                          >
                            {name}
                          </Link>
                        </CardTitle>
                        {member.role ? (
                          <span className="text-body-sm text-muted">
                            {member.role}
                          </span>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-2">
                          {team ? <Badge tone="neutral">{team}</Badge> : null}
                          <VerificationBadge
                            status={member.verification}
                            locale={locale}
                          />
                        </div>
                      </CardBody>
                    </Card>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Card className="items-center gap-4 border-dashed p-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-500/15 text-heritage-300">
                <UserCog aria-hidden className="h-6 w-6" />
              </span>
              <Badge tone="outline">{dict.verification.missing}</Badge>
              <h2 className="font-display text-title font-semibold text-foreground">
                {dict.coaches.emptyTitle}
              </h2>
              <p className="max-w-xl text-body text-muted">
                {dict.coaches.emptyBody}
              </p>
            </Card>
          )}
        </Container>
      </section>

      <RelatedLinks locale={locale} routes={["teams", "club"]} />
    </>
  );
}
