import type { ReactNode } from "react";

function isSafeHref(href: string): boolean {
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Renders a small, safe subset of Markdown as React nodes. */
export function MarkdownText({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let paragraph: string[] = [];
  let key = 0;

  function flushParagraph() {
    if (paragraph.length === 0) return;
    const value = paragraph.join(" ").trim();
    paragraph = [];
    if (!value) return;
    blocks.push(
      <p key={key} className="mb-2 last:mb-0">
        {renderInline(value, key)}
      </p>,
    );
    key += 1;
  }

  function flushList() {
    if (list.length === 0) return;
    const items = list;
    list = [];
    blocks.push(
      <ul key={key} className="mb-2 list-disc space-y-1 ps-4 last:mb-0">
        {items.map((item, index) => (
          <li key={index}>{renderInline(item, key * 20 + index)}</li>
        ))}
      </ul>,
    );
    key += 1;
  }

  for (const line of lines) {
    const item = line.match(/^\s*[-*]\s+(.+)$/);
    if (item) {
      flushParagraph();
      list.push(item[1] ?? "");
      continue;
    }
    if (line.trim().length === 0) {
      flushList();
      flushParagraph();
      continue;
    }
    flushList();
    paragraph.push(line.trim());
  }
  flushList();
  flushParagraph();

  return <div className="text-body-sm leading-relaxed">{blocks}</div>;
}

function renderInline(text: string, keyPrefix: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let index = 0;

  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    const token = match[0];
    const tokenKey = `${keyPrefix}-${index}`;
    if (token.startsWith("**")) {
      nodes.push(
        <strong key={tokenKey} className="font-semibold">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code
          key={tokenKey}
          className="rounded-xs bg-white/10 px-1 py-0.5 text-[0.85em]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      const linked = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
      const href = linked?.[2];
      if (linked && href && isSafeHref(href)) {
        const external = href.startsWith("http");
        nodes.push(
          <a
            key={tokenKey}
            href={href}
            className="underline decoration-club-400/70 underline-offset-2 hover:decoration-club-400"
            {...(external
              ? { target: "_blank", rel: "noreferrer noopener" }
              : {})}
          >
            {linked[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    }
    last = start + token.length;
    index += 1;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
