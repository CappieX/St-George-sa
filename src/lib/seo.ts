import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";
import { localePath } from "./routes";

type BuildMetadataArgs = {
  /**
   * The page's own title segment. A plain string flows through the root
   * layout's `%s · ቅዱስ ጊዮርጊስ` template; pass `{ absolute }` to bypass the
   * template (used by the homepage, whose title is already the club name).
   */
  title: Metadata["title"];
  locale: Locale;
  description?: string;
  /** Locale-neutral path, e.g. `/news` or `/news/{slug}`. */
  path?: string;
};

/**
 * Builds per-page SEO metadata.
 *
 * `alternates.languages` advertises the Amharic and English variants of the
 * same route as `hreflang` links, which keeps the two locales discoverable to
 * search engines without guessing an absolute deployment origin.
 */
export function buildMetadata({
  title,
  locale,
  description,
  path = "",
}: BuildMetadataArgs): Metadata {
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localePath(locale, path)]),
  );
  const canonical = localePath(locale, path);
  const titleText =
    typeof title === "string"
      ? title
      : title && typeof title === "object" && "absolute" in title
        ? title.absolute
        : title && typeof title === "object" && "default" in title
          ? title.default
          : undefined;
  const image = "/brand/hero-stadium-lion.png";

  return {
    title,
    ...(description ? { description } : {}),
    alternates: { canonical, languages },
    openGraph: {
      ...(titleText ? { title: titleText } : {}),
      ...(description ? { description } : {}),
      type: "website",
      locale: locale === "am" ? "am_ET" : "en_US",
      url: canonical,
      siteName: "Saint George FC",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      ...(titleText ? { title: titleText } : {}),
      ...(description ? { description } : {}),
      images: [image],
    },
  };
}
