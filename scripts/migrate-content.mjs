#!/usr/bin/env node
/**
 * Saint George FC — Phase 2 content extractor.
 *
 * Reads the archived Odoo HTML capture under `reference/original-website/`
 * and emits raw, untyped JSON into `src/data/generated/`. The typed, validated
 * modules in `src/data/` consume that JSON and are the public data API.
 *
 * The script is idempotent and never modifies the source archive.
 *
 * Usage: node scripts/migrate-content.mjs
 */

import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, dirname, relative, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, "..");
const REFERENCE_ROOT = join(PROJECT_ROOT, "reference", "original-website", "www.stgeorgesa.et");
const OUTPUT_DIR = join(PROJECT_ROOT, "src", "data", "generated");
const ORIGIN = "https://www.stgeorgesa.et";

const PLACEHOLDER_BIO = {
  player: "A profile for this player is on its way.",
  staff: "A profile for this member of staff is on its way.",
};

/* -------------------------------------------------------------------------- */
/* Filesystem helpers                                                          */
/* -------------------------------------------------------------------------- */

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const ALL_FILES = walk(REFERENCE_ROOT);
const HTML_FILES = ALL_FILES.filter((f) => f.toLowerCase().endsWith(".html"));
const ARCHIVED = new Set(ALL_FILES.map((f) => relative(REFERENCE_ROOT, f).split(sep).join("/")));

function archivePathFor(sourceUrl) {
  if (!sourceUrl) return null;
  let path = sourceUrl;
  try {
    if (/^https?:\/\//i.test(path)) path = new URL(path).pathname;
  } catch {
    /* keep as-is */
  }
  path = path.split("?")[0].split("#")[0].replace(/^\/+/, "");
  if (!path) return null;
  return ARCHIVED.has(path) ? `reference/original-website/www.stgeorgesa.et/${path}` : null;
}

/* -------------------------------------------------------------------------- */
/* HTML helpers                                                                */
/* -------------------------------------------------------------------------- */

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "\u2019",
  lsquo: "\u2018",
  rdquo: "\u201D",
  ldquo: "\u201C",
  hellip: "\u2026",
  mdash: "\u2014",
  ndash: "\u2013",
  middot: "\u00B7",
  times: "\u00D7",
};

function decodeEntities(input) {
  if (!input) return input;
  return input
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, name) => (name in NAMED_ENTITIES ? NAMED_ENTITIES[name] : m));
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

const ETHIOPIC = /[\u1200-\u137F]/;

function detectLocale(text) {
  return ETHIOPIC.test(text ?? "") ? "am" : "en";
}

function localized(value) {
  const clean = typeof value === "string" ? value.trim() : value;
  if (!clean) return { am: null, en: null };
  return detectLocale(clean) === "am" ? { am: clean, en: null } : { am: null, en: clean };
}

function firstMatch(input, regex) {
  const m = regex.exec(input);
  return m ? (m[1] ?? m[0]) : null;
}

const MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Normalize the Odoo `MM/DD/YYYY hh:mm:ss AM/PM` timestamps used on generic
 * event pages into a human-readable Gregorian date and a local kickoff time.
 */
function normalizeUsDateTime(raw) {
  const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}):\d{2}\s*([AP]M))?/i.exec(raw || "");
  if (!m) return { date: null, kickoff: null };
  const month = Number(m[1]);
  const day = Number(m[2]);
  const year = m[3];
  const date = MONTH_ABBR[month - 1] ? `${day} ${MONTH_ABBR[month - 1]} ${year}` : null;
  let kickoff = null;
  if (m[4]) {
    let hour = Number(m[4]) % 12;
    if (/pm/i.test(m[6])) hour += 12;
    kickoff = `${String(hour).padStart(2, "0")}:${m[5]} EAT`;
  }
  return { date, kickoff };
}

/** Slice the primary content region, excluding the shared header/footer. */
function contentRegion(html) {
  const anchors = [html.search(/<div id="wrap"/), html.search(/<main id="wrap"/)];
  const start = anchors.filter((i) => i >= 0).sort((a, b) => a - b)[0];
  const begin = start >= 0 ? start : 0;
  // Prefer the Odoo shared-blocks marker. Some pages embed a *component-level*
  // `<footer>` (e.g. `.sg-nextmatch__actions`) inside the content, so a naive
  // first-`<footer>` anchor would truncate the region; fall back to the page
  // footer class (or the final `<footer>`) only when the marker is absent.
  let endCandidates = [html.indexOf('<div id="o_shared_blocks"')].filter((i) => i > begin);
  if (!endCandidates.length) {
    endCandidates = [
      html.indexOf('<footer class="sg-home-footer"'),
      html.lastIndexOf("<footer"),
    ].filter((i) => i > begin);
  }
  const end = endCandidates.length ? Math.min(...endCandidates) : html.length;
  return html.slice(begin, end);
}

function openTagRegex(tag, classToken) {
  return new RegExp(`<${tag}\\b[^>]*class="[^"]*${classToken}[^"]*"[^>]*>`, "i");
}

/** Extract the inner HTML of the first element matching tag+class, balance-aware. */
function extractElement(html, tag, classToken) {
  const openRe = openTagRegex(tag, classToken);
  const m = openRe.exec(html);
  if (!m) return null;
  const innerStart = m.index + m[0].length;
  return extractBalanced(html, innerStart, tag);
}

