import Link from "next/link";
import { Newspaper } from "lucide-react";
import {
  Badge,
  Card,
  CardBody,
  CardMedia,
  CardMeta,
  CardTitle,
  Container,
  MediaImage,
  SectionHeading,
  buttonClass,
} from "@/components/ui";
import { newsArticles } from "@/data/news";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { excerpt } from "@/lib/html";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import type { NewsArticle } from "@/types/content";

type ClubJournalProps = {
  locale?: Locale;
  articles?: readonly NewsArticle[];
  /** Restrict the journal to a single squad, when provided. */
  squad?: string | null;
  limit?: number;
  /** Section id, so the hero scroll hint can target it. */
  id?: string;
  className?: string;
};

function formatDate(iso: string | null, locale: Locale): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * ClubJournal — the editorial feed.
 *
 * A responsive card grid of the club's latest stories. Titles and excerpts are
 * resolved through the bilingual fallback chain; because the archive's English
 * bodies are empty, the Ethiopic body supplies the excerpt. Cards without a
 * resolvable title are skipped rather than filled with placeholder copy.
 */
export function ClubJournal({
  locale = defaultLocale,
  articles = newsArticles,
  squad = null,
  limit = 6,
  id,
  className,
}: ClubJournalProps) {
  const dict = getDictionary(locale);
  const pool = squad
    ? articles.filter((article) => article.squad === squad)
    : articles;

  const visible = pool
    .map((article) => ({
      article,
      title: resolveLocalized(article.title, locale),
    }))
    .filter(
      (entry): entry is { article: NewsArticle; title: string } =>
        entry.title !== null,
    )
    .slice(0, limit);

  return (
    <section id={id} className={cn("bg-background py-section", className)}>
      <Container size="wide" className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={dict.journal.eyebrow}
          title={dict.journal.title}
          description={dict.journal.description}
          action={
            <Link
              href={localePath(locale, routePaths.news)}
              className={buttonClass("outline", "md")}
            >
              {dict.actions.viewAll}
            </Link>
          }
        />

        {visible.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map(({ article, title }) => {
              const href = localePath(
                locale,
                `${routePaths.news}/${article.slug}`,
              );
              const summary =
                excerpt(
                  resolveLocalized(article.body, locale),
                  160,
                ) || null;
              const date = formatDate(article.publishedAt, locale);
              const alt =
                resolveLocalized(article.coverImage?.alt, locale) ?? title;

              return (
                <Card
                  key={article.id}
                  interactive
                  className="group relative"
                >
                  <CardMedia>
                    <MediaImage
                      asset={article.coverImage}
                      alt={alt}
                      aspect="video"
                      imageClassName="transition-transform duration-700 ease-sg-out group-hover:scale-105"
                    />
                  </CardMedia>
                  <CardBody>
                    <CardMeta>
                      {article.squad ? (
                        <Badge tone="heritage">{article.squad}</Badge>
                      ) : null}
                      {date ? <time dateTime={article.publishedAt ?? undefined}>{date}</time> : null}
                    </CardMeta>
                    <CardTitle as="h3">
                      <Link
                        href={href}
                        className="after:absolute after:inset-0 focus-visible:outline-none"
                      >
                        {title}
                      </Link>
                    </CardTitle>
                    {summary ? (
                      <p className="text-body-sm text-muted">{summary}</p>
                    ) : null}
                  </CardBody>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="items-center gap-3 border-dashed p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-surface-muted text-muted">
              <Newspaper aria-hidden className="h-5 w-5" />
            </span>
            <p className="text-body-sm text-muted">{dict.journal.empty}</p>
          </Card>
        )}
      </Container>
    </section>
  );
}
