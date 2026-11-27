import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { ContactForm, PageIntro } from "@/components/club";
import { Badge, Card, Container } from "@/components/ui";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.contact,
    description: dict.contact.description,
    path: routePaths.contact,
  });
}

/**
 * Contact. The archive carried no verified address, phone or email details, so
 * the page states that plainly rather than inventing contact channels. The
 * enquiry form validates submissions today and is ready for delivery once the
 * club connects an inbox.
 */
export default async function ContactPage({
  params,
}: PageProps<"/[locale]/contact">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.contact.eyebrow}
        title={dict.nav.contact}
        description={dict.contact.description}
      />

      <section className="py-section">
        <Container size="wide" className="flex flex-col gap-12">
          <Card className="items-center gap-4 border-dashed p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-500/15 text-heritage-300">
              <MapPin aria-hidden className="h-6 w-6" />
            </span>
            <Badge tone="outline">{dict.verification.missing}</Badge>
            <h2 className="font-display text-title font-semibold text-foreground">
              {dict.contact.emptyTitle}
            </h2>
            <p className="max-w-xl text-body text-muted">
              {dict.contact.emptyBody}
            </p>
          </Card>

          <ContactForm locale={locale} />
        </Container>
      </section>
    </>
  );
}