function extractBalanced(html, innerStart, tag) {
  const openRe = new RegExp(`<${tag}\\b`, "gi");
  const closeRe = new RegExp(`</${tag}\\s*>`, "gi");
  let depth = 1;
  let pos = innerStart;
  while (depth > 0) {
    openRe.lastIndex = pos;
    closeRe.lastIndex = pos;
    const o = openRe.exec(html);
    const c = closeRe.exec(html);
    if (!c) return html.slice(innerStart);
    if (o && o.index < c.index) {
      depth++;
      pos = o.index + o[0].length;
    } else {
      depth--;
      if (depth === 0) return html.slice(innerStart, c.index);
      pos = c.index + c[0].length;
    }
  }
  return html.slice(innerStart);
}

/** Collect each element matching tag+class across the page. */
function extractAll(html, tag, classToken) {
  const results = [];
  const openRe = new RegExp(`<${tag}\\b[^>]*class="[^"]*${classToken}[^"]*"[^>]*>`, "gi");
  let m;
  while ((m = openRe.exec(html))) {
    const inner = extractBalanced(html, m.index + m[0].length, tag);
    results.push({ inner, full: m[0] });
  }
  return results;
}

/* -------------------------------------------------------------------------- */
/* Page-level parsing                                                          */
/* -------------------------------------------------------------------------- */

function canonicalUrl(html) {
  return (
    firstMatch(html, /<link\s+rel="canonical"\s+href="([^"]+)"/i) ||
    firstMatch(html, /<meta\s+property="og:url"\s+content="([^"]+)"/i)
  );
}

/**
 * Resolve a canonical href to an absolute URL. Some captures carry relative
 * canonicals (e.g. `11.html` inside `/club/events/`), so relative values are
 * resolved against the archived file's own directory, then the `.html`
 * suffix is stripped to recover the clean public URL.
 */
function resolveCanonical(html, file) {
  const raw = canonicalUrl(html);
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw.replace(/\.html$/, "");
  const rel = relative(REFERENCE_ROOT, file).split(sep).join("/");
  const dir = dirname(rel);
  const base = `${ORIGIN}/${dir === "." ? "" : dir + "/"}`;
  return new URL(raw, base).href.replace(/\.html$/, "");
}

function pageLanguage(html) {
  return firstMatch(html, /<html[^>]*\blang="([^"]+)"/i);
}

function pageTitle(html) {
  return stripTags(firstMatch(html, /<title>([\s\S]*?)<\/title>/i) ?? "");
}

function toPath(canonical) {
  try {
    return new URL(canonical, ORIGIN).pathname;
  } catch {
    return canonical;
  }
}

function classify(canonical) {
  if (!canonical) return { type: "other" };
  let path = toPath(canonical);
  path = path.replace(/\/+$/, "") || "/";
  let m;
  if (path === "/") return { type: "home" };
  if (path === "/club") return { type: "club" };
  if (path === "/club/news") return { type: "news-list" };
  if ((m = /^\/club\/news\/(\d+)$/.exec(path))) return { type: "news", id: m[1] };
  if ((m = /^\/club\/players\/([a-z0-9-]+)-(\d+)$/i.exec(path)))
    return { type: "player", id: m[2], slug: m[1] };
  if ((m = /^\/club\/staff\/([a-z0-9-]+)-(\d+)$/i.exec(path)))
    return { type: "staff", id: m[2], slug: m[1] };
  if ((m = /^\/club\/teams\/([a-z0-9-]+)$/i.exec(path))) return { type: "team", slug: m[1] };
  if (path === "/club/teams") return { type: "team", slug: "men" };
  if (path === "/club/events") return { type: "events-list" };
  if (path === "/club/events/fixtures") return { type: "fixtures" };
  if (path === "/club/events/results") return { type: "results" };
  if (path === "/club/events/standings") return { type: "standings" };
  if ((m = /^\/club\/events\/(\d+)$/.exec(path))) return { type: "event", id: m[1] };
  return { type: "other" };
}

/* -------------------------------------------------------------------------- */
/* Build the canonical page set                                                */
/* -------------------------------------------------------------------------- */

const byCanonical = new Map();
let imageOccurrences = 0;
let videoOccurrences = 0;
let ethiopicFiles = 0;

