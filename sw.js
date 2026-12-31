// Service worker : l'appli s'ouvre même hors ligne. Les appels aux API Google/Microsoft ne passent jamais par le cache.
const CACHE = 'diem-v131';
const ASSETS = ["./", "./index.html", "./manifest.json", "./lampe.svg", "./lampe-192.png", "./lampe-512.png", "./lampe-badge.png", "./css/app.css", "./js/ai.js", "./js/mail.js", "./js/remarks.js", "./js/restore.js", "./js/inbox.js", "./js/auth.js", "./js/core.js", "./js/events.js", "./js/flow.js", "./js/google.js", "./js/import.js", "./js/recat.js", "./js/main.js", "./js/microsoft.js", "./js/render.js", "./js/sync.js", "./js/tree.js", "./js/treeview.js", "./js/quotes.js", "./js/icons.js", "./js/views.js", "./js/habits.js", "./js/gestures.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
const saved = (req, nav, home) => (home ? Promise.resolve() : caches.match(req, { ignoreSearch: true })).then(r => r || (nav ? caches.match('./index.html') : undefined));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const nav = e.request.mode === 'navigate', home = nav && /\/(index\.html)?$/.test(u.pathname);
  // ce qui suit « ? » (texte partagé depuis le téléphone, retour de connexion) reste sur l'appareil : jamais envoyé à l'hébergeur
  // seules les bonnes réponses sont gardées ; la page l'est toujours sous la même adresse (sans ce qui suit « ? »)
  e.respondWith(
    fetch(nav ? (home ? u.origin + u.pathname : e.request.url) : e.request, { cache: 'no-cache' }).then(async r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(home ? './index.html' : nav ? u.pathname : e.request, copy)); return r; }
      return (await saved(e.request, nav, home)) || r;
    }).catch(async () => (await saved(e.request, nav, home)) || Response.error())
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
