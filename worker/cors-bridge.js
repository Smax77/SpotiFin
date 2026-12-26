// SpotiFin network bridge for Cloudflare Workers (free plan works).
//
// Why: 8spine modules call music APIs (like YouTube Music) that do not send
// CORS headers. A browser page on GitHub Pages cannot read those answers.
// This Worker forwards the request and adds the CORS headers.
//
// How to deploy:
// 1. Go to https://dash.cloudflare.com/ -> Workers & Pages -> Create -> Worker.
// 2. Replace the code with this file, then Deploy.
// 3. Copy the Worker URL (for example https://spotifin-bridge.you.workers.dev)
//    and paste it in SpotiFin: Library -> Music source -> Network bridge.
//
// Usage: https://<worker>/?url=<encoded target URL>
// Only the hosts in ALLOWED_HOSTS / ALLOWED_SUFFIXES are forwarded.

const ALLOWED_HOSTS = [
  'music.youtube.com',
  'www.youtube.com',
  'youtubei.googleapis.com',
  'www.googleapis.com',
  'open.spotify.com',
  'www.jiosaavn.com',
];
// Audio hosts: YouTube, Tidal and JioSaavn audio files (used for downloads).
const ALLOWED_SUFFIXES = ['.googlevideo.com', '.audio.tidal.com', '.saavncdn.com'];

function isAllowedHost(hostname) {
  return ALLOWED_HOSTS.includes(hostname) || ALLOWED_SUFFIXES.some((s) => hostname.endsWith(s));
}

function corsHeaders(request) {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': request.headers.get('Access-Control-Request-Headers') || 'Content-Type, Range, Authorization, Accept',
    'Access-Control-Expose-Headers': 'Content-Type, Content-Length, Content-Range, Accept-Ranges',
    'Access-Control-Max-Age': '86400',
  };
}

function json(body, status, extra) {
  return new Response(JSON.stringify(body), {
    status,
    headers: Object.assign({ 'Content-Type': 'application/json' }, extra || {}),
  });
}

export default {
  async fetch(request) {
    const cors = corsHeaders(request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const target = new URL(request.url).searchParams.get('url');
    if (!target) return json({ error: 'Missing ?url=' }, 400, cors);

    let targetUrl;
    try {
      targetUrl = new URL(target);
    } catch (e) {
      return json({ error: 'Bad url' }, 400, cors);
    }
    if (targetUrl.protocol !== 'https:' && targetUrl.protocol !== 'http:') {
      return json({ error: 'Bad protocol' }, 400, cors);
    }
    if (!isAllowedHost(targetUrl.hostname)) {
      return json({ error: 'Host not allowed: ' + targetUrl.hostname }, 403, cors);
    }

    const headers = new Headers(request.headers);
    headers.delete('host');
    headers.delete('origin');
    headers.delete('referer');
    headers.delete('cookie');
    headers.delete('cf-connecting-ip');
    headers.delete('x-forwarded-for');

    headers.set('accept-encoding', 'identity');
    const init = { method: request.method, headers, redirect: 'follow' };
    if (request.method !== 'GET' && request.method !== 'HEAD') init.body = request.body;

    let upstream;
    try {
      upstream = await fetch(targetUrl.toString(), init);
    } catch (e) {
      return json({ error: 'Upstream failed: ' + e.message }, 502, cors);
    }

    const out = new Headers(upstream.headers);
    out.delete('content-security-policy');
    out.delete('x-frame-options');
    out.delete('set-cookie');
    for (const key of Object.keys(cors)) out.set(key, cors[key]);
    return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: out });
  },
};
