// Service worker: simpan shell + pustaka CDN (Tailwind, font, Firebase) supaya game bisa dibuka offline.
// Jaringan dicoba dulu agar update langsung terlihat; cache dipakai saat offline.
const CACHE = 'kaboom-v3';
const SHELL = ['./', './index.html', './logic.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
const EXT = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin && !EXT.includes(u.hostname)) return; // API Firebase tidak disentuh
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
