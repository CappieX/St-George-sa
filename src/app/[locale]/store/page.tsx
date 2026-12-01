import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PageIntro, Storefront } from "@/components/club";
import { Container, buttonClass } from "@/components/ui";
import { products } from "@/data/products";
import { toLocale } from "@/i18n/config";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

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
      <PageIntro
        eyebrow={locale === "am" ? "የቅዱስ ጊዮርጊስ ደጋፊ ስብስብ" : "SAINT GEORGE · SUPPORTER COLLECTION"}
        title={locale === "am" ? "ቅርሱን ይልበሱ" : "WEAR THE LEGACY"}
        description={
          locale === "am"
            ? "በክለቡ ቀለሞች የተነሳሱ የደጋፊ ልብሶችና የጨዋታ ቀን ዕቃዎች።"
            : "Supporter shirt and matchday accessory concepts inspired by Saint George's red, gold and black."
        }
        aside={
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-ivory-100/15 bg-charcoal-900">
            <Image
              src="/store/heritage-shirt.svg"
              alt="Red and gold Saint George supporter shirt concept artwork"
              fill
              priority
              sizes="22rem"
              className="object-cover"
            />
            <span className="absolute bottom-3 left-3 bg-charcoal-900/90 px-3 py-1 text-micro font-semibold uppercase tracking-[0.14em] text-club-400">
              Concept collection
            </span>
          </div>
        }
        actions={
          <>
            <a href="#collection" className={buttonClass("primary", "md")}>
              {locale === "am" ? "ስብስቡን ያስሱ" : "Shop the collection"}
              <ArrowDown aria-hidden className="h-4 w-4" />
            </a>
            <Link
              href={localePath(locale, routePaths.cart)}
              className={buttonClass("outline", "md")}
            >
              {locale === "am" ? "ወደ ጋሪ" : "View bag"}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </>
        }
      />
      <section id="collection" className="py-section">
        <Container size="wide" className="flex flex-col gap-6">
          <div className="border-l-2 border-club-400 bg-surface px-4 py-3 text-caption leading-relaxed text-muted sm:px-5">
            {locale === "am"
              ? "የምንጭ ድረ-ገጹ የምርት ዝርዝር ባዶ ነበር። ከታች ያሉት ንድፎችና ዋጋዎች መደብሩን ለማሳየት በአካባቢው የተፈጠሩ ናቸው፤ እውነተኛ ክለብ ክምችት ወይም የተፈቀደ ዋጋ አይደሉም።"
              : "The captured original shop had no products. These locally created designs and ETB amounts make the experience usable, but are concepts—not verified official stock or club-approved prices."}
          </div>
          <Storefront products={products} locale={locale} />
        </Container>
      </section>
    </>
  );
}
