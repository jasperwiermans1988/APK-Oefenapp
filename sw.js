// Offline-cache voor de APK-oefenapp. Verhoog VERSIE na elke wijziging van de vragen of de pagina.
const VERSIE = "apk-oefenapp-v2";
const BESTANDEN = ["./", "index.html", "manifest.webmanifest", "img/croy.jpg", "img/logo.webp",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSIE).then(c => c.addAll(BESTANDEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSIE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (e.request.mode === "navigate") {
    // Pagina: eerst online (nieuwste versie), anders uit de cache
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(VERSIE).then(c => c.put("index.html", k)); return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  // Overige bestanden en lettertypes: uit de cache, anders ophalen en bewaren
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok || r.type === "opaque") { const k = r.clone(); caches.open(VERSIE).then(c => c.put(e.request, k)); }
    return r;
  })));
});
