// Захирлын Самбар — офлайн ажиллах service worker.
// Кэшийн нэр. Шинэчлэлт хийх бүрт хувилбарын дугаарыг (v1 -> v2) нэмэгдүүлнэ,
// ингэснээр хуучин кэш цэвэрлэгдэж, шинэ файл татагдана.
const CACHE = 'zahiral-sambar-v1';

// Апп ачаалахад заавал хэрэгтэй файлууд.
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

// Суулгах үед: үндсэн файлуудыг урьдчилан кэшэд хийнэ.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Идэвхжих үед: хуучин хувилбарын кэшийг устгана.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Хүсэлт болгонд: эхлээд кэшээс хариулна (офлайн ажиллана),
// байхгүй бол сүлжээнээс татаж, кэшэд хадгална.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((resp) => {
          const copy = resp.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          return resp;
        })
        .catch(() => caches.match('./index.html')); // офлайн fallback
    })
  );
});
