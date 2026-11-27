import type { Metadata } from "next";
import {
  AchievementsShowcase,
  ClubIdentity,
  ClubJournal,
  LegacyHero,
  LegacyTimeline,
  MatchdayExperience,
  MediaGallery,
  SponsorsShowcase,
  SquadShowcase,
} from "@/components/club";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: { absolute: dict.brand.fullName },
    description: dict.footer.tagline,
    path: routePaths.home,
  });
}

/**
 * Saint George FC homepage.
 *
 * Mobile-first: sections stack single-column and the fixed fan navigation owns
 * the bottom of the viewport, then the layout opens into two- and three-column
 * arrangements from `md`/`lg` upward. Content resolves from the validated data
 * modules only — sections whose source data is missing render an explicit,
 * labelled empty state rather than invented content.
 *
 * The shared navigation, footer and mobile chrome are mounted by the segment
 * layout in `./layout.tsx`.
 */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);

  return (
    <>
      <LegacyHero locale={locale} scrollTargetId="matchday" />
      <MatchdayExperience locale={locale} />
      <ClubIdentity locale={locale} />
      <ClubJournal locale={locale} id="news" />
      <SquadShowcase locale={locale} id="squads" />
      <AchievementsShowcase locale={locale} id="achievements" />
      <LegacyTimeline locale={locale} id="heritage" />
      <MediaGallery locale={locale} id="media" />
      <SponsorsShowcase locale={locale} id="sponsors" />
    </>
  );
}
