import {
  ClubFooter,
  ClubNavigation,
  MobileFanNavigation,
} from "@/components/club";
import { PwaManager } from "@/components/pwa/pwa-manager";
import { SanjawWidget } from "@/features/sanjaw/components/sanjaw-widget";
import { locales, toLocale } from "@/i18n/config";

/** Enumerate the supported locales so every localized route is rendered. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/**
 * This layout reads URL data (`params.locale`) to pick the dictionary for the
 * shared chrome, so navigating into the `[locale]` segment from outside it is
 * allowed to block. Marking the segment `instant = false` says so explicitly:
 * Cache Components stops reporting the layout as an instant-navigation blocker,
 * while navigations between pages *inside* the segment are still validated.
 *
 * See `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/instant.md`.
 */
export const instant = false;

/**
 * Shared chrome for every localized route.
 *
 * The primary navigation, the closing footer and the mobile fan navigation are
 * mounted once here so each page renders only its own content. This keeps the
 * interface consistent across destinations and lets the route-level `loading`
 * and `error` boundaries swap content without the chrome flickering.
 */
export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);

  return (
    <>
      <div id="top" />
      <ClubNavigation locale={locale} />
      <main className="flex flex-1 flex-col">{children}</main>
      <ClubFooter locale={locale} />
      <MobileFanNavigation locale={locale} />
      <PwaManager locale={locale} />
      <SanjawWidget locale={locale} />
    </>
  );
}
