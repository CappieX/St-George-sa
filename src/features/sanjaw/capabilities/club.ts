import { historyMilestones, players } from "@/data";
import { localePath, routePaths } from "@/lib/routes";
import { resolveLocalized } from "@/lib/localized";
import {
  getKnowledgeDocument,
  retrieve,
  tokenize,
  tokenizeQuery,
} from "../knowledge";
import type { Player } from "@/types/content";
import type { CapabilityDefinition } from "./types";
import { linkCard, navLabel, pick, result, toFact } from "./support";

/**
 * Club capabilities: verified club knowledge, history, player information and
 * club news. Every answer is grounded in the migrated content; where the
 * archive held nothing, the capability says so instead of inventing data.
 */

const CLUB_DOC_IDS = ["club:profile", "club:identity", "club:supporters"];

export const clubKnowledge: CapabilityDefinition = {
  id: "club-knowledge",
  name: { am: "የክለብ መረጃ", en: "Club knowledge" },
  description:
    "Verified facts about Saint George FC: identity, motto, home ground, supporters and profile.",
  category: "club",
  version: "1.0.0",
  permissions: ["content:read"],
  triggers: {
    am: ["ክለብ", "ቅዱስ ጊዮርጊስ", "መሪ ቃል", "ስታዲየም", "ሜዳ", "ደጋፊ", "የተመሠረተ"],
    en: [
      "club",
      "saint george",
      "motto",
      "stadium",
      "ground",
      "supporters",
      "founded",
      "identity",
      "profile",
      "about",
    ],
  },
  tools: [
    {
      id: "club_overview",
      name: "Club overview",
      description: "Returns verified club identity and profile facts.",
      parameters: [],
    },
  ],
  availability: () => "available",
  execute(toolId, context) {
    const label = pick(context.locale, "የክለብ መረጃ", "Club profile");
    if (toolId !== "club_overview") {
      return result("club-knowledge", toolId, label, {
        ok: false,
        unavailable: ["Unknown tool."],
      });
    }

    const docs = CLUB_DOC_IDS.map((id) => getKnowledgeDocument(id)).filter(
      (doc): doc is NonNullable<typeof doc> => Boolean(doc),
    );

    if (docs.length === 0) {
      return result("club-knowledge", toolId, label, {
        ok: false,
        unavailable: [
          "The archive contained no verified club profile or identity data.",
        ],
      });
    }

    return result("club-knowledge", toolId, label, {
      text: docs
        .map((doc) => resolveLocalized(doc.text, context.locale) ?? "")
        .filter(Boolean)
        .join("\n\n"),
      facts: docs.map((doc) => toFact(doc, context.locale)),
      cards: [
        linkCard(
          navLabel(context.locale, "club"),
          localePath(context.locale, routePaths.club),
        ),
      ],
    });
  },
};

