const CACHE_NAME = '100trys-shell-v4';
const APP_SHELL = [
  './', './index.html', './css/style.css', './css/themes.css', './css/home-art.css',
  './js/db.js', './js/app.js', './js/themes.js', './js/home-art.js',
  './assets/illustrations/home-trophy.svg', './assets/illustrations/home-pixel.svg', './assets/illustrations/home-leaves.svg',
  './assets/illustrations/home-landscape.svg', './assets/images/05.jpg', './assets/icons/app-icon.svg', './manifest.webmanifest'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(async cache => {
    await Promise.all(APP_SHELL.map(path => cache.add(path).catch(() => null)));
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => {
    if (cached) return cached;
    return fetch(event.request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
      return response;
    }).catch(() => caches.match('./index.html'));
  }));
});