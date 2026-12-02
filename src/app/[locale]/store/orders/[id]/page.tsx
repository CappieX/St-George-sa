import type { Metadata } from "next";
import { PageIntro, StoreOrderConfirmation } from "@/components/club";
import { toLocale } from "@/i18n/config";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/orders/[id]">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return buildMetadata({
    locale,
    title: locale === "am" ? "የትዕዛዝ ማረጋገጫ" : "Order confirmation",
    path: `${routePaths.store}/orders`,
  });
}

export default async function StoreOrderPage({
  params,
}: PageProps<"/[locale]/store/orders/[id]">) {
  const { locale: segment, id } = await params;
  const locale = toLocale(segment);
  return (
    <>
      <PageIntro
        eyebrow={locale === "am" ? "የትዕዛዝ ማረጋገጫ" : "ORDER REFERENCE"}
        title={locale === "am" ? "ትዕዛዝዎ" : "ORDER RECEIVED"}
      />
      <section className="py-section">
        <StoreOrderConfirmation orderId={id} locale={locale} />
      </section>
    </>
  );
}
