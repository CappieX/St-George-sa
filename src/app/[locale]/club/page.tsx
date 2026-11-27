import type { Metadata } from "next";
import { Users } from "lucide-react";
import { ClubIdentity, PageIntro, RelatedLinks } from "@/components/club";
import {
  Badge,
  Card,
  CardBody,
  CardTitle,
  Container,
  SectionHeading,
  VerificationBadge,
} from "@/components/ui";
import { management } from "@/data/management";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { resolveLocalized } from "@/lib/localized";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/club">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.club,
    path: routePaths.club,
  });
}

/**
 * Club overview: the identity stage and the leadership register.
 *
 * The archive carried no board or leadership records, so the leadership
 * section renders an explicit "awaiting confirmation" state rather than
 * inventing office-holders.
 */
export default async function ClubPage({
  params,
}: PageProps<"/[locale]/club">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro eyebrow={dict.identity.eyebrow} title={dict.nav.club} />

      <ClubIdentity locale={locale} />

      <section className="bg-surface-muted py-section">
        <Container size="wide" className="flex flex-col gap-12">
          <SectionHeading
            title={dict.management.title}
            description={dict.management.description}
          />

          {management.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {management.map((member) => {
                const name = resolveLocalized(member.name, locale);
                const title = resolveLocalized(member.title, locale);
                return (
                  <Card key={member.id}>
                    <CardBody>
                      {name ? <CardTitle as="h3">{name}</CardTitle> : null}
                      {title ? (
                        <span className="text-body-sm text-muted">{title}</span>
                      ) : null}
                      <VerificationBadge
                        status={member.verification}
                        locale={locale}
                        className="self-start"
                      />
                    </CardBody>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="items-center gap-4 border-dashed p-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-500/15 text-heritage-300">
                <Users aria-hidden className="h-6 w-6" />
              </span>
              <Badge tone="outline">{dict.verification.missing}</Badge>
              <h3 className="font-display text-title font-semibold text-foreground">
                {dict.management.emptyTitle}
              </h3>
              <p className="max-w-xl text-body text-muted">
                {dict.management.emptyBody}
              </p>
            </Card>
          )}
        </Container>
      </section>

      <RelatedLinks locale={locale} routes={["management", "heritage"]} />
    </>
  );
}