/** Matches a player by the tokens in the visitor's turn (am or en). */
function findPlayer(query: string): Player | undefined {
  const tokens = tokenizeQuery(query).filter((token) => token.length >= 3);
  if (tokens.length === 0) return undefined;

  let best: Player | undefined;
  let bestScore = 0;

  for (const player of players) {
    const nameParts = [
      player.name.am,
      player.name.en,
      player.slug.replace(/-/g, " "),
    ].filter((part): part is string => Boolean(part));
    const nameTokens = new Set(nameParts.flatMap((part) => tokenize(part)));

    let score = 0;
    for (const token of tokens) {
      if (nameTokens.has(token)) {
        score += 2;
      } else if (
        token.length >= 4 &&
        Array.from(nameTokens).some((name) => name.includes(token))
      ) {
        score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = player;
    }
  }

  return best;
}

export const playerInformation: CapabilityDefinition = {
  id: "player-information",
  name: { am: "የተጫዋች መረጃ", en: "Player information" },
  description:
    "Looks up Saint George players from the verified squad listings, including profile pages.",
  category: "club",
  version: "1.0.0",
  permissions: ["content:read"],
  triggers: {
    am: ["ተጫዋች", "ተጫዋቾች", "ጎል ጠባቂ", "አጥቂ", "ተከላካይ", "አማካይ"],
    en: [
      "player",
      "players",
      "squad",
      "goalkeeper",
      "keeper",
      "striker",
      "forward",
      "defender",
      "midfielder",
    ],
  },
  tools: [
    {
      id: "find_player",
      name: "Find player",
      description: "Finds a player profile by name, or lists squad members.",
      parameters: [
        { name: "name", type: "string", description: "A player's name." },
      ],
    },
  ],
  availability: () => (players.length > 0 ? "available" : "unavailable"),
  execute(toolId, context) {
    const label = pick(context.locale, "የተጫዋች መረጃ", "Player profiles");
    if (toolId !== "find_player") {
      return result("player-information", toolId, label, {
        ok: false,
        unavailable: ["Unknown tool."],
      });
    }

    const matched = findPlayer(context.query);
    const doc = matched
      ? getKnowledgeDocument(`player:${matched.id}`)
      : undefined;

    if (matched && doc) {
      return result("player-information", toolId, label, {
        text: resolveLocalized(doc.text, context.locale) ?? "",
        facts: [toFact(doc, context.locale)],
        cards: [
          {
            kind: "player",
            title: resolveLocalized(matched.name, context.locale) ?? matched.slug,
            position: matched.position ?? undefined,
            shirtNumber: matched.shirtNumber,
            team: resolveLocalized(matched.teamName, context.locale) ?? undefined,
            href: localePath(
              context.locale,
              `${routePaths.players}/${matched.slug}`,
            ),
          },
        ],
      });
    }

    // No single player matched — offer the best-matching profiles instead.
    const hits = retrieve(context.query, {
      categories: ["players"],
      locale: context.locale,
      limit: 4,
    });

    if (hits.length === 0) {
      return result("player-information", toolId, label, {
        ok: false,
        unavailable: [
          "No matching player was found in the archived squad listings.",
        ],
        cards: [
          linkCard(
            navLabel(context.locale, "teams"),
            localePath(context.locale, routePaths.teams),
          ),
        ],
      });
    }

    return result("player-information", toolId, label, {
      facts: hits.map((hit) => toFact(hit.document, context.locale)),
      cards: [
        linkCard(
          navLabel(context.locale, "teams"),
          localePath(context.locale, routePaths.teams),
        ),
      ],
    });
  },
};

export const clubHistory: CapabilityDefinition = {
  id: "club-history",
  name: { am: "የክለብ ታሪክ", en: "Club history" },
  description:
    "Answers about the club's dated history and milestones, when the archive holds them.",
  category: "club",
  version: "1.0.0",
  permissions: ["content:read"],
  triggers: {
    am: ["ታሪክ", "ታሪካዊ", "ቅርስ", "የድሮ"],
    en: ["history", "historical", "heritage", "milestones", "timeline"],
  },
  tools: [
    {
      id: "club_history",
      name: "Club history",
      description: "Returns the club's dated milestones.",
      parameters: [],
    },
  ],
  availability: () => (historyMilestones.length > 0 ? "available" : "unavailable"),
  execute(toolId, context) {
    const label = pick(context.locale, "የክለብ ታሪክ", "Club history");
    const link = linkCard(
      navLabel(context.locale, "history"),
      localePath(context.locale, routePaths.history),
    );

    if (historyMilestones.length === 0) {
      return result("club-history", toolId, label, {
        ok: false,
        unavailable: [
          pick(
            context.locale,
            "በምንጭ ማህደሩ ውስጥ የተረጋገጠ የታሪክ ጊዜ መስመር አልተገኘም።",
            "The source archive contained no verified dated history milestones.",
          ),
        ],
        cards: [link],
      });
    }

    const facts = historyMilestones
      .map((milestone) => {
        const title = resolveLocalized(milestone.title, context.locale);
        const description = resolveLocalized(milestone.description, context.locale);
        if (!title && !description) return null;
        return {
          title: [milestone.year, title].filter(Boolean).join(" — "),
          snippet: description ?? title ?? "",
          sourceType: "club history",
          href: localePath(context.locale, routePaths.history),
        };
      })
      .filter((fact): fact is NonNullable<typeof fact> => Boolean(fact));

    return result("club-history", toolId, label, { facts, cards: [link] });
  },
};

export const clubNews: CapabilityDefinition = {
  id: "club-news",
  name: { am: "የክለብ ዜና", en: "Club news" },
  description:
    "Searches the archived Saint George news articles and links to the source article.",
  category: "news",
  version: "1.0.0",
  permissions: ["content:read"],
  triggers: {
    am: ["ዜና", "ዜናዎች", "ማስታወቂያ", "ልጥፍ"],
    en: ["news", "article", "articles", "announcement", "story", "stories"],
  },
  tools: [
    {
      id: "search_news",
      name: "Search club news",
      description: "Finds archived club news articles matching the turn.",
      parameters: [
        { name: "query", type: "string", description: "What to search for." },
      ],
    },
  ],
  availability: () => "available",
  execute(toolId, context) {
    const label = pick(context.locale, "የክለብ ዜና", "Club news");
    const newsLink = linkCard(
      navLabel(context.locale, "news"),
      localePath(context.locale, routePaths.news),
    );

    if (toolId !== "search_news") {
      return result("club-news", toolId, label, {
        ok: false,
        unavailable: ["Unknown tool."],
        cards: [newsLink],
      });
    }

    const hits = retrieve(context.query, {
      categories: ["news"],
      locale: context.locale,
      limit: 5,
    });

    if (hits.length === 0) {
      return result("club-news", toolId, label, {
        ok: false,
        unavailable: [
          pick(
            context.locale,
            "ከጥያቄው ጋር የሚዛመድ ዜና በማህደሩ ውስጥ አልተገኘም።",
            "No matching news article was found in the archive.",
          ),
        ],
        cards: [newsLink],
      });
    }

    const articleCards = hits.slice(0, 3).map((hit) => {
      const doc = hit.document;
      return linkCard(
        resolveLocalized(doc.title, context.locale) ?? doc.id,
        doc.href
          ? localePath(context.locale, doc.href)
          : localePath(context.locale, routePaths.news),
      );
    });

    return result("club-news", toolId, label, {
      facts: hits.map((hit) => toFact(hit.document, context.locale)),
      cards: [newsLink, ...articleCards],
    });
  },
};

export const clubCapabilities: CapabilityDefinition[] = [
  clubKnowledge,
  playerInformation,
  clubHistory,
  clubNews,
];
