import type { Metadata } from "next";
import { LegacyTimeline, PageIntro, RelatedLinks } from "@/components/club";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/history">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.history,
    description: dict.timeline.description,
    path: routePaths.history,
  });
}

/**
 * History. The dated chronology lives in `LegacyTimeline`; the archive held no
 * milestones, so it renders an explicit "awaiting confirmation" state rather
 * than an invented timeline.
 */
export default async function HistoryPage({
  params,
}: PageProps<"/[locale]/history">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.timeline.eyebrow}
        title={dict.nav.history}
        description={dict.timeline.description}
      />
      <LegacyTimeline locale={locale} />
      <RelatedLinks locale={locale} routes={["achievements", "heritage"]} />
    </>
  );
}
