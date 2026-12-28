// Keeps the whole game on the device, so it opens without internet. Written by app/build.mjs.
const CACHE = 'sleeping-cats-app-338de38685';
const FILES = [
  "./",
  "app.css",
  "app.js",
  "fonts/andika-400-latin-ext.woff2",
  "fonts/andika-400-latin.woff2",
  "fonts/andika-700-latin-ext.woff2",
  "fonts/andika-700-latin.woff2",
  "fonts/caprasimo-400-latin-ext.woff2",
  "fonts/caprasimo-400-latin.woff2",
  "fonts/fonts.css",
  "game.js",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "manifest.webmanifest",
  "style.css"
];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

// Other apps can share this web address, so only this game's old copies are cleared.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('sleeping-cats-app-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
