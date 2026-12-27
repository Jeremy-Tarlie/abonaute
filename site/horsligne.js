// Garde le site sur l'appareil pour l'ouvrir sans connexion.
// VERSION et FICHIERS sont ajoutés par construire.mjs. Une nouvelle version sert dès que l'ancienne n'est plus ouverte.
const CACHE = 'abonaute-' + VERSION;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(noms => Promise.all(noms.filter(n => n.startsWith('abonaute-') && n !== CACHE).map(n => caches.delete(n))))));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
