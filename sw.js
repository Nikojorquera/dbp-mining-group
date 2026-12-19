const CACHE = "dbp-mining-group-v3";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/styles.css",
  "./assets/fonts.css",
  "./assets/app.js",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-192.png",
  "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon.png",
  "./assets/favicon-32.png",
  "./assets/favicon.ico",
  "./assets/img/Logo-DBP-mining-group.svg",
  "./assets/img/bg_home_up.webp",
  "./assets/img/dbp_repuestos_de_balde.webp",
  "./assets/img/dbp_smage_conectividad.webp",
  "./assets/img/dbp_mocapack_sustentabilidad.webp",
  "./assets/img/reparacion_componentes_productos.webp",
  "./assets/img/mecanizado_cnc_mineria_dbp_4.webp",
  "./assets/img/sistema_apertura_mineria_dbp.webp",
  "./assets/img/dbp_fabrica_mineria.webp",
  "./assets/fonts/lato-400-latin.woff2",
  "./assets/fonts/lato-400-ext.woff2",
  "./assets/fonts/lato-700-latin.woff2",
  "./assets/fonts/lato-700-ext.woff2",
  "./assets/fonts/lato-900-latin.woff2",
  "./assets/fonts/lato-900-ext.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isDoc = req.mode === "navigate" || req.destination === "document";
  if (isDoc) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
