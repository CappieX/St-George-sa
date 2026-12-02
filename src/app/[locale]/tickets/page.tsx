import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { PageIntro } from "@/components/club";
import { Badge, Card, Container, buttonClass } from "@/components/ui";
import { footballData } from "@/lib/football-data";
import { effTicketing } from "@/lib/ticketing";
import { toLocale } from "@/i18n/config";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/tickets">): Promise<Metadata> {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  return buildMetadata({ locale, title: "Tickets", path: routePaths.tickets });
}

export default async function TicketsPage({ params }: PageProps<"/[locale]/tickets">) {
  const { locale: segment } = await params;
  const locale = toLocale(segment);
  const fixtures = footballData.listFixtures();

  return (
    <>
      <PageIntro
        eyebrow={locale === "am" ? "የጨዋታ ቀን ተሞክሮ" : "MATCHDAY EXPERIENCE"}
        title={locale === "am" ? "ቲኬት ያግኙ" : "BE THERE"}
        description={
          locale === "am"
            ? "ጨዋታዎችን ያግኙ፤ ሁኔታው ሲረጋገጥ ቲኬት በየተወሰነው የEFF ስርዓት ይሸከማል።"
            : "Discover fixtures and continue through the EFF-authorized ticketing system when available."
        }
      />
      <section className="py-section">
        <Container size="wide" className="flex flex-col gap-8">
          {fixtures.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {fixtures.map((match) => (
                <Card key={match.id} className="gap-5 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Badge tone="neutral">{match.competition ?? "Fixture"}</Badge>
                    <Badge tone="outline">Archived snapshot</Badge>
                  </div>
                  <h2 className="font-display text-heading text-foreground">
                    {resolveLocalized(match.title, locale) ?? "Saint George FC"}
                  </h2>
                  <p className="text-body text-muted">
                    {[match.dateGregorian, match.kickoffLocal, match.venue].filter(Boolean).join(" · ")}
                  </p>
                  {effTicketing.isConfigured() ? (
                    <Link
                      href={localePath(locale, `${routePaths.matches}/${match.id}`)}
                      className={buttonClass("primary", "md", "self-start")}
                    >
                      {locale === "am" ? "ወደ ጨዋታ ቀጥል" : "Continue"}
                    </Link>
                  ) : (
                    <p className="border-l-2 border-club-400 pl-4 text-body-sm text-muted">
                      {locale === "am"
                        ? "EFF ቲኬት ማውጫ እና የክፍያ ማወቂያ አሁን አልተገናኘም።"
                        : "EFF ticket inventory and authorized payment checkout are not currently configured."}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <Card className="items-center gap-5 border-dashed p-12 text-center">
              <Ticket aria-hidden className="h-8 w-8 text-club-400" />
              <Badge tone="outline">
                {locale === "am" ? "ጨዋታ አልተረጋገጠም" : "FIXTURE PENDING"}
              </Badge>
              <h2 className="font-display text-title text-foreground">
                {locale === "am" ? "ለቲኬት የተረጋገጠ ጨዋታ የለም" : "No verified ticketable fixture"}
              </h2>
              <p className="max-w-xl text-body text-muted">
                {locale === "am"
                  ? "ይህ ገጽ አስቀድመው የተረጋገጠ የEFF ቲኬት መረጃ ሳይኖር የቲኬት ሽያጭን አያስመልክትም።"
                  : "This page does not invent ticket availability or process unofficial ticket payments."}
              </p>
              <Link href={localePath(locale, routePaths.matches)} className={buttonClass("outline", "md")}>
                {locale === "am" ? "ጨዋታዎችን ይመልከቱ" : "View matches"}
              </Link>
            </Card>
          )}
        </Container>
      </section>
    </>
  );
}
