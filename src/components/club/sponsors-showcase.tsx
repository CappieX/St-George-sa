import Link from "next/link";
import { Handshake } from "lucide-react";
import {
  Badge,
  Card,
  Container,
  SectionHeading,
  buttonClass,
} from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { localePath, routePaths } from "@/lib/routes";

type SponsorsShowcaseProps = {
  locale?: Locale;
  id?: string;
  className?: string;
};

/**
 * SponsorsShowcase — the club's partners.
 *
 * The Phase 1 audit recorded no source-backed sponsor information (see
 * docs/CONTENT_VERIFICATION.md), so no partner marks are invented here. The
 * section states that plainly and routes interested partners to the contact
 * route instead of displaying fabricated logos.
 */
export function SponsorsShowcase({
  locale = defaultLocale,
  id,
  className,
}: SponsorsShowcaseProps) {
  const dict = getDictionary(locale);

  return (
    <section id={id} className={cn("bg-surface py-section", className)}>
      <Container size="wide" className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={dict.sponsors.eyebrow}
          title={dict.sponsors.title}
          description={dict.sponsors.description}
        />

        <Card className="items-center gap-4 border-dashed p-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-heritage-500/15 text-heritage-300">
            <Handshake aria-hidden className="h-6 w-6" />
          </span>
          <Badge tone="outline">{dict.verification.missing}</Badge>
          <h3 className="font-display text-title font-semibold text-foreground">
            {dict.sponsors.emptyTitle}
          </h3>
          <p className="max-w-xl text-body text-muted">
            {dict.sponsors.emptyBody}
          </p>
          <Link
            href={localePath(locale, routePaths.contact)}
            className={buttonClass("primary", "md", "mt-2")}
          >
            {dict.sponsors.cta}
          </Link>
        </Card>
      </Container>
    </section>
  );
}
