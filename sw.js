const cacheName = 'hub-pmrv-v6';
const files = ['./', './style.css', './fonts/manrope.woff2', './app.js', './vendor/gsap.min.js', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './logos/hub-pmrv.jpg', './logos/logo-conecta1.png', './logos/logo-pmsc.png', './logos/logo-portal.jpg', './logos/logo-pmrv-sc.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('hub-pmrv-') && key !== cacheName)
    .map(key => caches.delete(key)))));
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!files.some(file => new URL(file, self.registration.scope).href === url.href)) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(event.request) || Response.error();
  }));
});
