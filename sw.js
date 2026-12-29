// Hors ligne : tout est servi depuis le cache, puis comparé au site à chaque ouverture.
// Ajouter une fiche ne demande aucun changement ici. Ajouter un FICHIER : le mettre dans la liste.
const CACHE = 'aide-memoire-bricolage';
const FICHIERS = [
  './', 'manifest.webmanifest', 'css/style.css',
  'js/app.js', 'js/recherche.js', 'js/stockage.js', 'js/calculateurs.js', 'js/schemas.js', 'js/pieces.js', 'js/etapes.js',
  'js/regle.js', 'js/coffre.js', 'js/qr.js', 'js/etiquettes.js',
  'data/rayons.json', 'data/synonymes.json', 'data/calculateurs.json', 'data/situations.json', 'data/paniers.json',
  'data/reperes.json', 'data/liens.json', 'data/nouveautes.json', 'data/urgence.json', 'data/pieces.json', 'data/etapes.json', 'data/pannes.json', 'data/etiquettes.json', 'data/langues.json', 'data/decoder.json', 'data/idees.json', 'data/compatibles.json',
  'data/chauffage.json', 'data/electricite.json', 'data/plomberie.json', 'data/quincaillerie.json', 'data/outillage.json', 'data/pratique.json',
  'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-masque-512.png', 'icones/apple-touch-icon.png'
];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const cle = e.request.mode === 'navigate' ? self.registration.scope : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(cle, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

const pareil = (a, b) => { if (a.byteLength !== b.byteLength) return false; const x = new Uint8Array(a), y = new Uint8Array(b); return x.every((v, i) => v === y[i]); };

// Tout ou rien : le cache n'est remplacé que si tous les fichiers ont été reçus.
async function verifier() {
  const cache = await caches.open(CACHE);
  const recus = await Promise.all(FICHIERS.map(async f => {
    const r = await fetch(f, { cache: 'no-cache' });
    if (!r.ok || r.redirected) throw new Error(f);
    const ancien = await cache.match(f);
    return { f, r, change: !ancien || !pareil(await ancien.arrayBuffer(), await r.clone().arrayBuffer()) };
  }));
  const nouveaux = recus.filter(x => x.change);
  if (!nouveaux.length) return;
  await Promise.all(nouveaux.map(x => cache.put(x.f, x.r)));
  (await self.clients.matchAll()).forEach(c => c.postMessage('nouvelle-version'));
}
self.addEventListener('message', e => { if (e.data === 'verifier') e.waitUntil(verifier().catch(() => {})); });
