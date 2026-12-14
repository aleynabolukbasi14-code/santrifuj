// Santrifüj Kontrol — çevrimdışı önbellek. Uygulamayı güncellediğinizde SURUM'u artırın.
const SURUM = "santrifuj-v4";
const DOSYALAR = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png",
                  "icon-maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SURUM).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Önce ağ, olmazsa önbellek: internet varken güncel sürüm, yokken son kaydedilen sürüm açılır.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      const kopya = r.clone();
      caches.open(SURUM).then((c) => c.put(e.request, kopya));
      return r;
    }).catch(() => caches.match(e.request).then((m) => m || caches.match("index.html")))
  );
});
