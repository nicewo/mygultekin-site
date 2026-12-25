/* MYG Tech service worker — offline support for the public site.
   Bump CACHE when shipping changes that must reach installed apps immediately. */
const CACHE = "myg-v41"
const CORE = [
  "/",
  "/404.html",
  "/manifest.webmanifest",
  "/assets/css/style.css?v=13",
  "/assets/js/main.js?v=12",
  "/assets/css/app-detail.css?v=7",
  "/assets/js/app-detail.js?v=4",
  "/assets/js/site-content.js?v=6",
  "/assets/js/stats.js?v=2",
  "/assets/data/site-content.json",
  "/assets/data/apps.json",
  "/assets/images/myg-tech-logo.svg",
  "/assets/images/myg-monogram.svg",
  "/assets/images/favicon.svg",
  "/assets/images/icon-192.png",
  "/assets/images/myg-electrical-icon.webp",
  "/assets/images/myg-electrical-icon.png",
  "/assets/images/myg-hmi-vnc-icon.svg",
  "/assets/images/myg-uart-icon.svg",
  "/assets/images/myg-orkestra-icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Fonts: cache-first (cross-origin, rarely change)
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
    return;
  }

  // Never touch other origins (GitHub API / release downloads go straight to the network),
  // Firebase reserved URLs or the private panel.
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith("/__/") || url.pathname.startsWith("/panel")) return;

  // Videos: never cached by the service worker (large, range requests); browser handles them.
  if (/\.(mp4|webm)$/i.test(url.pathname) || req.headers.has("range")) return;

  // Pages: network first, fall back to cache when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
      }).catch(() => caches.match(req).then(hit => hit || caches.match("/")))
    );
    return;
  }

  // Static assets: serve from cache, refresh in the background.
  event.respondWith(caches.match(req).then(hit => {
    const network = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || network;
  }));
});
