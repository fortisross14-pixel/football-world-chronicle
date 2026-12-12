// Football World Chronicle service worker: makes the game installable and playable offline.
// Code and styles: network first (updates show on the next load), cache when offline.
// Pictures (portraits, crests, flags, fonts): cache first, filled as they are seen.
// Cloud save calls (/api/) always go to the network.
const VERSION = 'fwc-v4.8.1';
const SHELL = `${VERSION}-shell`;
const MEDIA = `${VERSION}-media`;
const SHELL_FILES = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './src/app.js', './src/engine.js', './src/data.js', './src/match-engine.js', './src/match-model.js',
  './src/squad-model.js', './src/market-policy.js', './src/real-stars.js', './src/visuals.js', './src/personality.js',
  './assets/fonts/archivo-latin.woff2', './assets/fonts/archivo-latin-ext.woff2',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png', './assets/icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((cache) => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

const isMedia = (request, url) => request.destination === 'image' || request.destination === 'font' || /\.(png|jpe?g|webp|svg|gif|woff2?)$/i.test(url.pathname);

async function networkFirst(request) {
  const cache = await caches.open(SHELL);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true }) || (request.mode === 'navigate' ? await cache.match('./index.html') : null);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(MEDIA);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  // Opaque cross-origin images (crests, flags) are cached too; they are small.
  if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin && url.pathname.includes('/api/')) return;
  if (isMedia(request, url)) { event.respondWith(cacheFirst(request)); return; }
  if (url.origin === self.location.origin) event.respondWith(networkFirst(request));
});
