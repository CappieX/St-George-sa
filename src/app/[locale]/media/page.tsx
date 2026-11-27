import type { Metadata } from "next";
import { MediaGallery, PageIntro } from "@/components/club";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/media">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.nav.media,
    description: dict.gallery.description,
    path: routePaths.media,
  });
}

/**
 * Media centre: the full captured photo and video archive.
 *
 * Unlike the homepage strip, this renders every renderable asset. References
 * whose archived copy is missing degrade to the branded crest placeholder
 * inside `MediaImage` rather than showing a broken frame.
 */
export default async function MediaPage({
  params,
}: PageProps<"/[locale]/media">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro eyebrow={dict.gallery.eyebrow} title={dict.nav.media} />
      <MediaGallery locale={locale} limit={60} />
    </>
  );
}
