import { Landmark } from "lucide-react";
import {
  Badge,
  Card,
  Container,
  SectionHeading,
  VerificationBadge,
} from "@/components/ui";
import { historyMilestones } from "@/data/history";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import type { HistoryMilestone } from "@/types/content";

type LegacyTimelineProps = {
  locale?: Locale;
  milestones?: readonly HistoryMilestone[];
  id?: string;
  className?: string;
};

/**
 * LegacyTimeline — the club's chronology.
 *
 * The Phase 1 audit found no dated milestone chronology in the archive, so the
 * default collection is empty and the component renders an explicit "awaiting
 * confirmation" state. No unverified history is invented to fill the space; the
 * component simply lights up once real milestones are supplied.
 */
export function LegacyTimeline({
  locale = defaultLocale,
  milestones = historyMilestones,
  id,
  className,
}: LegacyTimelineProps) {
  const dict = getDictionary(locale);

  return (
    <section
      id={id}
      className={cn("bg-surface-muted py-section", className)}
    >
      <Container size="wide" className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={dict.timeline.eyebrow}
          title={dict.timeline.title}
          description={dict.timeline.description}
        />

        {milestones.length > 0 ? (
          <ol className="flex flex-col">
            {milestones.map((milestone) => {
              const title = resolveLocalized(milestone.title, locale);
              const description = resolveLocalized(
                milestone.description,
                locale,
              );
              return (
                <li
                  key={milestone.id}
                  className="grid grid-cols-[0.75rem_1fr] gap-5"
                >
                  <div className="relative flex justify-center">
                    <span
                      aria-hidden
                      className="absolute inset-y-0 w-px bg-border"
                    />
                    <span
                      aria-hidden
                      className="relative z-10 mt-1.5 h-3 w-3 rounded-full bg-heritage-500 ring-4 ring-surface-muted"
                    />
                  </div>
                  <div className="flex flex-col gap-3 pb-10">
                    <div className="flex flex-wrap items-center gap-3">
                      {milestone.year ? (
                        <Badge tone="gold">{milestone.year}</Badge>
                      ) : null}
                      <VerificationBadge
                        status={milestone.verification}
                        locale={locale}
                      />
                    </div>
                    {title ? (
                      <h3 className="font-display text-title-sm font-semibold text-foreground">
                        {title}
                      </h3>
                    ) : null}
                    {description ? (
                      <p className="max-w-2xl text-body text-muted">
                        {description}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <Card className="items-center gap-4 border-dashed p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-500/15 text-heritage-300">
              <Landmark aria-hidden className="h-6 w-6" />
            </span>
            <Badge tone="outline">{dict.verification.missing}</Badge>
            <h3 className="font-display text-title font-semibold text-foreground">
              {dict.timeline.emptyTitle}
            </h3>
            <p className="max-w-xl text-body text-muted">
              {dict.timeline.emptyBody}
            </p>
          </Card>
        )}
      </Container>
    </section>
  );
}
