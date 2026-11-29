// Zollstock: Offline-Betrieb. Erst das Netz fragen (damit neue Fassungen ankommen), ohne Netz aus dem Zwischenspeicher.
const SPEICHER = 'zollstock-v1';
const DATEIEN = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((antwort) => {
      if (antwort.ok && new URL(e.request.url).origin === self.location.origin) {
        const kopie = antwort.clone();
        caches.open(SPEICHER).then((c) => c.put(e.request, kopie));
      }
      return antwort;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./')))
  );
});
