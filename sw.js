// Service worker : l'appli s'ouvre depuis l'appareil, sans attendre le réseau (et donc aussi hors ligne).
// Une nouvelle version (nouveau numéro de CACHE) est téléchargée EN ENTIER en fond, puis sert à l'ouverture suivante : jamais de mélange de deux versions.
// Les appels aux API Google/Microsoft ne passent jamais par le cache.
const CACHE = 'diem-v134';
const ASSETS = ["./", "./index.html", "./manifest.json", "./lampe.svg", "./lampe-192.png", "./lampe-512.png", "./lampe-badge.png", "./css/app.css", "./css/fonts.css", "./fonts/inter-latin.woff2", "./fonts/inter-tight-latin.woff2", "./js/ai.js", "./js/mail.js", "./js/remarks.js", "./js/taskcopy.js", "./js/restore.js", "./js/inbox.js", "./js/auth.js", "./js/core.js", "./js/events.js", "./js/flow.js", "./js/google.js", "./js/import.js", "./js/recat.js", "./js/main.js", "./js/microsoft.js", "./js/render.js", "./js/sync.js", "./js/tree.js", "./js/treeview.js", "./js/quotes.js", "./js/icons.js", "./js/views.js", "./js/habits.js", "./js/gestures.js"];
// 'reload' : chaque fichier vient du site, pas d'une copie gardée par le navigateur (sinon une version pourrait mêler l'ancien et le nouveau)
// certains hébergeurs renvoient « index.html » vers « / » : une réponse marquée « redirigée » ne peut pas servir à ouvrir une page, on en garde donc une copie propre
const clean = r => r.redirected ? r.blob().then(b => new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers })) : r;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(async a => {
    const r = await fetch(new Request(a, { cache: 'reload' }));
    if (!r.ok) throw new Error('fichier manquant : ' + a);   // une version incomplète n'est jamais installée
    return c.put(a, await clean(r));
  }))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const nav = e.request.mode === 'navigate', home = nav && /\/(index\.html)?$/.test(u.pathname);
  // d'abord la copie de l'appareil (celle de cette version seulement) : l'ouverture n'attend plus le réseau
  // ce qui suit « ? » (texte partagé depuis le téléphone, retour de connexion) reste sur l'appareil : jamais envoyé à l'hébergeur
  // un fichier absent de la copie est demandé au site ; seules les bonnes réponses sont gardées
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(home ? './index.html' : e.request, { ignoreSearch: true });
    if (hit) return hit;
    const page = () => nav ? c.match('./index.html') : undefined;
    try {
      const r = await fetch(nav ? (home ? u.origin + u.pathname : e.request.url) : e.request, { cache: 'no-cache' });
      if (r.ok) { const k = await clean(r); c.put(home ? './index.html' : nav ? u.pathname : e.request, k.clone()); return k; }
      return (await page()) || r;
    } catch (err) { return (await page()) || Response.error(); }
  }));
});
// clic sur une notification : ramène Diem au premier plan
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow('./');
  }));
});
