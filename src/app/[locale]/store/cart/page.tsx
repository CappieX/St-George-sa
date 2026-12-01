import type { Metadata } from "next";
import { PageIntro, ShoppingCart } from "@/components/club";
import { products } from "@/data/products";
import { toLocale } from "@/i18n/config";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/cart">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return buildMetadata({
    locale,
    title: locale === "am" ? "የግዢ ጋሪ" : "Shopping bag",
    path: routePaths.cart,
  });
}

export default async function CartPage({
  params,
}: PageProps<"/[locale]/store/cart">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return (
    <>
      <PageIntro
        eyebrow={locale === "am" ? "የግዢ ማጠቃለያ" : "YOUR MATCHDAY PICKS"}
        title={locale === "am" ? "የእርስዎ ጋሪ" : "YOUR BAG"}
        description={locale === "am" ? "ትዕዛዝዎን ያረጋግጡና ወደ ክፍያ ይቀጥሉ።" : "Review your items and continue to delivery details."}
      />
      <section className="py-section">
        <ShoppingCart products={products} locale={locale} />
      </section>
    </>
  );
}
