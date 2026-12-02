import {
  ClubFooter,
  ClubNavigation,
  FooterReveal,
  MobileFanNavigation,
} from "@/components/club";
import { PwaManager } from "@/components/pwa/pwa-manager";
import { SanjawWidget } from "@/features/sanjaw/components/sanjaw-widget";
import { locales, toLocale } from "@/i18n/config";
import { StoreCartProvider } from "@/components/club/StoreCartProvider";

/** Enumerate the supported locales so every localized route is rendered. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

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
    <div className="sg-locale contents" lang={locale}>
      <StoreCartProvider locale={locale}>
        <div id="top" />
        <ClubNavigation locale={locale} />
        <main lang={locale} className="flex flex-1 flex-col">
          {children}
        </main>
        <FooterReveal>
          <ClubFooter locale={locale} />
        </FooterReveal>
        <MobileFanNavigation locale={locale} />
        <PwaManager locale={locale} />
        <SanjawWidget locale={locale} />
      </StoreCartProvider>
    </div>
  );
}
