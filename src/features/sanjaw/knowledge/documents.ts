import {
  club,
  manifest,
  matches,
  newsArticles,
  ownStandingsRow,
  players,
  standings,
  standingsRows,
  staff,
  teams,
} from "@/data";
import { classifyMatch } from "@/lib/football-data";
import { excerpt } from "@/lib/html";
import { routePaths } from "@/lib/routes";
import type { LocalizedText, VerificationStatus } from "@/types/content";
import type {
  KnowledgeCategory,
  KnowledgeDocument,
  KnowledgeVerification,
} from "./types";

/**
 * Builds the retrievable knowledge corpus from the *verified* club content.
 *
 * Every document is derived from a validated `src/data/*` record, so the
 * assistant can only ever ground its answers in content that actually exists in
 * the archive. Nothing is invented: fields that were absent in the source stay
 * absent, and placeholder biographies are explicitly labelled unverified.
 *
 * Documents carry both Amharic and English text (when the source had both) so
 * the lexical retriever can be searched in either language.
 */

/** The archived capture date, used as each document's freshness marker. */
const CAPTURED_AT = manifest.generatedAt;

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

function joinLines(parts: (string | null | undefined)[]): string | null {
  const lines = parts
    .map((part) => clean(part))
    .filter((part): part is string => part !== null);
  return lines.length > 0 ? lines.join("\n") : null;
}

/** Builds a bilingual text field from two parallel line lists. */
function pair(
  am: (string | null | undefined)[],
  en: (string | null | undefined)[],
): LocalizedText {
  return { am: joinLines(am), en: joinLines(en) };
}

/** Maps the content verification taxonomy onto the assistant's trust levels. */
function verificationFor(status: VerificationStatus): KnowledgeVerification {
  switch (status) {
    case "extracted":
    case "source-captured":
      return "verified";
    case "missing":
      return "missing";
    case "outdated":
      return "snapshot";
    case "unverified":
    default:
      return "unverified";
  }
}

/** Adds a document only when it carries at least a title or some text. */
function push(docs: KnowledgeDocument[], doc: KnowledgeDocument): void {
  const hasTitle = joinLines([doc.title.am, doc.title.en]) !== null;
  const hasText = joinLines([doc.text.am, doc.text.en]) !== null;
  if (hasTitle || hasText) docs.push(doc);
}

function clubDocuments(): KnowledgeDocument[] {
  if (!club) return [];
  const docs: KnowledgeDocument[] = [];
  const verification = verificationFor(club.verification);

  const facts = club.facts.map((fact) => ({
    am: [clean(fact.label.am), clean(fact.value.am)].filter(Boolean).join(": "),
    en: [clean(fact.label.en), clean(fact.value.en)].filter(Boolean).join(": "),
  }));

  push(docs, {
    id: "club:profile",
    category: "overview",
    title: club.name,
    text: pair(
      [club.about.am, ...facts.map((fact) => fact.am)],
      [club.about.en, ...facts.map((fact) => fact.en)],
    ),
    verification,
    sourceType: "club profile",
    href: routePaths.club,
    externalUrl: club.source.canonicalUrl,
    capturedAt: CAPTURED_AT,
  });

  push(docs, {
    id: "club:identity",
    category: "identity",
    title: club.name,
    text: pair(
      [
        club.motto.am ? `መሪ ቃል: ${club.motto.am}` : null,
        club.founded ? `የተመሠረተበት ዓመት: ${club.founded}` : null,
        club.homeStadium ? `የቤት ሜዳ: ${club.homeStadium}` : null,
        club.supporters ? `ደጋፊዎች: ${club.supporters}` : null,
      ],
      [
        club.motto.en ? `Motto: ${club.motto.en}` : null,
        club.founded ? `Founded: ${club.founded}` : null,
        club.homeStadium ? `Home stadium: ${club.homeStadium}` : null,
        club.supporters ? `Supporters: ${club.supporters}` : null,
      ],
    ),
    verification,
    sourceType: "club profile",
    href: routePaths.club,
    externalUrl: club.source.canonicalUrl,
    capturedAt: CAPTURED_AT,
  });

  push(docs, {
    id: "club:supporters",
    category: "supporters",
    title: club.name,
    text: pair([club.supporters], [club.supporters]),
    verification,
    sourceType: "club profile",
    href: routePaths.club,
    externalUrl: club.source.canonicalUrl,
    capturedAt: CAPTURED_AT,
  });

  return docs;
}

function teamDocuments(): KnowledgeDocument[] {
  return teams.map((team) => ({
    id: `team:${team.id}`,
    category: "identity",
    title: team.name,
    text: pair(
      [
        team.heading.am,
        `${team.squadPlayerIds.length} ተጫዋቾች`,
        `${team.squadStaffIds.length} ሠራተኞች`,
      ],
      [
        team.heading.en,
        `${team.squadPlayerIds.length} players`,
        `${team.squadStaffIds.length} staff`,
      ],
    ),
    verification: verificationFor(team.verification),
    sourceType: "team listing",
    href: `${routePaths.teams}/${team.slug}`,
    externalUrl: team.source.canonicalUrl,
    capturedAt: CAPTURED_AT,
  }));
}

