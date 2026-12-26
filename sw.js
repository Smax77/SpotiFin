// SpotiFin service worker.
// 1. Saves the app files so the app opens with no internet.
// 2. Serves saved audio for offline playback. Audio files from some servers
//    cannot be read by page scripts (CORS). The page saves them as opaque
//    responses in Cache Storage and plays them through a made-up URL on this
//    site; this worker returns the saved file.

const APP_CACHE = 'spotifin-app-v1';
const AUDIO_CACHE = 'spotifin-audio-v1';
const MARKER = '/__offline-audio/';

const APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './js/app.js',
  './js/store.js',
  './js/player.js',
  './js/engine.js',
  './modules/ash-baby.8spine',
  './modules/youtube-music-direct.8spine',
  './modules/jiosaavn-direct.8spine',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      await Promise.all(
        APP_FILES.map(async (file) => {
          try {
            const res = await fetch(new Request(file, { cache: 'reload' }));
            if (res && res.ok) await cache.put(file, res);
          } catch (e) {
            /* try again later */
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const names = await caches.keys();
        await Promise.all(
          names
            .filter((n) => n.startsWith('spotifin-app-') && n !== APP_CACHE)
            .map((n) => caches.delete(n))
        );
      } catch (e) {
        /* ignore */
      }
      await self.clients.claim();
    })()
  );
});

async function audioResponse(url) {
  const at = url.pathname.indexOf(MARKER);
  if (at === -1) return null;
  let key = '';
  try {
    key = decodeURIComponent(url.pathname.slice(at + MARKER.length));
  } catch (e) {
    key = url.pathname.slice(at + MARKER.length);
  }
  if (!key) return null;
  const cacheKey = new URL(MARKER.slice(1) + encodeURIComponent(key), self.registration.scope).href;
  try {
    const cache = await caches.open(AUDIO_CACHE);
    const saved = await cache.match(cacheKey);
    if (saved) return saved;
  } catch (e) {
    /* fall through */
  }
  return new Response('', { status: 404, statusText: 'Not saved' });
}

async function appResponse(request, event) {
  const cache = await caches.open(APP_CACHE);
  let cached = null;
  try {
    cached = await cache.match(request, { ignoreSearch: true });
  } catch (e) {
    cached = null;
  }
  const network = fetch(request)
    .then(async (res) => {
      if (res && res.ok) {
        try {
          await cache.put(request, res.clone());
        } catch (e) {
          /* ignore */
        }
      }
      return res;
    })
    .catch(() => null);
  if (event && event.waitUntil) event.waitUntil(network);

  if (cached) return cached;
  const res = await network;
  if (res) return res;
  if (request.mode === 'navigate') {
    const fallback = (await cache.match('./index.html')) || (await cache.match('./')) || (await cache.match('index.html'));
    if (fallback) return fallback;
  }
  return new Response('', { status: 504, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' && request.method !== 'HEAD') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.indexOf(MARKER) !== -1) {
    event.respondWith(audioResponse(url));
    return;
  }
  event.respondWith(appResponse(request, event));
});
