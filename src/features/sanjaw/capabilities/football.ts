import { localePath, routePaths } from "@/lib/routes";
import { resolveLocalized } from "@/lib/localized";
import {
  baseCompetition,
  classifyMatch,
  footballData,
} from "@/lib/football-data";
import type { Match, StandingsTable } from "@/types/content";
import type { GroundingFact } from "../ai/providers/types";
import type { SanjawCard } from "../types";
import type { CapabilityDefinition } from "./types";
import { linkCard, navLabel, pick, result } from "./support";

/**
 * Football capabilities: fixtures, results, standings and football news.
 *
 * All football data comes from the archived capture through the
 * `FootballDataProvider` seam. Nothing is presented as live: a record the
 * archive marked `live` is reported as a historical snapshot, and competitions
 * the build cannot serve are named explicitly rather than approximated.
 */

const MAX_MATCHES = 5;

function matchHref(locale: "am" | "en", match: Match): string {
  return localePath(locale, `${routePaths.matches}/${match.id}`);
}

function matchCard(locale: "am" | "en", match: Match): SanjawCard {
  const descriptor = classifyMatch(match);
  const home = match.homeTeam ?? "";
  const away = match.awayTeam ?? "";
  return {
    kind: "match",
    title:
      resolveLocalized(match.title, locale) ??
      ([home, away].filter(Boolean).join(" vs ") || match.id),
    competition: baseCompetition(match.competition) ?? undefined,
    homeTeam: home,
    awayTeam: away,
    homeScore: match.homeScore,
    awayScore: match.awayScore,
    status: match.status,
    freshness: descriptor.freshness,
    href: matchHref(locale, match),
  };
}

function matchFact(locale: "am" | "en", match: Match): GroundingFact {
  const descriptor = classifyMatch(match);
  const fixture = [match.homeTeam, match.awayTeam]
    .filter((team): team is string => Boolean(team))
    .join(" vs ");
  const score =
    match.homeScore !== null && match.awayScore !== null
      ? ` ${match.homeScore}-${match.awayScore}`
      : "";
  return {
    title: resolveLocalized(match.title, locale) ?? fixture,
    snippet: [
      `${fixture}${score}`,
      baseCompetition(match.competition),
      match.dateGregorian,
      `(${descriptor.freshness})`,
    ]
      .filter(Boolean)
      .join(" · "),
    sourceType:
      locale === "am" ? "የጨዋታ ማህደር" : "match archive",
    href: matchHref(locale, match),
  };
}

const ARCHIVE_CAVEAT = {
  am: "ሁሉም መረጃ ከተቀዳ የማህደር ቅጂ የተወሰደ ታሪካዊ መረጃ ነው፤ ሕያው አይደለም።",
  en: "All records are historical snapshots from the archived capture; none are live.",
};

export const footballResults: CapabilityDefinition = {
  id: "football-results",
  name: { am: "የጨዋታ ውጤቶች", en: "Football results" },
  description: "Returns completed results recorded in the archived archive.",
  category: "match",
  version: "1.0.0",
  permissions: ["content:read"],
  triggers: {
    am: ["ውጤት", "ውጤቶች", "ተጠናቀቀ", "ጨዋታዎች"],
    en: ["result", "results", "score", "scores", "finished", "completed"],
  },
  tools: [
    {
      id: "list_results",
      name: "List results",
      description: "Returns the most recent completed results.",
      parameters: [
        { name: "limit", type: "number", description: "How many to return." },
      ],
    },
  ],
  availability: () =>
    footballData.listResults().length > 0 ? "available" : "unavailable",
  execute(toolId, context) {
    const label = pick(context.locale, "የጨዋታ ውጤቶች", "Football results");
    const results = footballData.listResults().slice(0, MAX_MATCHES);

    if (results.length === 0) {
      return result("football-results", toolId, label, {
        ok: false,
        unavailable: [
          pick(
            context.locale,
            "በማህደሩ ውስጥ የተጠናቀቀ ውጤት አልተገኘም።",
            "The archive contained no completed results.",
          ),
        ],
        cards: [
          linkCard(
            navLabel(context.locale, "matches"),
            localePath(context.locale, routePaths.matches),
          ),
        ],
      });
    }

    return result("football-results", toolId, label, {
      text: ARCHIVE_CAVEAT[context.locale],
      facts: results.map((match) => matchFact(context.locale, match)),
      cards: results.map((match) => matchCard(context.locale, match)),
    });
  },
};

