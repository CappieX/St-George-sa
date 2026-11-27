"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Newspaper } from "lucide-react";
import {
  Badge,
  Card,
  CardBody,
  CardMedia,
  CardMeta,
  CardTitle,
  Chip,
  Container,
  MediaImage,
} from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import type { NewsFeedItem } from "@/lib/news-feed";

type NewsExplorerProps = {
  items: readonly NewsFeedItem[];
  locale?: Locale;
  className?: string;
};

const ALL = "all";

/**
 * NewsExplorer — the filterable editorial feed.
 *
 * The archive's only populated news classification is the squad badge (every
 * article's `category` is null), so the filter operates on the real squad axis
 * rather than a fabricated category taxonomy. Filtering runs entirely on the
 * client over the pre-resolved items; a filter with no matches shows an
 * explicit empty state instead of silently showing nothing.
 */
export function NewsExplorer({
  items,
  locale = defaultLocale,
  className,
}: NewsExplorerProps) {
  const dict = getDictionary(locale);
  const [squad, setSquad] = useState<string>(ALL);

  const squads = useMemo(() => {
    const seen = new Set<string>();
    for (const item of items) {
      if (item.squad) seen.add(item.squad);
    }
    return [...seen];
  }, [items]);

  const visible = useMemo(
    () => (squad === ALL ? items : items.filter((item) => item.squad === squad)),
    [items, squad],
  );

  const countFor = (value: string) =>
    value === ALL
      ? items.length
      : items.filter((item) => item.squad === value).length;

  return (
    <section className={cn("bg-background py-section", className)}>
      <Container size="wide" className="flex flex-col gap-8">
        {squads.length > 1 ? (
          <div
            role="group"
            aria-label={dict.journal.filterLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <Chip active={squad === ALL} onClick={() => setSquad(ALL)}>
              {dict.journal.allSquads}
              <span className="ms-1 text-micro opacity-70">{countFor(ALL)}</span>
            </Chip>
            {squads.map((value) => (
              <Chip
                key={value}
                active={squad === value}
                onClick={() => setSquad(value)}
              >
                {value}
                <span className="ms-1 text-micro opacity-70">
                  {countFor(value)}
                </span>
              </Chip>
            ))}
          </div>
        ) : null}

        {visible.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <Card key={item.id} interactive className="group relative">
                <CardMedia>
                  <MediaImage
                    asset={item.cover}
                    alt={item.coverAlt}
                    aspect="video"
                    imageClassName="transition-transform duration-700 ease-sg-out group-hover:scale-105"
                  />
                </CardMedia>
                <CardBody>
                  <CardMeta>
                    {item.squad ? (
                      <Badge tone="heritage">{item.squad}</Badge>
                    ) : null}
                    {item.publishedLabel ? (
                      <time dateTime={item.publishedAt ?? undefined}>
                        {item.publishedLabel}
                      </time>
                    ) : null}
                  </CardMeta>
                  <CardTitle as="h3">
                    <Link
                      href={item.href}
                      className="after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {item.title}
                    </Link>
                  </CardTitle>
                  {item.summary ? (
                    <p className="text-body-sm text-muted">{item.summary}</p>
                  ) : null}
                </CardBody>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="items-center gap-3 border-dashed p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-surface-muted text-muted">
              <Newspaper aria-hidden className="h-5 w-5" />
            </span>
            <p className="text-body-sm text-muted">
              {squad === ALL ? dict.journal.empty : dict.journal.filteredEmpty}
            </p>
          </Card>
        )}
      </Container>
    </section>
  );
}
