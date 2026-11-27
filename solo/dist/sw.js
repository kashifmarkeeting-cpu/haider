/* Service worker: offline app shell. Bump VERSION to invalidate caches on deploy. */
const VERSION = "solo-mwyze7a2";
const SHELL = ["./", "index.html", "404.html", "css/styles.css", "js/main.js", "js/ui.js", "js/fx.js", "js/audio.js", "js/theme.js", "js/prefs.js", "js/settings.js", "js/native.js", "js/content.js",
  "assets/portrait-480.webp", "assets/portrait-800.webp", "assets/portrait-1122.webp", "assets/icons/icon-192.png", "manifest.webmanifest"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") { // network-first for pages
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); return r; }).catch(() => caches.match(req).then((m) => m || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); } return r; })));
});
