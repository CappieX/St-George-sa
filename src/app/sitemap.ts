import type { MetadataRoute } from "next";
import { coachingStaff } from "@/data/staff";
import { teams } from "@/data/teams";
import { matches } from "@/data/matches";
import { newsArticles } from "@/data/news";
import { players } from "@/data/players";
import { locales } from "@/i18n/config";
import { localePath, routePaths } from "@/lib/routes";
import { siteUrl } from "@/lib/site";

const publicPaths = Object.values(routePaths).filter(
  (path) => path !== routePaths.search && path !== routePaths.players,
);

function localizedEntry(locale: (typeof locales)[number], path: string) {
  const alternates = Object.fromEntries(
    locales.map((alternateLocale) => [
      alternateLocale,
      new URL(localePath(alternateLocale, path), siteUrl).toString(),
    ]),
  );

  return {
    url: new URL(localePath(locale, path), siteUrl).toString(),
    alternates: { languages: alternates },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...publicPaths,
    ...newsArticles.map((article) => `${routePaths.news}/${article.slug}`),
    ...matches.map((match) => `${routePaths.matches}/${match.id}`),
    ...teams.map((team) => `${routePaths.teams}/${team.slug}`),
    ...players.map((player) => `${routePaths.players}/${player.slug}`),
    ...coachingStaff.map((member) => `${routePaths.coaches}/${member.slug}`),
  ];

  return locales.flatMap((locale) =>
    paths.map((path) => localizedEntry(locale, path)),
  );
}
