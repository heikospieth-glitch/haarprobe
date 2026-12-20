/*
 * sw.js - Hintergrundhelfer (Service Worker) fuer das Arbeiten ohne Netz.
 *
 * NEUE FASSUNG EINSPIELEN: Nach jeder Aenderung an einer Datei die Zahl in
 * VERSION um eins hochzaehlen. Nur dann holen die Handys die neuen Dateien.
 */
var VERSION = 1;
var ZWISCHENSPEICHER = 'haarprobe-v' + VERSION;

var DATEIEN = [
  './',
  'index.html',
  'style.css',
  'katalog.js',
  'logik.js',
  'foto.js',
  'app.js',
  'manifest.webmanifest',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-192.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(ZWISCHENSPEICHER)
      .then(function (c) { return c.addAll(DATEIEN.map(function (d) { return new Request(d, { cache: 'reload' }); })); })
      .then(function () { return self.skipWaiting(); })
  );
});

// Nur eigene alte Zwischenspeicher wegraeumen (andere Apps auf derselben Adresse nicht anfassen)
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (namen) {
      return Promise.all(namen.filter(function (n) {
        return n.indexOf('haarprobe-v') === 0 && n !== ZWISCHENSPEICHER;
      }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (treffer) {
      if (treffer) return treffer;
      return fetch(req).catch(function () {
        if (req.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      });
    })
  );
});
