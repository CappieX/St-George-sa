import type { Metadata } from "next";
import { NewsExplorer, PageIntro } from "@/components/club";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { buildNewsFeed } from "@/lib/news-feed";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/news">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.news,
    description: dict.journal.description,
    path: routePaths.news,
  });
}

/**
 * News index. Renders the full editorial feed; articles without a resolvable
 * title are skipped inside `ClubJournal` rather than filled with placeholders.
 */
export default async function NewsPage({ params }: PageProps<"/[locale]/news">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.journal.eyebrow}
        title={dict.nav.news}
        description={dict.journal.description}
      />
      <NewsExplorer items={buildNewsFeed(locale)} locale={locale} />
    </>
  );
}
