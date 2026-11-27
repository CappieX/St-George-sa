import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { PageIntro } from "@/components/club";
import { Badge, Card, Container, buttonClass } from "@/components/ui";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/membership">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.membership,
    description: dict.membership.description,
    path: routePaths.membership,
  });
}

/**
 * Membership. The archive carried no verified membership details, so the page
 * states that plainly and routes interested supporters to the contact route
 * rather than presenting invented tiers or benefits.
 */
export default async function MembershipPage({
  params,
}: PageProps<"/[locale]/membership">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.membership.eyebrow}
        title={dict.nav.membership}
        description={dict.membership.description}
      />

      <section className="py-section">
        <Container size="wide">
          <Card className="items-center gap-4 border-dashed p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-500/15 text-heritage-300">
              <Ticket aria-hidden className="h-6 w-6" />
            </span>
            <Badge tone="outline">{dict.verification.missing}</Badge>
            <h2 className="font-display text-title font-semibold text-foreground">
              {dict.membership.emptyTitle}
            </h2>
            <p className="max-w-xl text-body text-muted">
              {dict.membership.emptyBody}
            </p>
            <Link
              href={localePath(locale, routePaths.contact)}
              className={buttonClass("primary", "md", "mt-2")}
            >
              {dict.membership.cta}
            </Link>
          </Card>
        </Container>
      </section>
    </>
  );
}
