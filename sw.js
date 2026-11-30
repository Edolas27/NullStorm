// NULLSTORM 3D – Service Worker für die Web-Version (GitHub Pages o. ä.): Spiel nach dem ersten Laden offline spielbar.
// Netzwerk zuerst (damit Updates ankommen), sonst aus dem Zwischenspeicher.
// v2 (Etappe 85c): Es gibt nur noch EINE gespeicherte Kopie des Spiels (Schlüssel './'), alte Zwischenspeicher werden gelöscht.
// Vorher konnte nach einem Absturz/Netzfehler eine uralte Kopie (ohne Arena) aus dem Speicher kommen.
const C = 'nullstorm-v2';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const rq = e.request;
  if (rq.method !== 'GET' || new URL(rq.url).origin !== location.origin) return;
  const page = rq.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(rq.url).pathname), key = page ? './' : rq;
  e.respondWith(fetch(rq, page ? { cache: 'no-cache' } : undefined).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(key, cp)).catch(() => {}); } return r; })
    .catch(() => caches.open(C).then(c => c.match(key)).then(r => r || new Response('<meta charset="utf-8"><body style="background:#0b0e12;color:#cfd6df;font:16px sans-serif;padding:24px">NULLSTORM 3D konnte nicht geladen werden (kein Netz?). Bitte Seite neu laden.</body>', { headers: { 'Content-Type': 'text/html' } }))));
});