function playerDocuments(): KnowledgeDocument[] {
  return players.map((player) => ({
    id: `player:${player.id}`,
    category: "players",
    title: player.name,
    text: pair(
      [
        player.position ? `አቋም: ${player.position}` : null,
        player.shirtNumber !== null ? `የማሽን ቁጥር: ${player.shirtNumber}` : null,
        clean(player.nationality) ? `ዜግነት: ${player.nationality}` : null,
        clean(player.teamName.am) ? `ቡድን: ${player.teamName.am}` : null,
        player.biographyIsPlaceholder ? null : player.biography.am,
      ],
      [
        player.position ? `Position: ${player.position}` : null,
        player.shirtNumber !== null ? `Shirt number: ${player.shirtNumber}` : null,
        clean(player.nationality) ? `Nationality: ${player.nationality}` : null,
        clean(player.teamName.en) ? `Team: ${player.teamName.en}` : null,
        player.biographyIsPlaceholder ? null : player.biography.en,
      ],
    ),
    verification: player.biographyIsPlaceholder
      ? "unverified"
      : verificationFor(player.verification),
    sourceType: "player profile",
    href: `${routePaths.players}/${player.slug}`,
    externalUrl: player.source.canonicalUrl,
    capturedAt: CAPTURED_AT,
  }));
}

function staffDocuments(): KnowledgeDocument[] {
  return staff.map((member) => ({
    id: `staff:${member.id}`,
    category: "coaches",
    title: member.name,
    text: pair(
      [
        member.role ? `ሚና: ${member.role}` : null,
        clean(member.teamName.am) ? `ቡድን: ${member.teamName.am}` : null,
        clean(member.nationality) ? `ዜግነት: ${member.nationality}` : null,
        member.biographyIsPlaceholder ? null : member.biography.am,
      ],
      [
        member.role ? `Role: ${member.role}` : null,
        clean(member.teamName.en) ? `Team: ${member.teamName.en}` : null,
        clean(member.nationality) ? `Nationality: ${member.nationality}` : null,
        member.biographyIsPlaceholder ? null : member.biography.en,
      ],
    ),
    verification: member.biographyIsPlaceholder
      ? "unverified"
      : verificationFor(member.verification),
    sourceType: "staff profile",
    href: `${routePaths.coaches}/${member.slug}`,
    externalUrl: member.source.canonicalUrl,
    capturedAt: CAPTURED_AT,
  }));
}

function newsDocuments(): KnowledgeDocument[] {
  return newsArticles.map((article) => ({
    id: `news:${article.id}`,
    category: "news",
    title: article.title,
    text: pair(
      [
        excerpt(article.body.am, 600),
        article.squad ? `ምድብ: ${article.squad}` : null,
        article.category ? `ምድብ: ${article.category}` : null,
        article.publishedAt ? `የታተመ: ${article.publishedAt}` : null,
      ],
      [
        excerpt(article.body.en, 600),
        article.squad ? `Squad: ${article.squad}` : null,
        article.category ? `Category: ${article.category}` : null,
        article.publishedAt ? `Published: ${article.publishedAt}` : null,
      ],
    ),
    verification: verificationFor(article.verification),
    sourceType: "news archive",
    href: `${routePaths.news}/${article.slug}`,
    externalUrl: article.source.canonicalUrl,
    capturedAt: CAPTURED_AT,
  }));
}

function matchDocuments(): KnowledgeDocument[] {
  return matches.map((match) => {
    const descriptor = classifyMatch(match);
    const teamsLine =
      [clean(match.homeTeam), clean(match.awayTeam)].filter(Boolean).join(" vs ") ||
      null;
    const score =
      match.homeScore !== null && match.awayScore !== null
        ? `${match.homeScore}-${match.awayScore}`
        : null;

    return {
      id: `match:${match.id}`,
      category: "matches",
      title: match.title,
      text: pair(
        [
          teamsLine,
          score ? `ውጤት: ${score}` : null,
          clean(match.competition) ? `ውድድር: ${match.competition}` : null,
          match.dateGregorian ? `ቀን: ${match.dateGregorian}` : null,
          clean(match.venue.am) ? `ስፍራ: ${match.venue.am}` : null,
          `ሁኔታ: ${descriptor.freshness}`,
        ],
        [
          teamsLine,
          score ? `Score: ${score}` : null,
          clean(match.competition) ? `Competition: ${match.competition}` : null,
          match.dateGregorian ? `Date: ${match.dateGregorian}` : null,
          clean(match.venue.en) ? `Venue: ${match.venue.en}` : null,
          `Status: ${descriptor.freshness}`,
        ],
      ),
      verification: match.snapshot
        ? ("snapshot" as const)
        : verificationFor(match.verification),
      sourceType: "match archive",
      href: `${routePaths.matches}/${match.id}`,
      externalUrl: match.source.canonicalUrl,
      capturedAt: CAPTURED_AT,
    };
  });
}

