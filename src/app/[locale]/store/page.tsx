import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { products } from "@/data/products";
import { toLocale } from "@/i18n/config";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { StorefrontClient } from "@/components/club/StorefrontClient";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return buildMetadata({
    locale,
    title: locale === "am" ? "የደጋፊ መደብር" : "Supporter Store",
    path: routePaths.store,
  });
}

export default async function StorePage({
  params,
}: PageProps<"/[locale]/store">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);

  return (
    <>
      <section className="px-4 pb-20 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <Container size="wide" className="flex flex-col gap-6">
          <div className="rounded-xl border-l-2 border-[#FFD100] bg-[#141416] px-4 py-3 text-xs leading-relaxed text-white/55 sm:px-5">
            {locale === "am"
              ? "ምርቶችና ዋጋዎች ከተሰጠው የምርት ካታሎግ የተወሰዱ የማሳያ መረጃዎች ናቸው። ትዕዛዞች በዚህ አሳሽ ውስጥ ብቻ ይቀመጣሉ።"
              : "Products, imagery and ETB prices are populated from the supplied catalogue. This storefront is a local demo; orders are stored in this browser and are not confirmed club stock."}
          </div>
          <StorefrontClient products={products} locale={locale} />
        </Container>
      </section>
    </>
  );
}
