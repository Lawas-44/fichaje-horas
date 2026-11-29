// shortcut: cache-first, bump CACHE when shipping new files so clients refresh.
const CACHE = 'fichaje-v3';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'logic.js', 'icon.svg', 'manifest.webmanifest',
  'assets/fonts/hanken-grotesk-latin.woff2', 'assets/fonts/hanken-grotesk-latin-ext.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
