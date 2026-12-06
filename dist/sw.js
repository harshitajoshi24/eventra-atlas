const C = 'eventra-app-v9';
const CORE = [
  './',
  'index.html',
  'styles.css',
  'globe.js',
  'app.js',
  'events.json',
  'manifest.webmanifest',
  '404.html'
];
const HEAVY = ['three.min.js', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll([...CORE, ...HEAVY])));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;

  // Network-first for HTML/CSS/JS/events so updates take effect immediately, with offline fallback
  if (r.mode === 'navigate' || CORE.some(f => u.pathname.endsWith(f.replace('./', '')))) {
    e.respondWith(
      fetch(r).then(n => {
        if (n.ok) {
          const c = n.clone();
          caches.open(C).then(x => x.put(r, c));
        }
        return n;
      }).catch(() => caches.match(r).then(m => m || caches.match('index.html')))
    );
    return;
  }

  // Cache-first for heavy/static assets (three.min.js, mapdata.json, icons)
  e.respondWith(
    caches.match(r).then(m => m || fetch(r).then(n => {
      if (n.ok) {
        const c = n.clone();
        caches.open(C).then(x => x.put(r, c));
      }
      return n;
    }).catch(() => Response.error()))
  );
});
