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
  downloadQuality: read('downloadQuality', 'auto'),
  moduleStats: read('moduleStats', {}), // moduleId -> { ok, fail }
  moduleSettings: read('moduleSettings', {}), // moduleId -> { key: value }
  userModules: read('userModules', []), // [{ info, code, source, url }]
  searchCache: read('searchCache', {}), // cacheKey -> { ts, data }
};

let statsTimer = null;
function flushStats() {
  if (statsTimer) {
    clearTimeout(statsTimer);
    statsTimer = null;
  }
  write('moduleStats', state.moduleStats);
}

export function save(key) {
  if (key === 'moduleStats') {
    // Stats change during playback. Write them later, not on every song.
    if (!statsTimer) {
      statsTimer = setTimeout(() => {
        statsTimer = null;
        write('moduleStats', state.moduleStats);
      }, 1500);
    }
    return;
  }
  if (key === 'liked' || key === 'playlists' || key === 'recents' || key === 'searches' ||
      key === 'activeModuleId' || key === 'bridgeUrl' || key === 'bridgeEnabled' || key === 'downloadQuality' || key === 'moduleSettings' || key === 'userModules') {
    write(key, state[key]);
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushStats);
}

export function cacheGet(key, ttlMs) {
  const hit = state.searchCache[key];
  if (hit && Date.now() - hit.ts < ttlMs) return hit.data;
  return null;
}

export function cachePut(key, data, ttlMs) {
  // Search results stay in memory only. Writing them to localStorage was slow.
  state.searchCache[key] = { ts: Date.now(), data };
  // Drop expired entries and keep the cache small.
  pruneCache(ttlMs);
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

/* ------------------------------------------------------------------ offline downloads (IndexedDB) */
const OFFLINE_DB = 'spotifin-offline';
const OFFLINE_STORE = 'tracks';
const MODULE_STORE = 'modules';
let offlineDbPromise = null;

function openOfflineDb() {
  if (offlineDbPromise) return offlineDbPromise;
  offlineDbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Offline storage is not available.'));
      return;
    }
    let req;
    try {
      req = indexedDB.open(OFFLINE_DB, 2);
    } catch (e) {
      reject(e);
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(OFFLINE_STORE)) {
        db.createObjectStore(OFFLINE_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(MODULE_STORE)) {
        db.createObjectStore(MODULE_STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Could not open offline storage.'));
  });
  offlineDbPromise.catch(() => {
    offlineDbPromise = null;
  });
  return offlineDbPromise;
}

async function offlineOp(mode, run, storeName = OFFLINE_STORE) {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    let tx;
    try {
      tx = db.transaction(storeName, mode);
    } catch (e) {
      reject(e);
      return;
    }
    const store = tx.objectStore(storeName);
    let result;
    try {
      result = run(store);
    } catch (e) {
      reject(e);
      return;
    }
    tx.oncomplete = () => resolve(result && result.__value !== undefined ? result.__value : result);
    tx.onerror = () => reject(tx.error || new Error('Offline storage error.'));
    tx.onabort = () => reject(tx.error || new Error('Offline storage error.'));
  });
}

function wrapRequest(req) {
  const box = { __value: undefined };
  req.onsuccess = () => {
    box.__value = req.result;
  };
  return box;
}

export async function offlinePut(record) {
  return offlineOp('readwrite', (store) => {
    store.put(record);
  });
}

export async function offlineGet(key) {
  return offlineOp('readonly', (store) => wrapRequest(store.get(key)));
}

export async function offlineDelete(key) {
  return offlineOp('readwrite', (store) => {
    store.delete(key);
  });
}

export async function offlineKeys() {
  const keys = await offlineOp('readonly', (store) => wrapRequest(store.getAllKeys()));
  return Array.isArray(keys) ? keys.map(String) : [];
}

export async function offlineAll() {
  const list = await offlineOp('readonly', (store) => wrapRequest(store.getAll()));
  return Array.isArray(list) ? list : [];
}

export async function offlineClear() {
  return offlineOp('readwrite', (store) => {
    store.clear();
  });
}

/* Decoded module code cache, so built-in modules decode only once. */
export async function moduleCodeGet(key) {
  return offlineOp('readonly', (store) => wrapRequest(store.get(key)), MODULE_STORE);
}

export async function moduleCodePut(record) {
  return offlineOp('readwrite', (store) => {
    store.put(record);
  }, MODULE_STORE);
}
