import type { Metadata } from "next";
import { PageIntro, StoreCheckout } from "@/components/club";
import { products } from "@/data/products";
import { toLocale } from "@/i18n/config";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/checkout">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return buildMetadata({
    locale,
    title: locale === "am" ? "ደህንነቱ የተጠበቀ ክፍያ" : "Checkout",
    path: routePaths.checkout,
  });
}

export default async function CheckoutPage({
  params,
}: PageProps<"/[locale]/store/checkout">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return (
    <>
      <PageIntro
        eyebrow={locale === "am" ? "የትዕዛዝ ዝርዝር" : "DELIVERY & PAYMENT"}
        title={locale === "am" ? "ትዕዛዝዎን ያጠናቅቁ" : "COMPLETE YOUR ORDER"}
        description={locale === "am" ? "የማድረሻ መረጃዎን ያስገቡ፤ ክፍያው በማድረሻ ጊዜ ይሆናል።" : "Add delivery details. The current checkout option is cash on delivery."}
      />
      <section className="py-section">
        <StoreCheckout products={products} locale={locale} />
      </section>
    </>
  );
}
