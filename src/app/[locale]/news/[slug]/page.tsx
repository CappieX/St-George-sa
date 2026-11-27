import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Badge,
  Breadcrumb,
  Container,
  MediaImage,
  SectionHeading,
  VerificationBadge,
} from "@/components/ui";
import { getNewsArticleBySlug, newsArticles } from "@/data/news";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { excerpt, stripHtml } from "@/lib/html";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

/** Prerender one page per captured article. */
export function generateStaticParams() {
  return newsArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/news/[slug]">): Promise<Metadata> {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  const article = getNewsArticleBySlug(slug);
  return buildMetadata({
    locale,
    title: resolveLocalized(article?.title, locale) ?? dict.nav.news,
    description: excerpt(resolveLocalized(article?.body, locale), 160),
    path: `${routePaths.news}/${slug}`,
  });
}

/**
 * A single news article.
 *
 * The archived body is preserved as source HTML; until it is sanitised for
 * rich rendering it is reduced to plain text (`stripHtml`) so no legacy markup
 * reaches the interface. An empty body renders an explicit empty state.
 */
export default async function NewsArticlePage({
  params,
}: PageProps<"/[locale]/news/[slug]">) {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const article = getNewsArticleBySlug(slug);
  if (!article) notFound();

  const dict = getDictionary(locale);
  const title = resolveLocalized(article.title, locale) ?? dict.common.unknown;
  const body = stripHtml(resolveLocalized(article.body, locale));
  const coverAlt = resolveLocalized(article.coverImage?.alt, locale) ?? title;
  const date = article.publishedAt
    ? new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(article.publishedAt))
    : null;

  return (
    <article className="flex flex-1 flex-col">
      <Container size="default" className="flex flex-col gap-8 py-14 sm:py-20">
        <Breadcrumb
          label={dict.breadcrumb.label}
          items={[
            { label: dict.nav.home, href: localePath(locale, routePaths.home) },
            { label: dict.nav.news, href: localePath(locale, routePaths.news) },
            { label: title },
          ]}
        />

        <SectionHeading
          headingLevel="h1"
          eyebrow={dict.journal.eyebrow}
          title={title}
        />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {article.squad ? <Badge tone="heritage">{article.squad}</Badge> : null}
          {date ? (
            <span className="text-caption text-muted">
              {dict.journal.published} ·{" "}
              <time dateTime={article.publishedAt ?? undefined}>{date}</time>
            </span>
          ) : null}
          <VerificationBadge status={article.verification} locale={locale} />
        </div>
      </Container>

      <Container size="wide" className="pb-12">
        <MediaImage
          asset={article.coverImage}
          alt={coverAlt}
          aspect="wide"
          priority
          sizes="(min-width: 1024px) 88rem, 100vw"
          className="rounded-xl"
        />
      </Container>

      <Container size="narrow" className="flex flex-1 flex-col gap-6 pb-20">
        {body ? (
          <p className="whitespace-pre-line text-body-lg leading-relaxed text-muted">
            {body}
          </p>
        ) : (
          <p className="rounded-lg border border-dashed border-border px-4 py-6 text-body-sm text-muted">
            {dict.common.empty}
          </p>
        )}
        <p className="text-caption text-muted">{dict.footer.sourceNote}</p>
      </Container>
    </article>
  );
}