export const footballFixtures: CapabilityDefinition = {
  id: "football-fixtures",
  name: { am: "የተያዙ ጨዋታዎች", en: "Football fixtures" },
  description: "Returns upcoming fixtures when the source can provide them.",
  category: "match",
  version: "1.0.0",
  permissions: ["content:read"],
  triggers: {
    am: ["ቀጣይ ጨዋታ", "የተያዘ", "የተያዙ", "ጨዋታ መርሃ"],
    en: ["fixture", "fixtures", "upcoming", "next match", "schedule"],
  },
  tools: [
    {
      id: "list_fixtures",
      name: "List fixtures",
      description: "Returns scheduled fixtures.",
      parameters: [],
    },
  ],
  availability: () =>
    footballData.listFixtures().length > 0 ? "available" : "unavailable",
  execute(toolId, context) {
    const label = pick(context.locale, "የተያዙ ጨዋታዎች", "Football fixtures");
    const link = linkCard(
      navLabel(context.locale, "matches"),
      localePath(context.locale, routePaths.matches),
    );
    const fixtures = footballData.listFixtures().slice(0, MAX_MATCHES);

    if (fixtures.length === 0) {
      return result("football-fixtures", toolId, label, {
        ok: false,
        unavailable: [
          pick(
            context.locale,
            "በማህደሩ ውስጥ የተያዘ ጨዋታ አልተመዘገበም፤ ቀጥታ የጨዋታ መርሃ ግብርም የለም።",
            "The archive recorded no scheduled fixtures, and no live fixture feed is available.",
          ),
        ],
        cards: [link],
      });
    }

    return result("football-fixtures", toolId, label, {
      text: ARCHIVE_CAVEAT[context.locale],
      facts: fixtures.map((match) => matchFact(context.locale, match)),
      cards: [link, ...fixtures.map((match) => matchCard(context.locale, match))],
    });
  },
};

function standingsRows(table: StandingsTable) {
  return table.rows.slice(0, 6).map((row) => ({
    position: row.position,
    club: row.club,
    played: row.played,
    points: row.points,
    isOwnClub: row.isOwnClub,
  }));
}

