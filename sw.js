/* ОГЭ GO: помощник, который хранит карту и тренажёры в памяти телефона.
   С интернетом всегда берётся свежая версия с сайта, без интернета — сохранённая копия.
   Новый тренажёр? Впишите его файл в список FILES и увеличьте номер VERSION. */
var VERSION = 'oge-go-v2';
var FILES = [
  './',
  'index.html',
  'oge.html',
  'spryazhenie.html',
  'slovosochetanie.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    // удаляем только свои старые копии (oge-go-…): копии «Фронта грамматики», «Учёта занятий» и «Философии» не трогаем
    return Promise.all(keys.filter(function (k) { return k.indexOf('oge-go-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined);
      });
    })
  );
});
