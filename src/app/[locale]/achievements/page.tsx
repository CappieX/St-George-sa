import type { Metadata } from "next";
import { AchievementsShowcase, PageIntro, RelatedLinks } from "@/components/club";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/achievements">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.achievements,
    description: dict.achievements.description,
    path: routePaths.achievements,
  });
}

/**
 * Achievements. The honours register lives in `AchievementsShowcase`; the
 * archive held no verified trophy data, so it renders an explicit "awaiting
 * confirmation" state rather than an invented roll of honour.
 */
export default async function AchievementsPage({
  params,
}: PageProps<"/[locale]/achievements">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.achievements.eyebrow}
        title={dict.nav.achievements}
        description={dict.achievements.description}
      />
      <AchievementsShowcase locale={locale} />
      <RelatedLinks locale={locale} routes={["history", "heritage"]} />
    </>
  );
}
