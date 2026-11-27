/* Saint George FC public-content service worker. */
const VERSION = "v3";
const PAGE_CACHE = `sgfc-public-pages-${VERSION}`;
const ASSET_CACHE = `sgfc-public-assets-${VERSION}`;
const OFFLINE_CACHE = `sgfc-offline-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const PUBLIC_PATH =
  /^\/(?:am|en)(?:\/(?:news(?:\/[^/]+)?|matches(?:\/[^/]+)?|teams(?:\/[^/]+)?|players(?:\/[^/]+)?|coaches(?:\/[^/]+)?|club|history|heritage|achievements|standings|media))?\/?$/;
const STATIC_ASSET_PATH = /^\/(?:_next\/static\/|icons\/)/;
const MAX_PUBLIC_PAGES = 80;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const offlineCache = await caches.open(OFFLINE_CACHE);
      await precachePublicResource(offlineCache, OFFLINE_URL);
      const assets = await caches.open(ASSET_CACHE);
      await Promise.all(
        [
          "/manifest.webmanifest",
          "/icons/icon-192.png",
          "/icons/icon-512.png",
          "/icons/icon-maskable-512.png",
          "/icons/apple-touch-icon.png",
        ].map((url) => precachePublicResource(assets, url)),
      );
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith("sgfc-public-pages-") ||
              name.startsWith("sgfc-public-assets-") ||
              name.startsWith("sgfc-offline-"),
          )
          .filter(
            (name) =>
              name !== PAGE_CACHE &&
              name !== ASSET_CACHE &&
              name !== OFFLINE_CACHE,
          )
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    void self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request, url));
    return;
  }

  if (STATIC_ASSET_PATH.test(url.pathname)) {
    event.respondWith(cacheFirstPublicAsset(request));
  } else if (url.pathname === "/manifest.webmanifest") {
    event.respondWith(cacheFirstPublicAsset(request));
  }
});

async function handleNavigation(request, url) {
  const isPublicRoute = url.search === "" && PUBLIC_PATH.test(url.pathname);

  if (isPublicRoute) {
    try {
      const networkResponse = await fetchWithTimeout(request, 5000);
      if (isExplicitlyPublic(networkResponse)) {
        try {
          const cache = await caches.open(PAGE_CACHE);
          await cache.put(url.href, networkResponse.clone());
          await limitPublicPageCache(cache);
        } catch (error) {
          console.error("Could not cache public page.", url.href, error);
        }
      }
      return networkResponse;
    } catch {
      const cachedPage = await matchIgnoringVary(PAGE_CACHE, url.href);
      if (cachedPage) return cachedPage;
    }
  } else {
    try {
      return await fetch(request);
    } catch {
      // Private, unknown and query-string routes are never stored.
    }
  }

  const offlinePage = await matchIgnoringVary(OFFLINE_CACHE, OFFLINE_URL);
  if (offlinePage) return offlinePage;
  return new Response("Offline", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function cacheFirstPublicAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cachedAsset = await matchIgnoringVary(ASSET_CACHE, request.url);
  if (cachedAsset) return cachedAsset;

  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    await cache.put(request, response.clone());
  }
  return response;
}

async function precachePublicResource(cache, url) {
  try {
    const response = await fetch(url, { cache: "reload" });
    if (response.ok && response.type === "basic") {
      await cache.put(url, response);
    } else {
      console.error("Could not precache public PWA resource.", url, response.status);
    }
  } catch (error) {
    console.error("Could not precache public PWA resource.", url, error);
  }
}

function isExplicitlyPublic(response) {
  const cacheControl = response.headers.get("Cache-Control") ?? "";
  return (
    response.status === 200 &&
    response.type === "basic" &&
    response.headers.get("Content-Type")?.includes("text/html") === true &&
    response.headers.get("X-PWA-Cacheable") === "public" &&
    !response.headers.has("Set-Cookie") &&
    response.headers.get("Vary") !== "*" &&
    !/\b(?:private|no-store)\b/i.test(cacheControl)
  );
}

async function fetchWithTimeout(request, timeoutMs) {
  let timeout;
  try {
    return await Promise.race([
      fetch(request),
      new Promise((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error("Navigation request timed out.")),
          timeoutMs,
        );
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

async function matchIgnoringVary(cacheName, request) {
  const cache = await caches.open(cacheName);
  return cache.match(request, { ignoreVary: true });
}

async function limitPublicPageCache(cache) {
  const entries = await cache.keys();
  if (entries.length <= MAX_PUBLIC_PAGES) return;
  await Promise.all(
    entries
      .slice(0, entries.length - MAX_PUBLIC_PAGES)
      .map((entry) => cache.delete(entry)),
  );
}
