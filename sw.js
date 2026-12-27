// Garde le jeu dans l'appareil : il se relance sans internet une fois chargé.
const V = 'petit-pilote-8', BASE = ['./', 'police.css?v=8', 'style.css?v=8', 'manifest.webmanifest', 'icone-180.png?v=8', ...['images','interface','three','textes','pays2','portraits','carte','cote','drapeaux','mers','formes','matiere','modeles','monde','sons','son','jeu'].map(f => f+'.js?v=8')];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('petit-pilote-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  // la page : d'abord le réseau, pour recevoir les nouvelles versions ; le reste porte un numéro de version, donc d'abord la réserve
  if (r.mode === 'navigate') return e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(V).then(c => c.put('./', y)); } return x; }).catch(() => caches.match('./', { cacheName:V })));
  e.respondWith(caches.open(V).then(c => c.match(r).then(m => m || fetch(r).then(x => { if (x.ok && x.status === 200) c.put(r, x.clone()); return x; }))));
});
