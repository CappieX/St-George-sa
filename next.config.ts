import type { NextConfig } from "next";

const cacheableLocaleRoutes = [
  "",
  "/club",
  "/history",
  "/heritage",
  "/achievements",
  "/standings",
  "/media",
];
const cacheableLocaleRouteTrees = [
  "/news/:path*",
  "/matches/:path*",
  "/teams/:path*",
  "/players/:path*",
  "/coaches/:path*",
];
const pwaCacheHeaders = ["am", "en"].flatMap((locale) =>
  [...cacheableLocaleRoutes, ...cacheableLocaleRouteTrees].map((path) => ({
    source: `/${locale}${path}`,
    headers: [
      { key: "X-PWA-Cacheable", value: "public" },
      {
        key: "Cache-Control",
        value: "public, max-age=0, must-revalidate",
      },
    ],
  })),
);

const nextConfig: NextConfig = {
  async headers() {
    return pwaCacheHeaders;
  },
  images: {
    // Media is currently rendered from the original capture's remote URLs.
    // Re-hosting the archived binaries is a later deployment decision.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.stgeorgesa.et",
        pathname: "/**",
      },
    ],
  },
  experimental: {
    agentFeedback: true,
    // Every localized page resolves `params.locale` before it can render its
    // dictionary, so no route in this app can produce an instant navigation
    // shell. `'warning'` (the default) still implicitly validates each Page
    // segment and reports `Route "/[locale]/…": Next.js encountered URL data`
    // for all of them. `'manual-warning'` validates only segments that opt in
    // with an explicit `export const instant`, which is what this site intends.
    // See node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/instant.md
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
