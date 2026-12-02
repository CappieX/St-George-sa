import type { Metadata } from "next";
import { CustomerOrders, PageIntro } from "@/components/club";
import { toLocale } from "@/i18n/config";
import { routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/account">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return buildMetadata({ locale, title: "Account", path: routePaths.account });
}

export default async function AccountPage({ params }: PageProps<"/[locale]/account">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return (
    <>
      <PageIntro
        eyebrow={locale === "am" ? "የደጋፊ መለያ" : "SUPPORTER ACCOUNT"}
        title={locale === "am" ? "የእርስዎ ትዕዛዞች" : "YOUR ORDERS"}
        description={locale === "am" ? "በዚህ አሳሽ የተቀመጡ የመደብር ትዕዛዞች።" : "Review store demo orders saved in this browser."}
      />
      <section className="py-section">
        <CustomerOrders locale={locale} />
      </section>
    </>
  );
}
