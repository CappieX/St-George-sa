import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro, ProductDetail } from "@/components/club";
import { Breadcrumb } from "@/components/ui";
import { products, getProductBySlug } from "@/data/products";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/[slug]">): Promise<Metadata> {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const product = getProductBySlug(slug);
  return buildMetadata({
    locale,
    title: product?.name ?? getDictionary(locale).nav.store,
    description: product?.description ?? undefined,
    path: `${routePaths.store}/${slug}`,
  });
}

export default async function ProductPage({
  params,
}: PageProps<"/[locale]/store/[slug]">) {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        breadcrumb={
          <Breadcrumb
            label={dict.breadcrumb.label}
            items={[
              { label: dict.nav.home, href: localePath(locale, routePaths.home) },
              { label: dict.nav.store, href: localePath(locale, routePaths.store) },
              { label: product.name },
            ]}
          />
        }
        eyebrow={product.category}
        title={product.name}
        description={product.description ?? undefined}
      />
      <ProductDetail product={product} locale={locale} />
    </>
  );
}
