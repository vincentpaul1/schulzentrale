// Schulzentrale Download-Seite: Offline-Cache. Immer zuerst aus dem Netz laden, damit Updates und Termine aktuell sind.
const CACHE = 'sz-site-v4';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'version.json', 'termine.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Die App-Datei selbst nie zwischenspeichern: Download soll immer die neueste Version liefern.
  if (/Schulzentrale-Mitschueler\.html/.test(req.url)) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); const key = req.url.split('?')[0]; caches.open(CACHE).then(c => c.put(key, copy)); }
      return res;
    }).catch(() => caches.match(req.url.split('?')[0]).then(r => r || caches.match('index.html')))
  );
});
