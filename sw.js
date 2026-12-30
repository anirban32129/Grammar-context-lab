/* Grammar Context Lab — Service Worker (App Shell + Offline Cache) */
const CACHE_NAME = "egcl-app-v1";
const CORE_ASSETS = [
  "/Grammar-context-lab/",
  "/Grammar-context-lab/index.html",
  "/Grammar-context-lab/verbs.html",
  "/Grammar-context-lab/prepositions.html",
  "/Grammar-context-lab/conjunctions.html",
  "/Grammar-context-lab/voice-narration.html",
  "/Grammar-context-lab/parts-of-speech.html",
  "/Grammar-context-lab/pronunciation.html",
  "/Grammar-context-lab/assistant.js?v=3",
  "/Grammar-context-lab/dictionary.js",
  "/Grammar-context-lab/video-lang.js",
  "/Grammar-context-lab/manifest.json",
  "/Grammar-context-lab/favicon.svg",
  "/Grammar-context-lab/icon-192.png",
  "/Grammar-context-lab/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("egcl-") && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith("/Grammar-context-lab/")) return;

  // Never intercept ranged media streams (mp4/mp3) so seeking stays fast
  if (req.headers.has("range") || /\.(mp4|mp3|webm|m4a)(\?|$)/i.test(url.pathname)) return;

  // Network-first for HTML navigation so lesson updates always arrive fresh
  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/Grammar-context-lab/index.html")))
    );
    return;
  }

  // Stale-while-revalidate for JS, CSS, JSON, SVG, PNG
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
