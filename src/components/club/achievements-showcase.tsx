import { Trophy } from "lucide-react";
import {
  Badge,
  Card,
  CardBody,
  CardMeta,
  CardTitle,
  Container,
  SectionHeading,
  VerificationBadge,
} from "@/components/ui";
import { achievements } from "@/data/achievements";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import type { Achievement } from "@/types/content";

type AchievementsShowcaseProps = {
  locale?: Locale;
  achievements?: readonly Achievement[];
  id?: string;
  className?: string;
};

/**
 * AchievementsShowcase — the club's honours.
 *
 * The Phase 1 audit found no trophy or honour data in the archive, so the
 * default collection is empty and the component renders an explicit
 * "awaiting confirmation" state. No unverified achievements are invented; the
 * grid lights up unchanged once real honours are supplied.
 */
export function AchievementsShowcase({
  locale = defaultLocale,
  achievements: honours = achievements,
  id,
  className,
}: AchievementsShowcaseProps) {
  const dict = getDictionary(locale);

  return (
    <section id={id} className={cn("bg-background py-section", className)}>
      <Container size="wide" className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={dict.achievements.eyebrow}
          title={dict.achievements.title}
          description={dict.achievements.description}
        />

        {honours.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {honours.map((honour) => {
              const title = resolveLocalized(honour.title, locale);
              const evidence = resolveLocalized(honour.evidence, locale);
              return (
                <Card key={honour.id}>
                  <CardBody>
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold-500/15 text-gold-700">
                      <Trophy aria-hidden className="h-5 w-5" />
                    </span>
                    <CardMeta>
                      {honour.year ? (
                        <Badge tone="gold">{honour.year}</Badge>
                      ) : null}
                      {honour.category ? (
                        <span>{honour.category}</span>
                      ) : null}
                    </CardMeta>
                    {title ? <CardTitle as="h3">{title}</CardTitle> : null}
                    {evidence ? (
                      <p className="text-body-sm text-muted">{evidence}</p>
                    ) : null}
                    <VerificationBadge
                      status={honour.verification}
                      locale={locale}
                      className="self-start"
                    />
                  </CardBody>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="items-center gap-4 border-dashed p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-50 text-heritage-500">
              <Trophy aria-hidden className="h-6 w-6" />
            </span>
            <Badge tone="outline">{dict.verification.missing}</Badge>
            <h3 className="font-display text-title font-semibold text-foreground">
              {dict.achievements.emptyTitle}
            </h3>
            <p className="max-w-xl text-body text-muted">
              {dict.achievements.emptyBody}
            </p>
          </Card>
        )}
      </Container>
    </section>
  );
}
