// Local persistence. Everything stays on the device.

const PREFIX = 'spotifin.v1.';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

export const state = {
  liked: read('liked', {}), // key -> track
  playlists: read('playlists', []), // [{ id, name, tracks: [track] }]
  recents: read('recents', []), // [track]
  searches: read('searches', []), // [string]
  activeModuleId: read('activeModuleId', 'tidals-morgk'),
  bridgeUrl: read('bridgeUrl', ''),
  bridgeEnabled: read('bridgeEnabled', false),
  moduleStats: read('moduleStats', {}), // moduleId -> { ok, fail }
  moduleSettings: read('moduleSettings', {}), // moduleId -> { key: value }
  userModules: read('userModules', []), // [{ info, code, source, url }]
  searchCache: read('searchCache', {}), // cacheKey -> { ts, data }
};

export function save(key) {
  if (key === 'liked' || key === 'playlists' || key === 'recents' || key === 'searches' ||
      key === 'activeModuleId' || key === 'bridgeUrl' || key === 'bridgeEnabled' || key === 'moduleSettings' || key === 'userModules' || key === 'moduleStats') {
    write(key, state[key]);
  } else if (key === 'searchCache') {
    pruneCache();
    write(key, state.searchCache);
  }
}

export function cacheGet(key, ttlMs) {
  const hit = state.searchCache[key];
  if (hit && Date.now() - hit.ts < ttlMs) return hit.data;
  return null;
}

export function cachePut(key, data, ttlMs) {
  state.searchCache[key] = { ts: Date.now(), data };
  // Drop expired entries and keep the cache small.
  pruneCache(ttlMs);
  save('searchCache');
}

function pruneCache(ttlMs) {
  const now = Date.now();
  const keys = Object.keys(state.searchCache);
  const max = 40;
  let alive = [];
  for (const k of keys) {
    if (ttlMs && now - state.searchCache[k].ts >= ttlMs) delete state.searchCache[k];
    else alive.push(k);
  }
  if (alive.length > max) {
    alive.sort((a, b) => state.searchCache[a].ts - state.searchCache[b].ts);
    for (const k of alive.slice(0, alive.length - max)) delete state.searchCache[k];
  }
}