function standingsDocuments(): KnowledgeDocument[] {
  if (!standings) return [];
  const docs: KnowledgeDocument[] = [];
  const line = (row: (typeof standingsRows)[number]) =>
    `${row.position}. ${row.club}${row.points !== null ? ` — ${row.points}` : ""}`;

  push(docs, {
    id: `standing:${standings.id}`,
    category: "standings",
    title: { am: standings.competition, en: standings.competition },
    text: pair(
      [
        standings.season ? `የውድድር ዘመን: ${standings.season}` : null,
        standings.updatedAt ? `የተሻሻለበት: ${standings.updatedAt}` : null,
        ownStandingsRow
          ? `ቅዱስ ጊዮርጊስ: ${ownStandingsRow.position} — ${ownStandingsRow.points}`
          : null,
        ...standingsRows.slice(0, 3).map(line),
      ],
      [
        standings.season ? `Season: ${standings.season}` : null,
        standings.updatedAt ? `Updated: ${standings.updatedAt}` : null,
        ownStandingsRow
          ? `Saint George: ${ownStandingsRow.position} — ${ownStandingsRow.points}`
          : null,
        ...standingsRows.slice(0, 3).map(line),
      ],
    ),
    verification: "snapshot",
    sourceType: "league table",
    href: routePaths.standings,
    externalUrl: standings.source.canonicalUrl,
    capturedAt: CAPTURED_AT,
  });

  for (const row of standingsRows) {
    push(docs, {
      id: `standing:row:${row.clubSlug ?? row.position}`,
      category: "standings",
      title: { am: row.club, en: row.club },
      text: pair(
        [
          `${row.position}. ${row.club}`,
          row.played !== null ? `የተጫወተ: ${row.played}` : null,
          row.points !== null ? `ነጥብ: ${row.points}` : null,
          row.goalDifference !== null
            ? `የጎል ልዩነት: ${row.goalDifference}`
            : null,
        ],
        [
          `${row.position}. ${row.club}`,
          row.played !== null ? `Played: ${row.played}` : null,
          row.points !== null ? `Points: ${row.points}` : null,
          row.goalDifference !== null
            ? `Goal difference: ${row.goalDifference}`
            : null,
        ],
      ),
      verification: "snapshot",
      sourceType: "league table",
      href: routePaths.standings,
      capturedAt: CAPTURED_AT,
    });
  }

  return docs;
}

function provenanceDocument(): KnowledgeDocument[] {
  return [
    {
      id: "docs:provenance",
      category: "docs",
      title: { am: "የጣቢያው ምንጭ", en: "Site provenance" },
      text: {
        am: "ይህ ጣቢያ ከቅዱስ ጊዮርጊስ እግር ኳስ ክለብ ድረ-ገጽ በአንድ ወቅት ከተወሰደ ማህደር (archive) ላይ የተመሠረተ ነው። የጨዋታ ውጤቶች እና ሰንጠረዦች ታሪካዊ ቅጂ እንጂ ቀጥታ የሚዘመን መረጃ አይደሉም።",
        en: "This site is built from a point-in-time archive of the Saint George FC website. Match results and tables are historical snapshots, not a live feed.",
      },
      verification: "verified",
      sourceType: "application documentation",
      href: routePaths.home,
      capturedAt: CAPTURED_AT,
    },
  ];
}

let cached: KnowledgeDocument[] | null = null;

/** The full knowledge corpus, assembled once per server process. */
export function buildKnowledgeDocuments(): KnowledgeDocument[] {
  if (cached) return cached;
  cached = [
    ...clubDocuments(),
    ...teamDocuments(),
    ...playerDocuments(),
    ...staffDocuments(),
    ...newsDocuments(),
    ...matchDocuments(),
    ...standingsDocuments(),
    ...provenanceDocument(),
  ];
  return cached;
}

/** Finds a single document by its stable id. */
export function getKnowledgeDocument(id: string): KnowledgeDocument | undefined {
  return buildKnowledgeDocuments().find((doc) => doc.id === id);
}

/** Lists documents, optionally restricted to a set of categories. */
export function listKnowledgeDocuments(
  categories?: KnowledgeCategory[],
): KnowledgeDocument[] {
  const docs = buildKnowledgeDocuments();
  if (!categories || categories.length === 0) return docs;
  return docs.filter((doc) => categories.includes(doc.category));
}
