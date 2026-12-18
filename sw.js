/* Network-first service worker with offline fallback. v3 */
const CACHE = "kcs-v3";
const PRECACHE = ["index.html", "buy.html", "why-us.html", "faq.html", "guide.html", "social.html", "announcements.html", "developer.html", "terms.html", "privacy.html", "offline.html", "404.html", "assets/style.css", "assets/app.js", "/assets/chat-widget.js?v=1", "assets/config.js", "assets/logo.svg", "favicon.svg", "manifest.webmanifest", "llms.txt", "product.json", "assets/img/icon-192.png", "assets/img/tin-case-800.webp", "assets/img/key-front-800.webp"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then((hit) =>
      hit || (e.request.mode === "navigate" ? caches.match("offline.html") : Response.error())))
  );
});
