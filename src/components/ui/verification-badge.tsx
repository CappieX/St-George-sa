import { Badge, type BadgeTone } from "./badge";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import type { VerificationStatus } from "@/types/content";

/**
 * Verification status is part of the content contract (see the Phase 1 audit),
 * so it is surfaced in the interface rather than hidden. Nothing marked
 * `unverified`, `outdated` or `missing` is presented as confirmed.
 */
const toneFor: Record<VerificationStatus, BadgeTone> = {
  extracted: "gold",
  "source-captured": "neutral",
  unverified: "outline",
  outdated: "heritage",
  missing: "ink",
};

export function verificationTone(status: VerificationStatus): BadgeTone {
  return toneFor[status];
}

export function verificationLabel(
  status: VerificationStatus,
  locale: Locale = defaultLocale,
): string {
  return getDictionary(locale).verification[status];
}

type VerificationBadgeProps = {
  status: VerificationStatus;
  locale?: Locale;
  className?: string;
};

export function VerificationBadge({
  status,
  locale = defaultLocale,
  className,
}: VerificationBadgeProps) {
  return (
    <Badge tone={toneFor[status]} className={className}>
      {verificationLabel(status, locale)}
    </Badge>
  );
}
