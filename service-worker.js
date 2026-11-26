const CACHE_NAME = 'khulasah-durus-v1.0.3';
const CORE_ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './assets/css/base.css', './assets/css/desktop.css', './assets/css/mobile.css',
  './assets/css/material-2-chart.css', './assets/css/material-3.css',
  './assets/css/material-2-paired-reveal.css', './assets/css/mobile-landscape.css',
  './assets/js/material-2-reveal.js', './assets/js/app.js',
  './content/material-1.html', './content/material-2.html', './content/material-3.html',
  './assets/images/default-background.jpg',
  './assets/images/theme-mandala-green-background.webp',
  './assets/images/theme-mandala-green-swatch.webp',
  './assets/images/theme-mandala-purple-background.webp',
  './assets/images/theme-mandala-purple-swatch.webp',
  './assets/images/theme-motif-orange-background.webp',
  './assets/images/theme-motif-orange-swatch.webp',
  './assets/images/theme-paisley-night-background.webp',
  './assets/images/theme-paisley-night-swatch.webp',
  './assets/images/theme-tropical-coast-background.webp',
  './assets/images/theme-tropical-coast-swatch.webp',
  './assets/fonts/amiri-regular.ttf', './assets/fonts/amiri-bold.ttf', './assets/fonts/amiri-quran.ttf',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)); return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) { const copy=response.clone(); caches.open(CACHE_NAME).then(cache=>cache.put(request,copy)); }
    return response;
  })));
});
