import { localePath } from "@/lib/routes";
import { tokenize, tokenizeQuery } from "../knowledge";
import { siteDestinations, type SiteDestination } from "./routes";
import type { CapabilityDefinition } from "./types";
import { linkCard, navLabel, pick, result } from "./support";

/**
 * Website navigation capability (spec §13).
 *
 * The assistant may only link to destinations from the centralized registry, so
 * it can never invent a URL. Matching is lexical across both locales, and when
 * nothing matches it offers the full list of real destinations instead of
 * guessing.
 */

function linkFor(destination: SiteDestination, locale: "am" | "en") {
  const label =
    (locale === "am" ? destination.label.am : destination.label.en) ??
    destination.key;
  return linkCard(label, localePath(locale, destination.path));
}

function matchDestinations(query: string): SiteDestination[] {
  const tokens = new Set(tokenizeQuery(query));
  if (tokens.size === 0) return [];

  return siteDestinations
    .map((destination) => {
      const labelTokens = new Set([
        ...tokenize(destination.label.am),
        ...tokenize(destination.label.en),
        ...tokenize(destination.key),
      ]);
      let score = 0;
      for (const token of tokens) {
        if (labelTokens.has(token)) score += 1;
      }
      return { destination, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.destination);
}

export const websiteNavigation: CapabilityDefinition = {
  id: "website-navigation",
  name: { am: "የጣቢያ አቅጣጫ", en: "Website navigation" },
  description:
    "Finds the right page on the Saint George site and links to it. Only real routes.",
  category: "navigation",
  version: "1.0.0",
  permissions: [],
  triggers: {
    am: ["ገጽ", "አቅጣጫ", "ወዴት", "አሳየኝ", "ክፈት", "አግኝ"],
    en: [
      "page",
      "where",
      "link",
      "open",
      "go to",
      "navigate",
      "find the",
      "take me",
    ],
  },
  tools: [
    {
      id: "resolve_destination",
      name: "Resolve destination",
      description: "Maps a request to a real site destination and links to it.",
      parameters: [
        { name: "query", type: "string", description: "What the fan wants." },
      ],
    },
  ],
  availability: () => "available",
  execute(toolId, context) {
    const label = pick(context.locale, "የጣቢያ አቅጣጫ", "Site navigation");

    if (toolId !== "resolve_destination") {
      return result("website-navigation", toolId, label, {
        ok: false,
        unavailable: ["Unknown tool."],
      });
    }

    const matches = matchDestinations(context.query);

    if (matches.length === 0) {
      return result("website-navigation", toolId, label, {
        text: pick(
          context.locale,
          "ከጥያቄው ጋር የሚዛመድ ገጽ አልተገኘም፤ ያሉት ገጾች ከዚህ በታች ቀርበዋል።",
          "No page matched exactly; here are the available destinations.",
        ),
        cards: siteDestinations.map((destination) =>
          linkFor(destination, context.locale),
        ),
      });
    }

    const top = matches.slice(0, 3);
    return result("website-navigation", toolId, label, {
      text: top
        .map(
          (destination) =>
            `${localePath(context.locale, destination.path)} — ${
              context.locale === "am" ? destination.label.am : destination.label.en
            }`,
        )
        .join("\n"),
      facts: top.map((destination) => ({
        title: navLabel(context.locale, destination.key),
        snippet: localePath(context.locale, destination.path),
        sourceType: pick(context.locale, "የጣቢያ አቅጣጫ", "site destination"),
        href: localePath(context.locale, destination.path),
      })),
      cards: matches.map((destination) => linkFor(destination, context.locale)),
    });
  },
};

export const navigationCapabilities: CapabilityDefinition[] = [websiteNavigation];
