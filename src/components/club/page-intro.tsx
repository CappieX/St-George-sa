import type { ReactNode } from "react";
import { Container, SectionHeading } from "@/components/ui";
import { cn } from "@/lib/cn";

type PageIntroProps = {
  breadcrumb?: ReactNode;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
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
  className,
}: PageIntroProps) {
  return (
    <section
      className={cn("border-b border-border bg-surface-muted", className)}
    >
      <Container size="wide" className="flex flex-col gap-6 py-14 sm:py-20">
        {breadcrumb}
        <SectionHeading
          headingLevel="h1"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
      </Container>
    </section>
  );
}
