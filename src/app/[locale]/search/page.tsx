import type { Metadata } from "next";
import { PageIntro, SearchExperience } from "@/components/club";
import { Container } from "@/components/ui";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { routePaths } from "@/lib/routes";
import { buildSearchIndex } from "@/lib/search";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/search">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.search,
    description: dict.search.description,
    path: routePaths.search,
  });
}

/**
 * Site search. The localized index is built on the server from the validated
 * content modules and handed to the client surface, which filters it in place.
 */
export default async function SearchPage({
  params,
}: PageProps<"/[locale]/search">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  const entries = buildSearchIndex(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.search.eyebrow}
        title={dict.search.title}
        description={dict.search.description}
      />

      <section className="bg-surface py-section">
        <Container size="narrow">
          <SearchExperience entries={entries} locale={locale} />
        </Container>
      </section>
    </>
  );
}
