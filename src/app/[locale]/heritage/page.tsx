import type { Metadata } from "next";
import {
  AchievementsShowcase,
  LegacyTimeline,
  PageIntro,
  RelatedLinks,
} from "@/components/club";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/heritage">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.heritage,
    description: dict.timeline.description,
    path: routePaths.heritage,
  });
}

/**
 * Heritage: the club's chronology and its honours.
 *
 * The archive held neither dated milestones nor verified honours, so both
 * sections render explicit "awaiting confirmation" states — no history or
 * trophy is invented.
 */
export default async function HeritagePage({
  params,
}: PageProps<"/[locale]/heritage">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro eyebrow={dict.timeline.eyebrow} title={dict.nav.heritage} />
      <LegacyTimeline locale={locale} />
      <AchievementsShowcase locale={locale} />

      <RelatedLinks locale={locale} routes={["history", "achievements"]} />
    </>
  );
}
