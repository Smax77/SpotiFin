// SpotiFin service worker: serves saved audio for offline playback.
// Audio files from some servers cannot be read by page scripts (CORS).
// The page saves them as opaque responses in Cache Storage and plays them
// through a made-up URL on this site; this worker returns the saved file.

const AUDIO_CACHE = 'spotifin-audio-v1';
const MARKER = '/__offline-audio/';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' && request.method !== 'HEAD') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const at = url.pathname.indexOf(MARKER);
  if (at === -1) return;
  let key = '';
  try {
    key = decodeURIComponent(url.pathname.slice(at + MARKER.length));
  } catch (e) {
    key = url.pathname.slice(at + MARKER.length);
  }
  if (!key) return;
  const cacheKey = new URL(MARKER.slice(1) + encodeURIComponent(key), self.registration.scope).href;
  event.respondWith(
    (async () => {
      try {
        const cache = await caches.open(AUDIO_CACHE);
        const saved = await cache.match(cacheKey);
        if (saved) return saved;
      } catch (e) {
        /* fall through */
      }
      return new Response('', { status: 404, statusText: 'Not saved' });
    })()
  );
});
