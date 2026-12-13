// Service worker : l'appli s'ouvre même hors ligne. Les appels aux API Google/Microsoft ne passent jamais par le cache.
const CACHE = 'diem-v128';
const ASSETS = ["./", "./index.html", "./manifest.json", "./lampe.svg", "./lampe-192.png", "./lampe-512.png", "./lampe-badge.png", "./css/app.css", "./js/ai.js", "./js/mail.js", "./js/remarks.js", "./js/restore.js", "./js/inbox.js", "./js/auth.js", "./js/core.js", "./js/events.js", "./js/flow.js", "./js/google.js", "./js/import.js", "./js/recat.js", "./js/main.js", "./js/microsoft.js", "./js/render.js", "./js/sync.js", "./js/tree.js", "./js/treeview.js", "./js/quotes.js", "./js/icons.js", "./js/views.js", "./js/habits.js", "./js/gestures.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
// clic sur une notification : ramène Diem au premier plan
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow('./');
  }));
});
