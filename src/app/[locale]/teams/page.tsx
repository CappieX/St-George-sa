import type { Metadata } from "next";
import { PageIntro, RelatedLinks, SquadShowcase } from "@/components/club";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/teams">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.teams,
    description: dict.squad.description,
    path: routePaths.teams,
  });
}

/**
 * Teams index. Lists every captured squad with its size and labels the squads
 * the archive left empty as awaiting confirmation.
 */
export default async function TeamsPage({
  params,
}: PageProps<"/[locale]/teams">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        eyebrow={dict.squad.eyebrow}
        title={dict.nav.teams}
        description={dict.squad.description}
      />
      <SquadShowcase locale={locale} limit={12} />

      <RelatedLinks locale={locale} routes={["coaches"]} />
    </>
  );
}
