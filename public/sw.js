// Service worker for the portfolio (offline support).
// - The page shell and icons are cached when the worker installs.
// - Built files (/assets/…) and fonts are cached the first time they are loaded.
// - Page navigations try the network first and fall back to the saved copy when offline.
// - API calls (for example GitHub) are never cached here, so they always show fresh data or fail normally.
// Change CACHE_VERSION when you edit this file so old caches are removed.
const CACHE_VERSION = "v1";
const CACHE = `portfolio-${CACHE_VERSION}`;
const SCOPE = self.registration.scope; // e.g. https://example.com/

const SHELL = ["./", "manifest.webmanifest", "favicon.png", "portfolio-icon.svg", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (event) => {
  // No skipWaiting() here: a new version waits until the visitor presses "Reload" in the page.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL.map((path) => new URL(path, SCOPE).href))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("portfolio-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!sameOrigin && !isFont) return; // GitHub API etc. go straight to the network

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(new URL("./", SCOPE).href, copy));
          return response;
        })
        .catch(() => caches.match(new URL("./", SCOPE).href).then((cached) => cached || Response.error())),
    );
    return;
  }

  // Everything else: serve the saved copy if there is one, and refresh it in the background.
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(request).then((cached) => {
        const refresh = fetch(request)
          .then((response) => {
            if (response.ok || response.type === "opaque") cache.put(request, response.clone());
            return response;
          })
          .catch(() => cached || Response.error());
        return cached || refresh;
      }),
    ),
  );
});
