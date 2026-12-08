// Service Worker — offline cache.
// App shell served from cache at once, refreshed in the background (new version on next launch).
// Bump CACHE whenever a file changes. Only delete caches with our own prefix:
// other apps share this origin (epsi08.github.io).
const CACHE = 'kb-carnet-v18';
const PREFIXE = 'kb-carnet-';
const ASSETS = ['./', './index.html', './jakarta.woff2', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './img/mvt/MAHcdTovRjo.jpg', './img/mvt/MAHcdV9PM_c.jpg', './img/mvt/MAHcdWmq06g.jpg', './img/mvt/MAHcdXWG6Yk.jpg', './img/mvt/MAHcdY65ugQ.jpg', './img/mvt/MAHcdZC9Dss.jpg', './img/mvt/MAHcdebquUo.jpg', './img/mvt/MAHcdfaECQ4.jpg', './img/mvt/MAHcdgGCQE0.jpg', './img/mvt/MAHcdh1tQjQ.jpg', './img/mvt/MAHcdjI7-os.jpg', './img/mvt/MAHcdjKjKek.jpg', './img/mvt/MAHcdkBjrMY.jpg', './img/mvt/MAHcdkIqf8o.jpg', './img/mvt/MAHcdkdFyAQ.jpg', './img/mvt/MAHcdkm5JT4.jpg', './img/mvt/MAHcdkpY-aQ.jpg', './img/mvt/MAHcdkxHz8g.jpg', './img/mvt/MAHcdl-Ki0s.jpg', './img/mvt/MAHcdlBiicI.jpg', './img/mvt/MAHcdlElTkI.jpg', './img/mvt/MAHcdlS6Vno.jpg', './img/mvt/MAHcdlkBV1o.jpg', './img/mvt/MAHcdm2dmag.jpg', './img/mvt/MAHcdmR1UQU.jpg', './img/mvt/MAHcdmVpZy0.jpg', './img/mvt/MAHcdnC2NgQ.jpg', './img/mvt/MAHcdnF9Z2I.jpg', './img/mvt/MAHcdoEQpXM.jpg', './img/mvt/MAHcdoaWgdc.jpg', './img/mvt/MAHcdodV6LA.jpg', './img/mvt/MAHcdpSlSKo.jpg', './img/mvt/MAHcdprHb3c.jpg', './img/mvt/MAHcdq42TxY.jpg', './img/mvt/MAHcdq9BxY4.jpg', './img/mvt/MAHcdq_0VP4.jpg', './img/mvt/MAHcdqfHvVM.jpg', './img/mvt/MAHcdr3P9hk.jpg', './img/mvt/MAHcdr_p_x8.jpg', './img/mvt/MAHcdrz6glE.jpg', './img/mvt/MAHcds_wdfw.jpg', './img/mvt/MAHcdsfFCrY.jpg', './img/mvt/MAHcdteQUss.jpg', './img/mvt/MAHcdtokdlU.jpg', './img/mvt/MAHcdu466GM.jpg', './img/mvt/MAHcdu4RSPg.jpg', './img/mvt/MAHcduQs4qE.jpg', './img/mvt/MAHcdv-w6sc.jpg', './img/mvt/MAHcdv1G-Ws.jpg', './img/mvt/MAHcdv5KfRk.jpg', './img/mvt/MAHcdvCDTfQ.jpg', './img/mvt/MAHcdvDbdMU.jpg', './img/mvt/MAHcj1Zj-gw.jpg', './img/mvt/MAHcj3Z8-9k.jpg', './img/mvt/MAHcj4S5lK4.jpg', './img/mvt/MAHcj5BQ89A.jpg', './img/mvt/MAHcj6x4uMM.jpg', './img/mvt/MAHcjprrBdE.jpg', './img/mvt/MAHckH5kYfo.jpg', './img/mvt/MAHckIRPc2w.jpg', './img/mvt/MAHckKdp--s.jpg', './img/mvt/MAHckPHM83g.jpg', './img/mvt/MAHckPq8MwU.jpg', './img/mvt/MAHckUr-hXo.jpg', './img/mvt/MAHdJj9p_50.jpg', './img/mvt/MAHdJsPSyQs.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(ASSETS.map(a => c.add(a)))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith(PREFIXE) && k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).pathname.endsWith('/progs.enc')) return;   // encrypted programmes: always from the network

  if (req.mode === 'navigate' || req.url.endsWith('/index.html')) {
    const fromNetwork = fetch(req).then(resp => {
      if (resp.ok) {
        const copy = resp.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return resp;
    });
    const fromCache = caches.open(CACHE).then(c => c.match(req).then(r => r || c.match('./index.html')));
    e.respondWith(fromCache.then(cached => cached || fromNetwork).catch(() => fromCache));
    e.waitUntil(fromNetwork.catch(() => {}));
    return;
  }

  e.respondWith(caches.open(CACHE).then(c => c.match(req)).then(cached => cached || fetch(req).then(resp => {
    if (resp && resp.status === 200 && req.url.startsWith('http')) {
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
    }
    return resp;
  })));
});
