const CACHE_NAME = 'daily-ledger-v2';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './sw.js',
  './icons/icon-72.png',
  './icons/icon-96.png',
  './icons/icon-128.png',
  './icons/icon-144.png',
  './icons/icon-152.png',
  './icons/icon-192.png',
  './icons/icon-384.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(urlsToCache);
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(names.map(function(n){ if(n!==CACHE_NAME) return caches.delete(n); }));
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request).then(function(response) {
      if (response) {
        fetchAndCache(event.request);
        return response;
      }
      return fetchAndCache(event.request);
    }).catch(function() {
      if (event.request.destination === 'document') {
        return caches.match('./index.html');
      }
    })
  );
});

function fetchAndCache(request) {
  return fetch(request).then(function(res) {
    if (res && res.status === 200) {
      var cloned = res.clone();
      caches.open(CACHE_NAME).then(function(cache) { cache.put(request, cloned); });
    }
    return res;
  }).catch(function() {
    return caches.match(request);
  });
}
