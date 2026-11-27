import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaffProfile } from "@/components/club";
import { Breadcrumb, Container, type BreadcrumbItem } from "@/components/ui";
import { getStaffBySlug, staff } from "@/data/staff";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

/** Prerender one page per captured staff member. */
export function generateStaticParams() {
  return staff.map((member) => ({ slug: member.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/coaches/[slug]">): Promise<Metadata> {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const dict = getDictionary(locale);
  const member = getStaffBySlug(slug);
  return buildMetadata({
    locale,
    title:
      resolveLocalized(member?.name, locale) ?? dict.nav.coaches,
    path: `${routePaths.coaches}/${slug}`,
  });
}

/**
 * A single coaching-staff profile.
 *
 * The portrait falls back to the club crest and placeholder biographies are
 * labelled rather than presented as authored copy (handled inside
 * `StaffProfile`).
 */
export default async function CoachProfilePage({
  params,
}: PageProps<"/[locale]/coaches/[slug]">) {
  const { locale: segment, slug } = await params;
  const locale = toLocale(segment);
  const member = getStaffBySlug(slug);
  if (!member) notFound();

  const dict = getDictionary(locale);
  const name = resolveLocalized(member.name, locale) ?? dict.common.unknown;

  const trail: BreadcrumbItem[] = [
    { label: dict.nav.home, href: localePath(locale, routePaths.home) },
    { label: dict.nav.coaches, href: localePath(locale, routePaths.coaches) },
    { label: name },
  ];

  return (
    <section className="py-section">
      <Container size="wide" className="flex flex-col gap-8">
        <Breadcrumb label={dict.breadcrumb.label} items={trail} />
        <StaffProfile member={member} locale={locale} headingLevel="h1" />
      </Container>
    </section>
  );
}