export const leagueStandings: CapabilityDefinition = {
  id: "league-standings",
  name: { am: "የሊግ ሰንጠረዥ", en: "League standings" },
  description: "Returns the archived league table and the club's position.",
  category: "match",
  version: "1.0.0",
  permissions: ["content:read"],
  triggers: {
    am: ["ሰንጠረዥ", "ደረጃ", "ነጥብ", "ሊግ"],
    en: ["standings", "table", "position", "league table", "points"],
  },
  tools: [
    {
      id: "get_standings",
      name: "Get standings",
      description: "Returns the captured league table.",
      parameters: [],
    },
  ],
  availability: () => (footballData.getStandings() ? "available" : "unavailable"),
  execute(toolId, context) {
    const label = pick(context.locale, "የሊግ ሰንጠረዥ", "League table");
    const table = footballData.getStandings();
    const link = linkCard(
      navLabel(context.locale, "standings"),
      localePath(context.locale, routePaths.standings),
    );

    if (!table) {
      return result("league-standings", toolId, label, {
        ok: false,
        unavailable: [
          pick(
            context.locale,
            "በማህደሩ ውስጥ የሊግ ሰንጠረዥ አልተገኘም።",
            "The archive contained no league table.",
          ),
        ],
        cards: [link],
      });
    }

    const own = table.rows.find((row) => row.isOwnClub);
    const rows = standingsRows(table);

    return result("league-standings", toolId, label, {
      text: [
        ARCHIVE_CAVEAT[context.locale],
        table.updatedAt
          ? pick(context.locale, `የተሻሻለበት: ${table.updatedAt}`, `Updated: ${table.updatedAt}`)
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
      facts: own
        ? [
            {
              title: table.competition,
              snippet: pick(
                context.locale,
                `ቅዱስ ጊዮርጊስ በ${own.position}ኛ ደረጃ ላይ ነው — ${own.points ?? "-"} ነጥብ።`,
                `Saint George sits ${own.position} — ${own.points ?? "-"} points.`,
              ),
              sourceType: pick(context.locale, "የሊግ ሰንጠረዥ", "league table"),
              href: localePath(context.locale, routePaths.standings),
            },
          ]
        : [],
      cards: [
        {
          kind: "standing",
          title: table.competition,
          competition: table.season ?? undefined,
          rows,
        },
        link,
      ],
    });
  },
};

export const globalFootballInformation: CapabilityDefinition = {
  id: "global-football-information",
  name: { am: "አጠቃላይ የእግር ኳስ መረጃ", en: "Global football information" },
  description:
    "General football knowledge (rules, competitions). Not a live external data source.",
  category: "assistant",
  version: "1.0.0",
  permissions: [],
  triggers: {
    am: ["የእግር ኳስ ሕግ", "ውድድር", "ቻምፒዮንስ ሊግ", "ፕሪሚየር ሊግ"],
    en: [
      "premier league",
      "champions league",
      "la liga",
      "bundesliga",
      "serie a",
      "ligue 1",
      "world cup",
      "afcon",
      "offside rule",
    ],
  },
  tools: [
    {
      id: "football_info",
      name: "General football information",
      description: "Signals that only general football knowledge is available.",
      parameters: [],
    },
  ],
  availability: () => "degraded",
  execute(toolId, context) {
    const label = pick(
      context.locale,
      "አጠቃላይ የእግር ኳስ መረጃ",
      "General football knowledge",
    );
    return result("global-football-information", toolId, label, {
      text: pick(
        context.locale,
        "አጠቃላይ የእግር ኳስ እውቀት ብቻ ይገኛል፤ ይህ በክለቡ የተረጋገጠ ወይም ቀጥታ መረጃ አይደለም።",
        "Only general football knowledge is available; it is not club-verified or live data.",
      ),
      unavailable: [
        pick(
          context.locale,
          "ቀጥታ የውጭ ሊግ መረጃ (ጨዋታዎች፣ ውጤቶች፣ ሰንጠረዦች) በዚህ ስሪት አይገኝም።",
          "Live external-league data (fixtures, results, standings) is not available in this build.",
        ),
      ],
    });
  },
};

export const footballNews: CapabilityDefinition = {
  id: "football-news",
  name: { am: "የእግር ኳስ ዜና", en: "Football news" },
  description:
    "External football news ingestion. Not configured in this build; club news is available instead.",
  category: "news",
  version: "1.0.0",
  permissions: ["content:read"],
  triggers: {
    am: ["የእግር ኳስ ዜና", "የውጭ ዜና"],
    en: ["football news", "transfer news", "external news"],
  },
  tools: [
    {
      id: "search_football_news",
      name: "Search football news",
      description: "Would search an external football news feed.",
      parameters: [],
    },
  ],
  availability: () => "unavailable",
  execute(toolId, context) {
    const label = pick(context.locale, "የእግር ኳስ ዜና", "Football news");
    return result("football-news", toolId, label, {
      ok: false,
      unavailable: [
        pick(
          context.locale,
          "የውጭ የእግር ኳስ ዜና ምንጭ ገና አልተገናኘም፤ የተቀደው የክለብ ዜና ብቻ ይገኛል።",
          "External football news ingestion is not configured; only archived club news is available.",
        ),
      ],
      cards: [
        linkCard(
          navLabel(context.locale, "news"),
          localePath(context.locale, routePaths.news),
        ),
      ],
    });
  },
};

export const footballCapabilities: CapabilityDefinition[] = [
  footballResults,
  footballFixtures,
  leagueStandings,
  globalFootballInformation,
  footballNews,
];
