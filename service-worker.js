const CACHE_NAME = 'braugilabert-projects-v4';
const APP_FILES = [
  './',
  './index.html',
  './app.js',
  './overrides.css',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-180.png',
  './assets/icon.svg',
  './assets/animales.png',
  './assets/api-predictions.png',
  './assets/carta-clara.png',
  './assets/data-science-resources.svg',
  './assets/flota.png',
  './assets/hazmelacompra.png',
  './assets/live-2-smell.png',
  './assets/live2smell-catalog.json',
  './assets/newsletter-python.png',
  './assets/newsletter.png',
  './assets/power-bi.svg',
  './assets/prediction-views.png',
  './assets/profile.png',
  './assets/recetario.png',
  './assets/app-recetario-vista.png',
  './assets/youtube-ai-editor.png',
  './assets/youtube-eda.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('braugilabert-projects-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => (
        await caches.match(request) || caches.match('./index.html')
      ))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});
