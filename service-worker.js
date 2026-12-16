const CACHE_NAME = "moraasa-pwa-v12";
const APP_SHELL = [
  "/",
  "/index.html",
  "/style.css",
  "/visual-refresh.css",
  "/images/moraasa-home-hero.webp",
  "/app.js",
  "/member.js",
  "/admin.js",
  "/task-templates.js",
  "/campaign-payments.js",
  "/video-tasks.js",
  "/vip.js",
  "/supabase-config.js",
  "/manifest.webmanifest",
  "/icons/moraasa-192.svg",
  "/icons/moraasa-512.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("moraasa-pwa-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Aza tehirizina ny fangatahana Supabase na ny angon-drakitra manokana.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("/index.html", copy));
        }
        return response;
      }).catch(() => caches.match("/index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }))
  );
});
