import { ClubCrest, Container } from "@/components/ui";
import { defaultLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";

/**
 * Route-level loading state for the homepage.
 *
 * A branded skeleton that mirrors the hero and grid rhythm of the real page so
 * the layout does not jump when content streams in. Marked `aria-busy` with a
 * screen-reader announcement.
 */
export default function HomeLoading() {
  const dict = getDictionary(defaultLocale);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-1 flex-col"
    >
      <span className="sr-only">{dict.common.loading}</span>

      <section className="bg-charcoal-900">
        <Container size="wide" className="flex flex-col gap-6 py-24 sm:py-32">
          <div className="h-4 w-40 animate-pulse-soft rounded-pill bg-charcoal-700" />
          <div className="h-16 w-3/4 max-w-2xl animate-pulse-soft rounded-xl bg-charcoal-800 sm:h-20" />
          <div className="h-6 w-1/2 max-w-md animate-pulse-soft rounded-lg bg-charcoal-800" />
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="h-14 w-44 animate-pulse-soft rounded-pill bg-charcoal-800" />
            <div className="h-14 w-44 animate-pulse-soft rounded-pill bg-charcoal-800" />
          </div>
        </Container>
      </section>

      <section className="py-section">
        <Container size="wide" className="flex flex-col gap-10">
          <ClubCrest className="h-10 w-auto opacity-40" decorative />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((key) => (
              <div
                key={key}
                className="h-48 animate-pulse-soft rounded-xl bg-surface-muted"
              />
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
