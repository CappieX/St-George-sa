import type { ReactNode } from "react";
import { Container, SectionHeading } from "@/components/ui";
import { cn } from "@/lib/cn";

type PageIntroProps = {
  breadcrumb?: ReactNode;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

/**
 * PageIntro — the masthead that opens every inner page.
 *
 * Renders the page's single `h1` above a hairline band so each destination
 * carries one clear, accessible title before its section content begins. An
 * optional `breadcrumb` trail renders above the title for deeper routes.
 */
export function PageIntro({
  breadcrumb,
  eyebrow,
  title,
  description,
  aside,
  actions,
  className,
}: PageIntroProps) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden border-b border-border bg-surface-muted",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(112deg,rgba(181,31,43,0.18)_0%,transparent_38%),linear-gradient(0deg,rgba(11,11,12,0.7),transparent_70%)]"
      />
      <Container
        size="wide"
        className="relative grid min-h-[15rem] items-end gap-8 py-12 sm:min-h-[18rem] sm:py-16 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="flex flex-col gap-6">
          {breadcrumb}
          <SectionHeading
            headingLevel="h1"
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        {aside ? (
          <div className="flex min-h-36 items-end justify-start sm:min-h-44 lg:justify-end">
            {aside}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