for (const file of HTML_FILES) {
  let html;
  try {
    html = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  imageOccurrences += (html.match(/<img\b/gi) || []).length;
  videoOccurrences += (html.match(/<video\b/gi) || []).length;
  if (ETHIOPIC.test(html)) ethiopicFiles++;

  const canonical = resolveCanonical(html, file);
  if (!canonical) continue;
  const archivePath = relative(PROJECT_ROOT, file).split(sep).join("/");
  const entry = {
    file,
    archivePath,
    canonical,
    html,
    language: pageLanguage(html),
    title: pageTitle(html),
  };
  const existing = byCanonical.get(canonical);
  if (!existing || scoreRepresentative(entry) > scoreRepresentative(existing)) {
    byCanonical.set(canonical, entry);
  }
}

function scoreRepresentative(entry) {
  const pathname = toPath(entry.canonical);
  let score = 0;
  // Prefer the file whose path matches the canonical path exactly.
  if (entry.archivePath.endsWith(`${pathname.replace(/\/+$/, "")}.html`)) score += 100;
  // Prefer plain filenames without query-string variants.
  if (!basename(entry.file).includes("?")) score += 10;
  // Prefer shorter paths.
  score -= entry.archivePath.length / 1000;
  return score;
}

const pages = [...byCanonical.values()].map((p) => ({ ...p, kind: classify(p.canonical) }));

/* -------------------------------------------------------------------------- */
/* Media library                                                               */
/* -------------------------------------------------------------------------- */

function mediaKind(url) {
  const lower = url.toLowerCase();
  if (lower.includes("/country_flags/")) return "flag";
  if (lower.includes("placeholder")) return "placeholder";
  if (/logo|logo\.png|\/website\/1\/logo/.test(lower)) return "logo";
  if (lower.endsWith(".svg")) return "image";
  if (/\.(jpe?g|png|webp|gif|avif)$/.test(lower) || lower.includes("/web/image/")) return "image";
  if (/\.(mp4|webm|mov|m4v)$/.test(lower)) return "video";
  if (/\.(pdf|docx?|xlsx?|pptx?)$/.test(lower)) return "document";
  return "image";
}

function recordRef(url) {
  const m = /\/web\/image\/([a-z_.]+)\/(\d+)\/([a-z0-9_]+)/i.exec(url);
  return m ? `${m[1]}/${m[2]}/${m[3]}` : null;
}

const mediaByUrl = new Map();

function assetFromUrl(url, alt = "") {
  if (!url) return null;
  const absolute = url.startsWith("http") ? url : `${ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
  const key = absolute.split("?")[0];
  if (!mediaByUrl.has(key)) {
    mediaByUrl.set(key, {
      id: key.replace(/^https?:\/\/[^/]+/, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || key,
      kind: mediaKind(key),
      alt: localized(alt),
      sourceUrl: absolute,
      archivePath: archivePathFor(key),
      recordRef: recordRef(key),
    });
  } else if (alt) {
    const existing = mediaByUrl.get(key);
    if (existing.alt.am == null && existing.alt.en == null) existing.alt = localized(alt);
  }
  return mediaByUrl.get(key);
}

/* -------------------------------------------------------------------------- */
/* Extractors                                                                  */
/* -------------------------------------------------------------------------- */

function sourceRef(page) {
  return {
    canonicalUrl: page.canonical,
    archivePath: page.archivePath,
    documentLanguage: page.language,
  };
}

function parseFacts(region, marker) {
  const dl = extractElement(region, "dl", marker);
  if (!dl) return [];
  const out = [];
  // Each fact is a self-contained `<div class="sg-player-fact">` with a single
  // `<dt>`/`<dd>` pair and no nested divs, so match up to its own closing tag.
  const re = /<div class="sg-player-fact">([\s\S]*?)<\/div>/gi;
  let m;
  while ((m = re.exec(dl))) {
    const dt = firstMatch(m[1], /<dt>([\s\S]*?)<\/dt>/i);
    const dd = firstMatch(m[1], /<dd[^>]*>([\s\S]*?)<\/dd>/i);
    if (dt) out.push({ dt: stripTags(dt), dd: stripTags(dd ?? "") });
  }
  return out;
}

function parsePersonHero(region) {
  const name = stripTags(firstMatch(region, /<h1 class="sg-player-hero__name">([\s\S]*?)<\/h1>/i) ?? "");
  const numberRaw = stripTags(
    firstMatch(region, /<span class="sg-player-hero__number">([\s\S]*?)<\/span>/i) ?? "",
  );
  const position = stripTags(
    firstMatch(region, /<span class="sg-player-hero__position">([\s\S]*?)<\/span>/i) ?? "",
  );
  const backHref = firstMatch(region, /<a class="sg-player-hero__back" href="([^"]+)"/i);
  const backText = stripTags(
    firstMatch(region, /<a class="sg-player-hero__back"[^>]*>([\s\S]*?)<\/a>/i) ?? "",
  );
  const countryBlock = extractElement(region, "span", "sg-player-hero__country") ?? "";
  const flagSrc = firstMatch(countryBlock, /<img[^>]*src="([^"]+)"/i);
  const nationality = stripTags(countryBlock.replace(/<img[^>]*>/gi, ""));
  const photoSrc = firstMatch(region, /<img[^>]*class="sg-player-hero__media"?[^>]*src="([^"]+)"/i)
    || firstMatch(
      extractElement(region, "div", "sg-player-hero__media") ?? "",
      /<img[^>]*src="([^"]+)"/i,
    );
  // Biographies appear either as `<p class="sg-player-bio">` (usually with the
  // `--empty` modifier) or as `<div class="sg-player-bio">` when a real
  // biography is present, so both tags must be considered.
  const bioTag = ["p", "div"].find((tag) => openTagRegex(tag, "sg-player-bio").test(region)) ?? null;
  const bioOpenTag = bioTag ? openTagRegex(bioTag, "sg-player-bio").exec(region)?.[0] ?? "" : "";
  const bio = bioTag ? stripTags(extractElement(region, bioTag, "sg-player-bio") ?? "") : "";
  const bioIsPlaceholder =
    /--empty/.test(bioOpenTag) ||
    bio === PLACEHOLDER_BIO.player ||
    bio === PLACEHOLDER_BIO.staff;
  const teamSlug = backHref ? firstMatch(backHref, /\/club\/teams\/([a-z0-9-]+)/i) : null;
  return {
    name,
    numberRaw,
    position,
    nationality,
    flagSrc,
    photoSrc,
    bio,
    bioIsPlaceholder,
    teamSlug,
    teamName: backText,
  };
}

function extractPlayer(page) {
  const region = contentRegion(page.html);
  const hero = parsePersonHero(region);
  const facts = parseFacts(region, "sg-player-facts");
  const factValue = (label) => facts.find((f) => f.dt.toLowerCase() === label.toLowerCase())?.dd ?? null;
  const shirt = factValue("Shirt Number");
  const dob = factValue("Date of Birth");
  const age = factValue("Age");
  const foot = factValue("Preferred Foot");
  const position = factValue("Position") || hero.position || null;
  const alt = firstMatch(region, /<img[^>]*src="[^"]*football\.club\.player[^>]*alt="([^"]*)"/i) ?? hero.name;
  const photo = assetFromUrl(hero.photoSrc, alt);
  const flag = hero.flagSrc ? assetFromUrl(hero.flagSrc, hero.nationality) : null;
  return {
    id: page.kind.id,
    slug: page.kind.slug,
    name: localized(hero.name),
    shirtNumber: shirt !== null ? Number(shirt) : null,
    position,
    teamSlug: hero.teamSlug,
    teamName: localized(hero.teamName),
    nationality: hero.nationality || null,
    flag,
    dateOfBirth: dob,
    age: age !== null ? Number(age) : null,
    preferredFoot: foot,
    biography: localized(hero.bio),
    biographyIsPlaceholder: hero.bioIsPlaceholder || !hero.bio,
    photo,
    source: sourceRef(page),
    verification: "source-captured",
  };
}

const MANAGEMENT_ROLE_HINTS = ["president", "chairman", "board", "director", "secretary", "manager"];

function categorizeStaff(role) {
  const r = (role || "").toLowerCase();
  if (MANAGEMENT_ROLE_HINTS.some((h) => r.includes(h))) return "management";
  if (r.includes("coach") || r.includes("analyst") || r.includes("leader") || r.includes("physio") || r.includes("doctor") || r.includes("scout"))
    return "coaching";
  if (!r) return "unknown";
  return "support";
}

function extractStaff(page) {
  const region = contentRegion(page.html);
  const hero = parsePersonHero(region);
  const facts = parseFacts(region, "sg-player-facts");
  const factValue = (label) => facts.find((f) => f.dt.toLowerCase() === label.toLowerCase())?.dd ?? null;
  const role = factValue("Role") || hero.position || null;
  const teamName = factValue("Team") || hero.teamName;
  const nationality = factValue("Nationality") || hero.nationality || null;
  const alt = firstMatch(region, /<img[^>]*src="[^"]*team\.staff[^>]*alt="([^"]*)"/i) ?? hero.name;
  const photo = assetFromUrl(hero.photoSrc, alt);
  const flag = hero.flagSrc ? assetFromUrl(hero.flagSrc, nationality) : null;
  const category = categorizeStaff(role);
  return {
    id: page.kind.id,
    slug: page.kind.slug,
    name: localized(hero.name),
    role,
    category: category === "management" ? "coaching" : category,
    teamSlug: hero.teamSlug,
    teamName: localized(teamName),
    nationality,
    flag,
    biography: localized(hero.bio),
    biographyIsPlaceholder: hero.bioIsPlaceholder || !hero.bio,
    photo,
    source: sourceRef(page),
    verification: "source-captured",
  };
}

function extractTeam(page) {
  const region = contentRegion(page.html);
  const heading = stripTags(firstMatch(region, /<h1 class="sg-squad__heading">([\s\S]*?)<\/h1>/i) ?? "");
  const isEmpty = /sg-squad-empty/.test(region);
  const squadPlayerIds = [];
  const squadStaffIds = [];
  const cardRe = /<a class="sg-player-card" href="([^"]+)"/gi;
  let m;
  while ((m = cardRe.exec(region))) {
    const href = m[1];
    const id = firstMatch(href, /-(\d+)(?:[?#]|$)/);
    if (!id) continue;
    if (/\/club\/staff\//.test(href)) squadStaffIds.push(id);
    else if (/\/club\/players\//.test(href)) squadPlayerIds.push(id);
  }
  const slug = page.kind.slug;
  const gender = /women/.test(slug) ? "women" : /men|youth/.test(slug) ? "men" : "unknown";
  const ageGroup = (slug.match(/u(\d+)/i)?.[1] && `U${slug.match(/u(\d+)/i)[1]}`) || null;
  return {
    id: slug,
    slug,
    name: localized(heading),
    heading: localized(heading),
    gender,
    ageGroup,
    squadPlayerIds: [...new Set(squadPlayerIds)],
    squadStaffIds: [...new Set(squadStaffIds)],
    isEmpty,
    source: sourceRef(page),
    verification: "source-captured",
  };
}

function extractNews(page) {
  const region = contentRegion(page.html);
  const status = stripTags(firstMatch(region, /<span class="fc-status">([\s\S]*?)<\/span>/i) ?? "");
  const title = stripTags(firstMatch(region, /<h1>([\s\S]*?)<\/h1>/i) ?? "");
  const metaBlock = extractElement(region, "div", "fc-detail-meta") ?? "";
  const dateRaw = stripTags(firstMatch(metaBlock, /<span>([\s\S]*?)<\/span>/i) ?? "");
  const bodyHtml = extractElement(region, "div", "fc-rich-text");
  const body = bodyHtml ? bodyHtml.trim() : "";
  const heroAlt = firstMatch(region, /<img[^>]*alt="([^"]*)"/i) ?? title;
  const coverUrl = firstMatch(region, /<img[^>]*src="(\/web\/image\/football\.club\.news\/[^"]+)"/i);
  return {
    id: page.kind.id,
    slug: page.kind.id,
    title: localized(title),
    body: localized(body),
    bodyFormat: "html",
    hasRichText: body.length > 0,
    squad: status || null,
    category: null,
    publishedAt: toIsoDate(dateRaw),
    publishedAtRaw: dateRaw || null,
    coverImage: coverUrl ? assetFromUrl(coverUrl, heroAlt) : null,
    sourceLocale: detectLocale(title + " " + stripTags(body)),
    source: sourceRef(page),
    verification: "source-captured",
  };
}

function toIsoDate(raw) {
  if (!raw) return null;
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(raw.trim());
  if (!m) return null;
  const [, mm, dd, yyyy] = m;
  return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
}

function parseEventsList(page) {
  const region = contentRegion(page.html);
  const map = new Map();
  const cards = extractAll(region, "article", "sg-event-card");
  for (const card of cards) {
    const href = firstMatch(card.inner, /href="\/club\/events\/(\d+)/i);
    if (!href) continue;
    const badge = stripTags(firstMatch(card.inner, /<span class="sg-event-card__badge">([\s\S]*?)<\/span>/i) ?? "");
    const title = stripTags(firstMatch(card.inner, /<h2><a[^>]*>([\s\S]*?)<\/a>/i) ?? "");
    const metaBlock = extractElement(card.inner, "div", "sg-event-card__meta") ?? "";
    const spans = [...metaBlock.matchAll(/<span>([\s\S]*?)<\/span>/gi)].map((s) => stripTags(s[1]));
    const venueText = spans.find((s) => ETHIOPIC.test(s) && !/\d{2}\/\d{2}\/\d{4}/.test(s)) ?? null;
    map.set(href, { typeLabel: badge || null, title, date: spans[0] ?? null, venue: venueText });
  }
  return map;
}

function parseFixturesGaps(page) {
  const region = contentRegion(page.html);
  const map = new Map();
  // Split by day so the EC date can be attached.
  const days = extractAll(region, "section", "sg-fx-day");
  for (const day of days) {
    const dayTitleRaw = stripTags(firstMatch(day.inner, /<h2 class="sg-fx-day__title">([\s\S]*?)<\/h2>/i) ?? "");
    const ec = firstMatch(dayTitleRaw, /(\d{1,2}\s+[A-Za-z]+\s+\d{4}\s+E\.C\.)/);
    const greg = dayTitleRaw.replace(ec ?? "", "").trim();
    const articles = [...day.inner.matchAll(/<article class="sg-fx">([\s\S]*?)<\/article>/gi)];
    for (const a of articles) {
      const inner = a[1];
      const href = firstMatch(inner, /\/club\/events\/(\d+)/i);
      if (!href) continue;
      const time = firstMatch(inner, /<time[^>]*datetime="([^"]+)"/i);
      const home = stripTags(firstMatch(inner, /sg-fx__side--home">[\s\S]*?sg-fx__club">([\s\S]*?)<\/span>/i) ?? "");
      const away = stripTags(firstMatch(inner, /sg-fx__side--away">[\s\S]*?sg-fx__club">([\s\S]*?)<\/span>/i) ?? "");
      const meta = extractElement(inner, "div", "sg-fx__meta") ?? "";
      const metaSpans = [...meta.matchAll(/<span>([\s\S]*?)<\/span>/gi)].map((s) => stripTags(s[1]));
      const competition = metaSpans[0]?.split("·")[0]?.trim() ?? null;
      const week = firstMatch(metaSpans[0] ?? "", /(Match\s+Weeks?\s+\d+)/i);
      const venue = metaSpans.find((s, i) => i > 0 && ETHIOPIC.test(s)) ?? null;
      map.set(href, {
        kickoffAt: time,
        home,
        away,
        competition,
        matchWeek: week,
        dateGregorian: greg,
        dateEthiopian: ec,
        venue,
        status: "scheduled",
      });
    }
  }
  return map;
}

function parseResults(page) {
  const region = contentRegion(page.html);
  const map = new Map();
  const days = extractAll(region, "section", "sg-fx-day");
  for (const day of days) {
    const dayTitleRaw = stripTags(firstMatch(day.inner, /<h2 class="sg-fx-day__title">([\s\S]*?)<\/h2>/i) ?? "");
    const ec = firstMatch(dayTitleRaw, /(\d{1,2}\s+[A-Za-z]+\s+\d{4}\s+E\.C\.)/);
    const greg = dayTitleRaw.replace(ec ?? "", "").trim();
    const articles = [...day.inner.matchAll(/<article class="sg-fx">([\s\S]*?)<\/article>/gi)];
    for (const a of articles) {
      const inner = a[1];
      const href = firstMatch(inner, /\/club\/events\/(\d+)/i);
      if (!href) continue;
      const home = stripTags(firstMatch(inner, /sg-fx__side--home">[\s\S]*?sg-fx__club">([\s\S]*?)<\/span>/i) ?? "");
      const away = stripTags(firstMatch(inner, /sg-fx__side--away">[\s\S]*?sg-fx__club">([\s\S]*?)<\/span>/i) ?? "");
      const scoreLabel = firstMatch(inner, /sg-fx__score"\s*aria-label="([^"]+)"/i);
      let homeScore = null;
      let awayScore = null;
      if (scoreLabel) {
        const sc = firstMatch(scoreLabel, /(\d+)\D+(\d+)/);
        const scoreSpans = [...(extractElement(inner, "div", "sg-fx__score") ?? "").matchAll(/<span[^>]*>(\d+)<\/span>/gi)].map((s) => Number(s[1]));
        if (scoreSpans.length >= 2) {
          homeScore = scoreSpans[0];
          awayScore = scoreSpans[1];
        } else if (sc) {
          homeScore = Number(sc);
        }
      }
      const meta = extractElement(inner, "div", "sg-fx__meta") ?? "";
      const metaSpans = [...meta.matchAll(/<span>([\s\S]*?)<\/span>/gi)].map((s) => stripTags(s[1]));
      const competition = metaSpans[0]?.split("·")[0]?.trim() ?? null;
      const week = firstMatch(metaSpans[0] ?? "", /(Match\s+Weeks?\s+\d+)/i);
      const venue = metaSpans.find((s, i) => i > 0 && ETHIOPIC.test(s)) ?? null;
      map.set(href, {
        home,
        away,
        homeScore,
        awayScore,
        competition,
        matchWeek: week,
        dateGregorian: greg,
        dateEthiopian: ec,
        venue,
        status: "completed",
      });
    }
  }
  return map;
}

function parseMatchDetail(page) {
  const region = contentRegion(page.html);
  const competition = stripTags(firstMatch(region, /<p class="sg-fx-detail__competition">([\s\S]*?)<\/p>/i) ?? "");
  const title = stripTags(firstMatch(region, /<h1 id="sg-matchpage-title"[^>]*>([\s\S]*?)<\/h1>/i) ?? "");
  const sides = [...region.matchAll(/<div class="sg-fx-detail__side">([\s\S]*?)<\/div>/gi)].map((s) => stripTags(s[1]));
  const scoreBlock = extractElement(region, "div", "sg-fx-detail__score") ?? "";
  const scoreLabel = firstMatch(region, /sg-fx-detail__score"\s*aria-label="([^"]+)"/i);
  let homeScore = null;
  let awayScore = null;
  if (scoreLabel) {
    const sc = /(\w.*?)\s(\d+),\s(.+?)\s(\d+)$/.exec(scoreLabel);
    if (sc) {
      homeScore = Number(sc[2]);
      awayScore = Number(sc[4]);
    }
  }
  const statusText = stripTags(firstMatch(scoreBlock, /<small>([\s\S]*?)<\/small>/i) ?? "");
  const factsBlock = extractElement(region, "dl", "sg-fx-detail__facts") ?? "";
  const dateRaw = stripTags(firstMatch(factsBlock, /<dt>Date<\/dt>\s*<dd>([\s\S]*?)<\/dd>/i) ?? "");
  const ec = firstMatch(dateRaw, /(\d{1,2}\s+[A-Za-z]+\s+\d{4}\s+E\.C\.)/);
  const greg = dateRaw.replace(ec ?? "", "").trim();
  const kickoff = stripTags(firstMatch(factsBlock, /<dt>Kickoff<\/dt>\s*<dd>([\s\S]*?)<\/dd>/i) ?? "");
  const venue = stripTags(firstMatch(factsBlock, /<dt>Venue<\/dt>\s*<dd>([\s\S]*?)<\/dd>/i) ?? "");
  const coverUrl = firstMatch(region, /<img[^>]*src="([^"]*football\.club\.event\/[^"]+)"/i);
  const coverAlt = firstMatch(region, /<img[^>]*football\.club\.event[^>]*alt="([^"]*)"/i) ?? title;
  const status = /full time/i.test(statusText) ? "completed" : /postponed/i.test(statusText) ? "postponed" : /cancel/i.test(statusText) ? "cancelled" : /live/i.test(statusText) ? "live" : "completed";
  return {
    competition: competition || null,
    title,
    homeTeam: sides[0] || null,
    awayTeam: sides[1] || null,
    homeScore,
    awayScore,
    statusText,
    status,
    dateGregorian: greg || null,
    dateEthiopian: ec || null,
    kickoffLocal: kickoff || null,
    venue: localized(venue),
    coverImage: coverUrl ? assetFromUrl(coverUrl, coverAlt) : null,
  };
}

function parseGenericEventDetail(page, listMeta) {
  const region = contentRegion(page.html);
  const status = stripTags(firstMatch(region, /<span class="fc-status">([\s\S]*?)<\/span>/i) ?? "");
  const title = stripTags(firstMatch(region, /<h1>([\s\S]*?)<\/h1>/i) ?? "");
  const metaBlock = extractElement(region, "div", "fc-detail-meta") ?? "";
  const spans = [...metaBlock.matchAll(/<span>([\s\S]*?)<\/span>/gi)].map((s) => stripTags(s[1]));
  const dateRaw = spans.find((s) => /\d{1,2}\/\d{1,2}\/\d{4}/.test(s)) ?? null;
  const venue = spans.find((s) => ETHIOPIC.test(s)) ?? null;
  const coverUrl = firstMatch(region, /<img[^>]*src="([^"]*football\.club\.event\/[^"]+)"/i);
  const coverAlt = firstMatch(region, /<img[^>]*football\.club\.event[^>]*alt="([^"]*)"/i) ?? title;
  const parsed = normalizeUsDateTime(dateRaw);
  return {
    competition: null,
    title,
    homeTeam: null,
    awayTeam: null,
    homeScore: null,
    awayScore: null,
    statusText: null,
    status: "unknown",
    dateGregorian: parsed.date,
    dateEthiopian: null,
    kickoffLocal: parsed.kickoff,
    venue: localized(venue ?? listMeta?.venue ?? ""),
    coverImage: coverUrl ? assetFromUrl(coverUrl, coverAlt) : null,
    typeLabel: status || listMeta?.typeLabel || null,
    listDate: dateRaw || listMeta?.date || null,
    listTitle: title || listMeta?.title || null,
  };
}

function eventTypeFromLabel(label) {
  const l = (label || "").toLowerCase();
  if (l.includes("match")) return "match";
  if (l.includes("fan")) return "fan_gathering";
  if (l.includes("training")) return "training";
  if (l.includes("charit")) return "charity";
  if (l.includes("meet")) return "meet_and_greet";
  if (l.includes("announce")) return "announcement";
  if (l === "other") return "other";
  return "match";
}

function extractStandings(page) {
  const region = contentRegion(page.html);
  const competition = stripTags(firstMatch(region, /<h2 class="sg-table-head__title">([\s\S]*?)<\/h2>/i) ?? "");
  const updatedRaw = stripTags(firstMatch(region, /sg-table-head__updated">([\s\S]*?)<\/p>/i) ?? "");
  const updatedIso = firstMatch(region, /sg-table-head__updated">[\s\S]*?<time[^>]*datetime="([^"]+)"/i);
  const ec = firstMatch(updatedRaw, /(\d{1,2}\s+[A-Za-z]+\s+\d{4}\s+E\.C\.)/);
  const rows = [];
  const body = extractElement(region, "tbody", "sg-table__x") ?? extractElement(region, "tbody", "sg-table__pos") ?? (extractElement(region, "table", "sg-table") ?? "");
  const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let m;
  while ((m = trRe.exec(body))) {
    const tr = m[1];
    const pos = Number(stripTags(firstMatch(tr, /sg-table__pos">([\s\S]*?)<\/td>/i) ?? ""));
    if (!pos) continue;
    const club = stripTags(firstMatch(tr, /sg-table__name">([\s\S]*?)<\/span>/i) ?? "");
    // Exclude the position, goal-difference and points cells (parsed separately)
    // so that the remaining numeric columns line up as P/W/D/L/GF/GA.
    const nums = [...tr.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi)]
      .filter((c) => !/sg-table__(pos|pts|gd)/.test(c[1]))
      .map((c) => stripTags(c[2]))
      .filter((v) => /^[+-]?\d+$/.test(v))
      .map(Number);
    const gd = stripTags(firstMatch(tr, /sg-table__gd[^>]*>([\s\S]*?)<\/td>/i) ?? "");
    const pts = stripTags(firstMatch(tr, /sg-table__pts-inner">([\s\S]*?)<\/span>/i) ?? "");
    // nums = [played, won, drawn, lost, gf, ga, (gd maybe)]
    rows.push({
      position: pos,
      club,
      clubSlug: club.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || null,
      played: nums[0] ?? null,
      won: nums[1] ?? null,
      drawn: nums[2] ?? null,
      lost: nums[3] ?? null,
      goalsFor: nums[4] ?? null,
      goalsAgainst: nums[5] ?? null,
      goalDifference: gd ? Number(gd.replace("+", "")) : (nums[6] ?? null),
      points: pts ? Number(pts) : null,
      isOwnClub: /st\.?\s*george/i.test(club),
    });
  }
  return {
    id: "cbe-ethiopian-premier-league-2019",
    competition,
    season: firstMatch(competition, /(\d{4})/) ?? null,
    updatedAt: updatedIso ?? null,
    updatedAtEthiopian: ec ?? null,
    rows,
    snapshot: true,
    source: sourceRef(page),
    verification: "source-captured",
  };
}

function extractClub(page) {
  const region = contentRegion(page.html);
  const kicker = stripTags(firstMatch(region, /<p class="sg-kicker">([\s\S]*?)<\/p>/i) ?? "");
  const lead = stripTags(firstMatch(region, /<p class="sg-heritage__lead">([\s\S]*?)<\/p>/i) ?? "");
  const factsBlock = extractElement(region, "dl", "sg-heritage__facts") ?? "";
  const facts = [];
  const factRe = /<div>\s*<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>\s*<\/div>/gi;
  let m;
  while ((m = factRe.exec(factsBlock))) facts.push({ label: localized(stripTags(m[1])), value: localized(stripTags(m[2])) });
  const getFact = (label) => facts.find((f) => (f.label.en || f.label.am || "").toLowerCase() === label.toLowerCase())?.value ?? { am: null, en: null };
  const founded = getFact("Founded");
  return {
    id: "club",
    name: { am: null, en: "St. George Sports Club" },
    motto: { am: null, en: "One Club. One Family." },
    about: localized(lead),
    founded: founded.en ?? founded.am ?? (kicker.match(/\d{4}/)?.[0] ?? null),
    homeStadium: getFact("Home").en ?? getFact("Home").am ?? null,
    supporters: getFact("Supporters").en ?? getFact("Supporters").am ?? null,
    facts,
    source: sourceRef(page),
    verification: "source-captured",
  };
}

/* -------------------------------------------------------------------------- */
/* Assemble collections                                                        */
/* -------------------------------------------------------------------------- */

const players = [];
const staff = [];
const teams = [];
const news = [];
const matches = [];
const eventsListMeta = new Map();

// Order-independent: collect list/detail pages first, then merge.

const eventsListPage = pages.find((p) => p.kind.type === "events-list");
if (eventsListPage) {
  for (const [id, meta] of parseEventsList(eventsListPage)) eventsListMeta.set(id, meta);
}

const fixturesPage = pages.find((p) => p.kind.type === "fixtures");
const fixturesGaps = fixturesPage ? parseFixturesGaps(fixturesPage) : new Map();
const resultsPage = pages.find((p) => p.kind.type === "results");
const resultsGaps = resultsPage ? parseResults(resultsPage) : new Map();

for (const page of pages) {
  switch (page.kind.type) {
    case "player":
      players.push(extractPlayer(page));
      break;
    case "staff":
      staff.push(extractStaff(page));
      break;
    case "team":
      teams.push(extractTeam(page));
      break;
    case "news":
      news.push(extractNews(page));
      break;
    case "event": {
      const id = page.kind.id;
      const listMeta = eventsListMeta.get(id);
      const isMatch = /sg-matchpage-title|sg-fx-detail__competition/.test(page.html);
      const detail = isMatch ? parseMatchDetail(page) : parseGenericEventDetail(page, listMeta);
      const gap = fixturesGaps.get(id) || resultsGaps.get(id);
      const typeLabel = detail.typeLabel || listMeta?.typeLabel || (isMatch ? "Match" : null);
      matches.push({
        id,
        title: localized(detail.title || listMeta?.title || ""),
        typeLabel,
        eventType: eventTypeFromLabel(typeLabel),
        competition: detail.competition || gap?.competition || null,
        matchWeek: gap?.matchWeek || null,
        status: detail.status !== "unknown" ? detail.status : gap?.status ?? "unknown",
        homeTeam: detail.homeTeam || gap?.home || null,
        awayTeam: detail.awayTeam || gap?.away || null,
        homeScore: detail.homeScore ?? gap?.homeScore ?? null,
        awayScore: detail.awayScore ?? gap?.awayScore ?? null,
        kickoffAt: gap?.kickoffAt || null,
        kickoffLocal: detail.kickoffLocal || (gap?.kickoffAt ? gap.kickoffAt.slice(11, 16) + " EAT" : null),
        dateGregorian: detail.dateGregorian || gap?.dateGregorian || null,
        dateEthiopian: detail.dateEthiopian || gap?.dateEthiopian || null,
        venue: detail.venue?.am || detail.venue?.en ? detail.venue : localized(gap?.venue || listMeta?.venue || ""),
        coverImage: detail.coverImage || null,
        snapshot: true,
        source: sourceRef(page),
        verification: "source-captured",
      });
      break;
    }
    default:
      break;
  }
}

const standingsPage = pages.find((p) => p.kind.type === "standings");
const standings = standingsPage ? extractStandings(standingsPage) : null;

const clubPage = pages.find((p) => p.kind.type === "club");
const club = clubPage ? extractClub(clubPage) : null;

// Deterministic ordering.
players.sort((a, b) => Number(a.id) - Number(b.id));
staff.sort((a, b) => Number(a.id) - Number(b.id));
teams.sort((a, b) => a.slug.localeCompare(b.slug));
news.sort((a, b) => Number(b.id) - Number(a.id));
matches.sort((a, b) => Number(a.id) - Number(b.id));

const mediaAssets = [...mediaByUrl.values()].sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl));

const counts = {
  htmlFiles: HTML_FILES.length,
  canonicalPages: pages.length,
  newsArticles: news.length,
  newsWithRichText: news.filter((n) => n.hasRichText).length,
  players: players.length,
  playersWithPlaceholderBio: players.filter((p) => p.biographyIsPlaceholder).length,
  staff: staff.length,
  staffWithPlaceholderBio: staff.filter((s) => s.biographyIsPlaceholder).length,
  matches: matches.length,
  teams: teams.length,
  standingsRows: standings?.rows.length ?? 0,
  mediaAssets: mediaAssets.length,
  images: imageOccurrences,
  videos: videoOccurrences,
};

const manifest = {
  generatedAt: new Date().toISOString(),
  source: "reference/original-website/www.stgeorgesa.et",
  origin: ORIGIN,
  counts,
  languageDistribution: {
    htmlLangAttribute: pages[0]?.language ?? null,
    filesWithEthiopicCharacters: ethiopicFiles,
    filesWithoutEthiopicCharacters: HTML_FILES.length - ethiopicFiles,
  },
  unresolved: [
    { area: "achievements", detail: "No trophy or honour data present in the archive.", status: "missing" },
    { area: "history", detail: "No dated milestone chronology present in the archive.", status: "missing" },
    { area: "management", detail: "No board/executive leadership data present in the archive.", status: "missing" },
    { area: "translations", detail: "Amharic content has no English counterpart and vice versa.", status: "unverified" },
    { area: "biographies", detail: "Player and staff biographies are generic placeholders.", status: "unverified" },
    { area: "live-data", detail: "Fixtures, results and standings are point-in-time snapshots.", status: "outdated" },
  ],
};

/* -------------------------------------------------------------------------- */
/* Write output                                                                */
/* -------------------------------------------------------------------------- */

mkdirSync(OUTPUT_DIR, { recursive: true });

function write(name, data) {
  writeFileSync(join(OUTPUT_DIR, name), JSON.stringify(data, null, 2) + "\n", "utf8");
}

write("club.json", club ? [club] : []);
write("history.json", []);
write("achievements.json", []);
write("players.json", players);
write("staff.json", staff);
write("management.json", []);
write("teams.json", teams);
write("matches.json", matches);
write("standings.json", standings ? [standings] : []);
write("news.json", news);
write("media.json", mediaAssets);
write("manifest.json", manifest);

/* -------------------------------------------------------------------------- */
/* Console report                                                              */
/* -------------------------------------------------------------------------- */

const label = (n, s) => `${n} ${s}${n === 1 ? "" : "s"}`;
console.log("Saint George FC — content migration");
console.log("-----------------------------------");
console.log(`HTML files scanned        : ${counts.htmlFiles}`);
console.log(`Canonical pages           : ${counts.canonicalPages}`);
console.log(`News articles             : ${label(counts.newsArticles, "article")} (${counts.newsWithRichText} with rich text)`);
console.log(`Players                   : ${label(counts.players, "profile")} (${counts.playersWithPlaceholderBio} placeholder bios)`);
console.log(`Staff                     : ${label(counts.staff, "profile")} (${counts.staffWithPlaceholderBio} placeholder bios)`);
console.log(`Teams                     : ${label(counts.teams, "team")}`);
console.log(`Matches / events          : ${counts.matches}`);
console.log(`Standings rows            : ${counts.standingsRows}`);
console.log(`Unique media assets       : ${counts.mediaAssets}`);
console.log(`Image elements            : ${counts.images}`);
console.log(`Video elements            : ${counts.videos}`);
console.log(`Ethiopic-character files  : ${manifest.languageDistribution.filesWithEthiopicCharacters}`);
console.log(`Output                    : ${relative(PROJECT_ROOT, OUTPUT_DIR)}/`);
