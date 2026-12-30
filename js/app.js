import { loadModule, loadModuleCode, normalizeModuleSource, createModuleFetch, buildContext, cleanTrack, trackKey } from './engine.js';
import { state, save, cacheGet, cachePut, offlinePut, offlineGet, offlineDelete, offlineKeys, offlineAll, offlineClear, moduleCodeGet, moduleCodePut } from './store.js';
import { Player } from './player.js';

/* ------------------------------------------------------------------ icons */
const ICONS = {
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  library: 'M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 5h-3v5.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1 2.5-2.5c.57 0 1.08.19 1.5.51V5h4v2zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6z',
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
  next: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z',
  prev: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
  shuffle: 'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
  repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
  'repeat-one': 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z',
  heart: 'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z',
  'heart-fill': 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  down: 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z',
  back: 'M14.71 6.7a.996.996 0 0 0-1.41 0L8.71 11.3c-.39.39-.39 1.02 0 1.41l4.59 4.59a.996.996 0 1 0 1.41-1.41L10.83 12l3.88-3.89c.39-.39.39-1.02 0-1.41z',
  'download-circle': 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm1-10v3.59l1.59-1.59L16 13l-4 4-4-4 1.41-1.41L11 13.59V10h2z',
  more: 'M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  queue: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
  music: 'M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z',
  addlist: 'M14 10H2v2h12v-2zm0-4H2v2h12V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM2 16h8v-2H2v2z',
  upload: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
  tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
  image: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  devices: 'M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z',
  'plus-circle': 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z',
  download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  sort: 'M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z',
  'plus-circle-o': 'M13 7h-2v4H7v2h4v4h2v-4h4v-2h-4V7zm-1-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z',
  'swap-vert': 'M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3L5 6.99h3V14h2V6.99h3L9 3z',
  grid: 'M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm8-2h8v8h-8v-8zm2 2v4h4v-4h-4z',
  settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
};

function renderIcon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICONS[name] || '') + '"/></svg>';
}

function fillIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    if (el.firstChild) return;
    el.innerHTML = renderIcon(el.dataset.icon);
  });
}

function ic(name, cls = '') {
  return '<span class="ic ' + cls + '" data-icon="' + name + '"></span>';
}

function iconHTML(name, cls = '') {
  return '<span class="ic ' + cls + '">' + renderIcon(name) + '</span>';
}

// Small image cache, so covers that are used again paint at once.
const ART_CACHE_MAX = 48;
const artCache = new Map();
function cacheArtwork(url) {
  if (!url || artCache.has(url)) return;
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  artCache.set(url, img);
  if (artCache.size > ART_CACHE_MAX) {
    const oldest = artCache.keys().next().value;
    const old = artCache.get(oldest);
    artCache.delete(oldest);
    if (old) old.src = '';
  }
}

function setCover(img, url) {
  if (url) {
    cacheArtwork(url);
    if (img.getAttribute('src') !== url) img.src = url;
    img.style.visibility = 'visible';
  } else {
    img.removeAttribute('src');
    img.style.visibility = 'hidden';
  }
}

function setHTML(el, html) {
  el.innerHTML = html;
  fillIcons(el);
}

/* ------------------------------------------------------------------ helpers */
const $ = (id) => document.getElementById(id);

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function fmtLong(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  if (m >= 60) return Math.floor(m / 60) + ' hr ' + (m % 60) + ' min';
  return m + ' min';
}

function fmtDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.getDate() + ' ' + d.toLocaleString('en-GB', { month: 'short' }) + ' ' + d.getFullYear();
}

function artHTML(url, cls) {
  if (url) return '<img class="' + cls + '" src="' + esc(url) + '" alt="" loading="lazy" decoding="async" onerror="this.style.visibility=\'hidden\'">';
  return '<div class="' + cls + ' ph">' + ic('music', 'sm') + '</div>';
}

// Artists get their own initial avatar, never an album or song cover.
function artistAvatarHTML(name, cls) {
  const label = String(name || '').trim() || '?';
  const initial = label.charAt(0).toUpperCase();
  const hue = hashHue('artist:' + label.toLowerCase());
  return '<div class="' + cls + ' artist-avatar" style="background:linear-gradient(135deg,hsl(' + hue + ' 45% 44%),hsl(' + ((hue + 40) % 360) + ' 42% 22%))">' + esc(initial) + '</div>';
}

const GENRES = [
  ['Pop', 'pop hits'], ['Hip-Hop', 'hip hop'], ['Rock', 'rock classics'], ['Electronic', 'electronic'],
  ['R&B', 'r&b'], ['Jazz', 'jazz'], ['Indie', 'indie'], ['Classical', 'classical'],
  ['Dance', 'dance'], ['Latin', 'latin'], ['Chill', 'chill'], ['Workout', 'workout'],
];

/* ------------------------------------------------------------------ state */
const player = new Player();
const modules = new Map();
const moduleFetch = createModuleFetch(() => (state.bridgeEnabled ? state.bridgeUrl : ''));
let bootError = null;
let booting = true;
let moduleAddError = '';
let activeTab = 'home';
let lastErrorShown = '';

const lists = new Map();
let listSeq = 0;
function registerList(tracks, label) {
  const id = 'l' + ++listSeq;
  lists.set(id, { tracks, label });
  if (lists.size > 60) lists.delete(lists.keys().next().value);
  return id;
}

function findTrack(key) {
  if (player.current && trackKey(player.current) === key) return player.current;
  for (const t of player.queue) if (t && trackKey(t) === key) return t;
  for (const l of lists.values()) for (const t of l.tracks) if (trackKey(t) === key) return t;
  if (state.liked[key]) return state.liked[key];
  for (const p of state.playlists) for (const t of p.tracks) if (trackKey(t) === key) return t;
  for (const t of state.recents) if (trackKey(t) === key) return t;
  return null;
}

/* ------------------------------------------------------------------ modules */
function activeModule() {
  return modules.get(state.activeModuleId) || null;
}

function defaultSettingValue(key, def) {
  const defs = def || {};
  let value = defs.defaultValue;
  // Hi-Res is often not ready on the free workers. Start at Lossless (16-bit) instead.
  if (key === 'quality' && value === 'HI_RES_LOSSLESS' && Array.isArray(defs.options) && defs.options.some((o) => o.value === 'LOSSLESS')) {
    value = 'LOSSLESS';
  }
  return value;
}

function getModuleSettings(moduleId) {
  const entry = modules.get(moduleId);
  const defs = (entry && entry.info.settings) || {};
  const stored = state.moduleSettings[moduleId] || {};
  const values = {};
  for (const key of Object.keys(defs)) {
    const def = defs[key] || {};
    values[key] = stored[key] !== undefined ? stored[key] : defaultSettingValue(key, def);
  }
  for (const key of Object.keys(stored)) if (values[key] === undefined) values[key] = stored[key];
  return values;
}

function setModuleSetting(moduleId, key, value) {
  state.moduleSettings[moduleId] = Object.assign({}, state.moduleSettings[moduleId] || {}, { [key]: value });
  save('moduleSettings');
  save('searchCache');
}

function contextFor(moduleId, track, qualityOverride) {
  const settings = getModuleSettings(moduleId);
  if (qualityOverride) settings.quality = qualityOverride;
  return buildContext(settings, track);
}

async function addModuleFromText(text, meta = {}, cachedCode) {
  const loaded = cachedCode
    ? loadModuleCode(cachedCode, { fetch: moduleFetch })
    : await loadModule(text, { fetch: moduleFetch });
  if (modules.has(loaded.info.id)) {
    const existing = modules.get(loaded.info.id);
    if (existing.builtin && meta.source === 'builtin') {
      // Built-in module: refresh in place.
    }
  }
  const entry = {
    info: loaded.info,
    module: loaded.module,
    code: loaded.code,
    source: meta.source || 'url',
    url: meta.url || '',
    builtin: Boolean(meta.builtin),
  };
  modules.set(loaded.info.id, entry);
  if (!meta.builtin) {
    state.userModules = state.userModules.filter((m) => m.info.id !== loaded.info.id);
    state.userModules.push({ info: loaded.info, code: loaded.code, url: entry.url, source: entry.source });
    save('userModules');
  }
  return entry;
}

function textSig(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return s.length + ':' + h.toString(36);
}

// Built-in modules are encrypted. Decode them once and keep the decoded code,
// so the next start does not repeat the slow decode.
async function addBuiltinModule(file, text) {
  const key = 'builtin:' + file;
  const sig = textSig(text);
  let code = null;
  try {
    const rec = await moduleCodeGet(key);
    if (rec && rec.sig === sig && typeof rec.code === 'string') code = rec.code;
  } catch (e) { /* ignore */ }
  if (!code) {
    code = await normalizeModuleSource(text);
    try { await moduleCodePut({ key, sig, code }); } catch (e) { /* ignore */ }
  }
  return addModuleFromText(text, { source: 'builtin', builtin: true }, code);
}

async function bootModules() {
  const tasks = [];

  // Built-in 8spine modules: Ash Baby (Tidal/Apple) and YouTube Music Direct.
  for (const file of BUILTIN_FILES) {
    tasks.push(
      fetch('./modules/' + file, { cache: 'force-cache' })
        .then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then((text) => addBuiltinModule(file, text))
        .catch((err) => {
          bootError = 'Built-in module did not load: ' + ((err && err.message) || err);
        })
    );
  }

  // Modules installed by the user earlier.
  for (const saved of state.userModules.slice()) {
    tasks.push(
      loadModule(saved.code, { fetch: moduleFetch })
        .then((loaded) => {
          const entry = { info: loaded.info, module: loaded.module, code: loaded.code, source: saved.source || 'url', url: saved.url || '', builtin: false };
          modules.set(loaded.info.id, entry);
        })
        .catch(() => {
          state.userModules = state.userModules.filter((m) => m !== saved);
          save('userModules');
        })
    );
  }

  await Promise.all(tasks);

  // Built-ins always stay built in, even if an older copy was saved as a user module.
  for (const id of BUILTIN_IDS) {
    const entry = modules.get(id);
    if (entry) {
      entry.builtin = true;
      entry.source = 'builtin';
      entry.url = '';
    }
  }
  if (state.userModules.some((m) => BUILTIN_IDS.has(m.info.id))) {
    state.userModules = state.userModules.filter((m) => !BUILTIN_IDS.has(m.info.id));
    save('userModules');
  }

  booting = false;
  if (!modules.has(state.activeModuleId)) {
    const first = modules.keys().next().value;
    state.activeModuleId = first || null;
    save('activeModuleId');
  }
  updateSourcePill();
  renderLibrary();
  renderSettings();
  if (activeTab === 'search') renderSearch();
}

function setActiveModule(id) {
  if (!modules.has(id)) return;
  state.activeModuleId = id;
  save('activeModuleId');
  clearStreamCache();
  updateSourcePill();
  renderLibrary();
  renderSettings();
  renderHome();
  searchState.seq++;
  searchState.results = [];
  searchState.error = null;
  searchState.loading = false;
  if (searchState.query) runSearch(searchState.query, { force: true });
  else renderSearch();
  renderNowPlaying();
}

async function removeModule(id) {
  const entry = modules.get(id);
  if (!entry || entry.builtin) return;
  modules.delete(id);
  state.userModules = state.userModules.filter((m) => m.info.id !== id);
  save('userModules');
  if (state.activeModuleId === id) {
    state.activeModuleId = modules.keys().next().value || null;
    save('activeModuleId');
  }
  updateSourcePill();
  renderLibrary();
  renderSettings();
  renderHome();
  renderNowPlaying();
  toast('Module removed');
}

function updateSourcePill() {
  const pill = $('source-pill');
  const text = $('source-pill-text');
  if (!pill || !text) return;
  const mod = activeModule();
  if (booting && !mod) {
    pill.classList.remove('off');
    text.textContent = 'Loading source…';
  } else if (mod) {
    pill.classList.remove('off');
    text.textContent = mod.info.name + (mod.info.version ? ' ' + mod.info.version : '');
  } else {
    pill.classList.add('off');
    text.textContent = 'No music source';
  }
}

function friendlyError(message) {
  const raw = String(message || 'Unknown error');
  if (/http 410|gone|shut\s*down/i.test(raw)) {
    return { main: 'This music source is offline (HTTP 410).', sub: 'Pick or install another 8spine module in Settings.', raw };
  }
  if (/host not allowed|network bridge is out of date|update worker\/cors-bridge/i.test(raw)) {
    return { main: 'Your network bridge is out of date.', sub: 'Open worker/cors-bridge.js, copy the new code into your Cloudflare Worker, then press Deploy.', raw };
  }
  if (/failed to fetch|networkerror|load failed|timed? ?out|cors/i.test(raw)) {
    if (!state.bridgeUrl) {
      return { main: 'This music API blocks browser requests (CORS).', sub: 'Add a network bridge in Settings → Network bridge, or pick another module.', raw };
    }
    return { main: 'The request did not pass.', sub: 'The module, its music API or your network bridge did not answer. Check the bridge URL and your connection.', raw };
  }
  return { main: 'The source could not answer.', sub: '', raw };
}

/* ------------------------------------------------------------------ module ranking */
const BUILTIN_FILES = ['ash-baby.8spine', 'youtube-music-direct.8spine', 'jiosaavn-direct.8spine'];
const BUILTIN_IDS = new Set(['tidals-morgk', 'youtube-music-direct', 'jiosaavn-direct']);

function moduleStats(id) {
  const st = state.moduleStats[id];
  if (!st) {
    state.moduleStats[id] = { ok: 0, fail: 0 };
    return state.moduleStats[id];
  }
  return st;
}

function recordModuleResult(id, ok) {
  const st = moduleStats(id);
  if (ok) st.ok++;
  else st.fail++;
  save('moduleStats');
}

function moduleQualityScore(info) {
  const labels = ((info && info.labels) || []).join(' ').toLowerCase();
  let s = 0;
  if (/hi-?res|hires/.test(labels)) s += 3;
  if (/lossless|flac/.test(labels)) s += 2;
  if (/multi/.test(labels)) s += 1;
  return s;
}

function moduleScore(entry) {
  const st = moduleStats(entry.info.id);
  const total = st.ok + st.fail;
  const rate = total ? st.ok / total : 0.5;
  // Quality matters most: try the highest-quality sources first, then the most reliable ones.
  return moduleQualityScore(entry.info) * 10 + rate + (entry.builtin ? 0.1 : 0);
}

// Modules in order of preference: the preferred module first, then the best ones.
function rankedModules(preferId) {
  const list = [];
  modules.forEach((entry) => {
    if (entry.module && typeof entry.module.searchTracks === 'function') list.push(entry);
  });
  list.sort((a, b) => moduleScore(b) - moduleScore(a));
  if (preferId) {
    const i = list.findIndex((e) => e.info.id === preferId);
    if (i > 0) {
      const first = list.splice(i, 1)[0];
      list.unshift(first);
    }
  }
  return list;
}

/* ------------------------------------------------------------------ track matching */
function normText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\((?:feat|ft|with)[^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function primaryArtist(name) {
  const first = String(name || '').split(/\s*(?:,|&| feat\.? | ft\.? | featuring | x |\/)\s*/i).filter(Boolean)[0];
  return (first || String(name || '')).trim();
}

// Drop a censored copy when an explicit copy of the same song is in the list.
const EXPLICIT_TAG_RE = /\s*[\(\[]\s*(?:clean|censored|explicit|dirty|parental advisory)[^\)\]]*[\)\]]|\s*[-\u2013\u2014]\s*(?:clean|censored|explicit|dirty)(?:\s+version)?\s*$/gi;
function explicitBaseTitle(title) {
  return String(title || '').toLowerCase().replace(EXPLICIT_TAG_RE, ' ').replace(/\s+/g, ' ').trim();
}
function explicitSongKey(t) {
  return explicitBaseTitle(t.title) + '|' + normText(primaryArtist(t.artist));
}
function preferExplicit(tracks) {
  const list = Array.isArray(tracks) ? tracks : [];
  const hasExplicit = new Set();
  for (const t of list) {
    if (t && t.explicit) hasExplicit.add(explicitSongKey(t));
  }
  if (!hasExplicit.size) return list;
  return list.filter((t) => t && (t.explicit || !hasExplicit.has(explicitSongKey(t))));
}

function similarity(a, b) {
  const x = normText(a);
  const y = normText(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (x.includes(y) || y.includes(x)) return 0.82;
  const xs = x.split(' ');
  const ys = y.split(' ');
  const setY = new Set(ys);
  let common = 0;
  for (const w of new Set(xs)) if (setY.has(w)) common++;
  const dice = (2 * common) / (new Set(xs).size + setY.size);
  return Math.min(0.85, dice * 0.95);
}

function pickBestMatch(track, candidates) {
  let best = null;
  let bestScore = 0;
  const wantArtist = primaryArtist(track.artist);
  for (const c of candidates) {
    const tScore = similarity(track.title, c.title);
    if (tScore < 0.6) continue;
    const aScore = similarity(wantArtist, primaryArtist(c.artist));
    if (aScore < 0.35 && tScore < 0.95) continue;
    let score = tScore * 2 + aScore;
    if (c.duration && track.duration && Math.abs(c.duration - track.duration) < 12) score += 0.3;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

function scoredMatches(track, candidates) {
  const out = [];
  const wantArtist = primaryArtist(track.artist);
  for (const c of candidates || []) {
    const tScore = similarity(track.title, c.title);
    if (tScore < 0.6) continue;
    const aScore = similarity(wantArtist, primaryArtist(c.artist));
    if (aScore < 0.35 && tScore < 0.95) continue;
    let score = tScore * 2 + aScore;
    if (c.duration && track.duration && Math.abs(c.duration - track.duration) < 12) score += 0.3;
    out.push({ c, score });
  }
  out.sort((a, b) => b.score - a.score);
  return out.map((x) => x.c);
}

/* ------------------------------------------------------------------ playback */
const streamCache = new Map();
const STREAM_TTL = 4 * 60 * 1000;
const PLAY_TTL = 15 * 60 * 1000;
function clearStreamCache() {
  streamCache.clear();
}
try { window.__clearStreamCache = clearStreamCache; } catch (e) { /* ignore */ }

/* ------------------------------------------------------------------ offline downloads */
const offlineSet = new Set();
const offlineUrls = new Map();
const downloadsInProgress = new Set();
let offlineSummaryText = '';

function isDownloaded(track) {
  return Boolean(track && offlineSet.has(trackKey(track)));
}

function offlineTrackCopy(track) {
  const copy = {};
  for (const k of Object.keys(track || {})) {
    if (k === '_localUrl' || k === '_playedBy' || k === '_play') continue;
    copy[k] = track[k];
  }
  return copy;
}

const OLD_AUDIO_CACHE = 'spotifin-audio-v1';

function registerOfflineWorker() {
  if (!('serviceWorker' in navigator)) return;
  try {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  } catch (e) { /* ignore */ }
}

// Downloads saved by an older version as opaque cache entries cannot play on
// iPhone: Safari needs byte-range answers that an opaque file cannot give.
// Remove them, so the songs can be downloaded again the right way.
async function cleanupOldOfflineAudio() {
  try {
    if (typeof caches !== 'undefined') await caches.delete(OLD_AUDIO_CACHE);
  } catch (e) { /* ignore */ }
  try {
    const records = await offlineAll();
    for (const rec of records) {
      if (rec && rec.opaque) {
        try { await offlineDelete(rec.key); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* ignore */ }
}

async function offlineStreamFor(track) {
  const key = trackKey(track);
  if (!offlineSet.has(key)) return null;
  if (offlineUrls.has(key)) return offlineUrls.get(key);
  try {
    const rec = await offlineGet(key);
    if (!rec || !rec.blob) return null;
    const url = URL.createObjectURL(rec.blob);
    offlineUrls.set(key, url);
    return url;
  } catch (e) {
    return null;
  }
}

async function initOffline() {
  await cleanupOldOfflineAudio();
  try {
    const keys = await offlineKeys();
    offlineSet.clear();
    keys.forEach((k) => offlineSet.add(k));
  } catch (e) {
    /* Offline storage is not available in this browser. */
  }
  registerOfflineWorker();
  updateOfflineSummary();
  if (activeTab === 'library') renderLibrary();
  if (currentView && currentView.type === 'downloads') refreshDownloadsView();
}

function fmtBytes(n) {
  const bytes = Number(n) || 0;
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

async function updateOfflineSummary() {
  const n = offlineSet.size;
  let text = n + (n === 1 ? ' song saved on this device' : ' songs saved on this device');
  try {
    const records = await offlineAll();
    const total = records.reduce((s, r) => s + (Number(r && r.size) || 0), 0);
    if (total) text += ' • ' + fmtBytes(total);
  } catch (e) { /* ignore */ }
  offlineSummaryText = text;
  const el = document.getElementById('offline-summary');
  if (el) el.textContent = text;
}

// Audio files often live on servers that allow <audio> playback but block
// browser fetch (no CORS). Try the direct request first, then the user's
// network bridge, then public CORS proxies.
function audioProxyCandidates(url) {
  const enc = encodeURIComponent(url);
  const out = [];
  const bridge = String(state.bridgeEnabled ? state.bridgeUrl : '').trim();
  if (bridge && /^https?:\/\//i.test(bridge)) {
    const b = bridge.replace(/\/+$/, '');
    out.push(/[?&]url=$/.test(b) || b.endsWith('=') ? b + enc : b + '/?url=' + enc);
  }
  out.push('https://proxy.corsfix.com/?' + url);
  out.push('https://api.allorigins.win/raw?url=' + enc);
  return out;
}

const BRIDGE_OLD_MESSAGE = 'Your network bridge is out of date. Open worker/cors-bridge.js, copy the new code into your Cloudflare Worker, then press Deploy.';

async function fetchAudioDirect(url) {
  const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (!res.ok) {
    let detail = '';
    try { detail = await res.text(); } catch (e) { /* ignore */ }
    const err = new Error('HTTP ' + res.status);
    err.bridgeOld = /Host not allowed/i.test(detail);
    throw err;
  }
  const blob = await res.blob();
  if (!blob || !blob.size) throw new Error('The audio file was empty.');
  return blob;
}

async function fetchAudioViaProxies(url) {
  let bridgeOld = false;
  for (const proxy of audioProxyCandidates(url)) {
    try {
      return await fetchAudioDirect(proxy);
    } catch (e) {
      if (e && e.bridgeOld) bridgeOld = true;
    }
  }
  if (bridgeOld) throw new Error(BRIDGE_OLD_MESSAGE);
  throw new Error('The audio server blocked the download. Turn on the network bridge in Settings and try again.');
}

const DOWNLOAD_QUALITY = { auto: '', low: 'LOW', high: 'HIGH', lossless: 'LOSSLESS' };

function downloadQualityHint() {
  const value = String(state.downloadQuality || 'auto');
  return DOWNLOAD_QUALITY[value] || '';
}

async function tryDownloadStream(stream) {
  if (!stream || !stream.streamUrl) return null;
  if (stream.streamType === 'hls' || /\.m3u8(\?|$)/i.test(stream.streamUrl)) return null;
  try {
    return await fetchAudioDirect(stream.streamUrl);
  } catch (e) {
    /* the server may block browser fetch; try the bridge and proxies */
  }
  try {
    return await fetchAudioViaProxies(stream.streamUrl);
  } catch (e) {
    return null;
  }
}

// If the first source blocks downloads, search the other modules for the same
// song and download a playable copy from there.
async function downloadFromOtherModules(track, qualityHint) {
  const ownId = track._m || state.activeModuleId;
  const order = rankedModules(ownId).filter((e) => e.info.id !== ownId);
  const queries = [track.title + ' ' + primaryArtist(track.artist), track.title];
  for (const entry of order) {
    if (entry.info.id === 'youtube-music-direct' && !(state.bridgeEnabled && String(state.bridgeUrl || '').trim())) continue;
    for (const q of queries) {
      let list = [];
      try {
        const res = await entry.module.searchTracks(q, 8, contextFor(entry.info.id));
        list = ((res && res.tracks) || []).map((t) => cleanTrack(t, entry.info.id)).filter(Boolean);
      } catch (e) {
        break;
      }
      const matches = scoredMatches(track, list).slice(0, 3);
      for (const match of matches) {
        try {
          const stream = await tryResolveStream(entry, match.id, match, qualityHint, true);
          const blob = await tryDownloadStream(stream);
          if (blob) return blob;
        } catch (e) {
          /* try the next match */
        }
      }
    }
  }
  return null;
}

async function downloadTrack(track) {
  if (!track || track.id === undefined || track.id === null) throw new Error('This song cannot be downloaded.');
  const key = trackKey(track);
  if (offlineSet.has(key)) return 'already';
  if (downloadsInProgress.has(key)) return 'busy';
  downloadsInProgress.add(key);
  try {
    const qualityHint = downloadQualityHint() || null;
    const stream = await player.resolver(track, { cache: false, silent: true, download: true, qualityHint });
    if (!stream || !stream.streamUrl) throw new Error('No audio stream was found.');
    if (stream.streamType === 'hls' || /\.m3u8(\?|$)/i.test(stream.streamUrl)) {
      throw new Error('This song is only a stream and cannot be saved.');
    }
    let blob = null;
    try {
      blob = await fetchAudioDirect(stream.streamUrl);
    } catch (e) {
      blob = null;
    }
    let proxyErr = null;
    if (!blob) {
      try {
        blob = await fetchAudioViaProxies(stream.streamUrl);
      } catch (e) {
        blob = null;
        proxyErr = e;
      }
    }
    if (!blob) blob = await downloadFromOtherModules(track, qualityHint);
    if (!blob) throw (proxyErr && proxyErr.message ? proxyErr : new Error('The audio server blocked the download. Turn on the network bridge in Settings and try again.'));
    await offlinePut({ key, blob, track: offlineTrackCopy(track), size: blob.size, ts: Date.now() });
    offlineSet.add(key);
    updateOfflineSummary();
    return 'saved';
  } finally {
    downloadsInProgress.delete(key);
  }
}

async function removeDownload(track) {
  const key = trackKey(track);
  try {
    await offlineDelete(key);
  } catch (e) { /* ignore */ }
  offlineSet.delete(key);
  updateOfflineSummary();
}

function afterOfflineChange() {
  if (activeTab === 'library') renderLibrary();
  if (currentView && currentView.type === 'downloads') refreshDownloadsView();
  if (!$('settings').classList.contains('hidden')) renderSettings();
}

async function downloadTracks(tracks, label) {
  const list = (tracks || []).filter((t) => t && t.id !== undefined && t.id !== null);
  if (!list.length) {
    toast('Nothing to download.');
    return;
  }
  let done = 0;
  let skipped = 0;
  let failed = 0;
  const total = list.length;
  toast('Downloading ' + total + (total === 1 ? ' song…' : ' songs…'));
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (offlineSet.has(trackKey(t))) {
      skipped++;
      continue;
    }
    try {
      await downloadTrack(t);
      done++;
    } catch (e) {
      failed++;
    }
    if (total > 1) toast('Downloading ' + (i + 1) + ' of ' + total + '…');
  }
  const parts = [];
  if (done) parts.push(done + ' downloaded');
  if (skipped) parts.push(skipped + ' already saved');
  if (failed) parts.push(failed + ' failed');
  toast((label ? label + ': ' : '') + (parts.join(' • ') || 'Download finished'));
  afterOfflineChange();
}

async function openDownloads() {
  let records = [];
  try {
    records = await offlineAll();
  } catch (e) {
    records = [];
  }
  records.sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
  const tracks = records.map((r) => r && r.track).filter(Boolean);
  currentView = { type: 'downloads', tracks };
  showOverlay($('view'));
  renderView();
}

async function refreshDownloadsView() {
  if (!currentView || currentView.type !== 'downloads') return;
  let records = [];
  try {
    records = await offlineAll();
  } catch (e) {
    records = [];
  }
  records.sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
  currentView.tracks = records.map((r) => r && r.track).filter(Boolean);
  if (currentView.tracks.length) {
    const body = $('view-body');
    const top = body ? body.scrollTop : 0;
    renderView();
    if (body) body.scrollTop = top;
  } else {
    renderView();
  }
}

async function clearAllDownloads() {
  try {
    if (typeof caches !== 'undefined') await caches.delete(OLD_AUDIO_CACHE);
  } catch (e) { /* ignore */ }
  try {
    await offlineClear();
  } catch (e) { /* ignore */ }
  offlineSet.clear();
  offlineUrls.forEach((url) => {
    try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
  });
  offlineUrls.clear();
  toast('Downloads removed');
  updateOfflineSummary();
  afterOfflineChange();
}

// Quality ladder: preferred quality first, then the next lower quality the module offers.
function qualityLadder(moduleId, preferred) {
  const entry = modules.get(moduleId);
  const defs = (entry && entry.info.settings) || {};
  const qdef = defs.quality;
  const options = qdef && Array.isArray(qdef.options) ? qdef.options.map((o) => String(o.value).toUpperCase()) : [];
  const rank = { HI_RES_LOSSLESS: 4, LOSSLESS: 3, HIGH: 2, LOW: 1 };
  const want = String(preferred || 'LOSSLESS').toUpperCase();
  const all = Array.from(new Set([want, ...options]));
  all.sort((a, b) => (rank[b] || 0) - (rank[a] || 0));
  const idx = Math.max(0, all.indexOf(want));
  // Try every quality from the preferred one downward, so a bad quality falls back to the next one.
  return all.slice(idx);
}

function isBlockedError(message) {
  return /failed to fetch|network ?error|cors|load failed/i.test(String(message || ''));
}

// Map a generic download quality to the values a module understands.
function moduleQualityValue(moduleId, want) {
  const entry = modules.get(moduleId);
  const qdef = entry && entry.info && entry.info.settings && entry.info.settings.quality;
  const options = qdef && Array.isArray(qdef.options) ? qdef.options.map((o) => String(o.value)) : [];
  if (!options.length) return want;
  const upper = options.map((o) => o.toUpperCase());
  if (upper.includes('LOW') || upper.includes('HIGH') || upper.includes('LOSSLESS')) {
    if (want === 'LOW' && upper.includes('LOW')) return 'LOW';
    if (want === 'HIGH' && upper.includes('HIGH')) return 'HIGH';
    if (want === 'LOSSLESS') {
      if (upper.includes('LOSSLESS')) return 'LOSSLESS';
      if (upper.includes('HIGH')) return 'HIGH';
    }
    return want;
  }
  const nums = options.map(Number).filter((n) => isFinite(n) && n > 0).sort((a, b) => a - b);
  if (nums.length) {
    if (want === 'LOW') return String(nums[Math.min(1, nums.length - 1)]);
    return String(nums[nums.length - 1]);
  }
  return want;
}

async function tryResolveStream(entry, trackId, track, qualityHint, download) {
  const settings = getModuleSettings(entry.info.id);
  const preferred = qualityHint ? moduleQualityValue(entry.info.id, qualityHint) : (settings.quality || 'LOSSLESS');
  const ladder = qualityLadder(entry.info.id, preferred);
  const useDownload = Boolean(download) && typeof entry.module.getTrackDownloadUrl === 'function';
  let lastErr = null;
  for (const q of ladder) {
    try {
      const res = useDownload
        ? await entry.module.getTrackDownloadUrl(trackId, q, contextFor(entry.info.id, track, q))
        : await entry.module.getTrackStreamUrl(trackId, q, contextFor(entry.info.id, track, q));
      const stream = typeof res === 'string' ? { streamUrl: res } : res || {};
      if (!stream.streamUrl && stream.downloadUrl) stream.streamUrl = stream.downloadUrl;
      if (stream.streamUrl) return stream;
      lastErr = new Error('The module returned no stream URL.');
    } catch (e) {
      lastErr = e;
      if (isBlockedError(e.message)) break;
    }
  }
  throw lastErr || new Error('The module returned no stream URL.');
}

function finishStream(track, stream, key, entry, matched) {
  const out = Object.assign({}, stream, { ts: Date.now(), _by: entry.info.id });
  streamCache.set(key, out);
  track._playedBy = entry.info.id;
  const label = stream.track && stream.track.audioQuality;
  if (label && (matched || !track.audioQuality)) track.audioQuality = label;
  if (stream.track && stream.track.albumCover && !track.albumCover) {
    track.albumCover = stream.track.albumCover;
    updateArtworkEverywhere(track);
  }
  return out;
}

// Resolve a playable stream for any track:
// 1. the module that gave the track (or the match saved from an earlier try)
// 2. the other modules, best first: search the song and play the best match
player.resolver = async (track, opts) => {
  opts = opts || {};
  const bypassCache = Boolean(opts.bypassCache);
  const download = Boolean(opts.download);
  const cacheResult = opts.cache !== false;
  const qualityHint = opts.qualityHint || null;
  const skip = new Set(opts.skip || []);
  if (track && track._localUrl) return { streamUrl: track._localUrl, ts: Date.now() };
  if (!bypassCache && track) {
    const offlineUrl = await offlineStreamFor(track);
    if (offlineUrl) return { streamUrl: offlineUrl, ts: Date.now(), offline: true };
  }
  const key = trackKey(track);
  if (!bypassCache) {
    const hit = streamCache.get(key);
    if (hit && Date.now() - hit.ts < STREAM_TTL) return hit;
  }

  const ownId = track._m || state.activeModuleId;
  const order = rankedModules(ownId).filter((e) => !skip.has(e.info.id));
  if (!order.length) throw new Error('No music source is installed.');
  let lastErr = null;

  // Saved match from an earlier try
  const saved = track._play;
  if (saved && !skip.has(saved.m) && modules.has(saved.m) && Date.now() - saved.ts < PLAY_TTL) {
    try {
      const stream = await tryResolveStream(modules.get(saved.m), saved.id, track, qualityHint, download);
      recordModuleResult(saved.m, true);
      const out = finishStream(track, stream, key, modules.get(saved.m), true);
      if (!cacheResult) streamCache.delete(key);
      return out;
    } catch (e) {
      lastErr = e;
      recordModuleResult(saved.m, false);
    }
  }

  // The module that gave the track
  let ownErr = null;
  if (!skip.has(ownId) && modules.has(ownId) && !(saved && saved.m === ownId)) {
    const own = modules.get(ownId);
    try {
      const stream = await tryResolveStream(own, track.id, track, qualityHint, download);
      recordModuleResult(ownId, true);
      track._play = { m: ownId, id: track.id, ts: Date.now() };
      const out = finishStream(track, stream, key, own, false);
      if (!cacheResult) streamCache.delete(key);
      return out;
    } catch (e) {
      ownErr = e;
      lastErr = e;
      recordModuleResult(ownId, false);
    }
  }

  // Other modules: search this song and try the best few matches, with a simpler query as backup.
  const searchQueries = [track.title + ' ' + primaryArtist(track.artist), track.title];
  for (const entry of order) {
    if (entry.info.id === ownId) continue;
    if (skip.has(entry.info.id)) continue;
    // YouTube Music needs the network bridge in the browser; skip it when none is set.
    if (entry.info.id === 'youtube-music-direct' && !String(state.bridgeUrl || '').trim()) continue;
    for (const q of searchQueries) {
      let list = [];
      try {
        const res = await entry.module.searchTracks(q, 8, contextFor(entry.info.id));
        list = ((res && res.tracks) || []).map((t) => cleanTrack(t, entry.info.id)).filter(Boolean);
      } catch (e) {
        lastErr = e;
        recordModuleResult(entry.info.id, false);
        break;
      }
      const matches = scoredMatches(track, list).slice(0, 3);
      if (!matches.length) continue;
      for (const match of matches) {
        try {
          const stream = await tryResolveStream(entry, match.id, match, qualityHint, download);
          recordModuleResult(entry.info.id, true);
          track._play = { m: entry.info.id, id: match.id, ts: Date.now() };
          if (!opts.silent) toast('Playing with ' + entry.info.name);
          const out = finishStream(track, stream, key, entry, true);
          if (!cacheResult) streamCache.delete(key);
          return out;
        } catch (e) {
          lastErr = e;
          recordModuleResult(entry.info.id, false);
        }
      }
    }
  }

  // Retry the track's own module once for short-lived errors (rate limit, timeout).
  // Skip requests blocked by the browser (CORS), those will not change in a moment.
  if (ownErr && !isBlockedError(ownErr.message)) {
    await new Promise((r) => setTimeout(r, 350));
    const own = modules.get(ownId);
    try {
      const stream = await tryResolveStream(own, track.id, track, qualityHint, download);
      recordModuleResult(ownId, true);
      track._play = { m: ownId, id: track.id, ts: Date.now() };
      const out = finishStream(track, stream, key, own, false);
      if (!cacheResult) streamCache.delete(key);
      return out;
    } catch (e) {
      lastErr = e;
    }
  }

  throw new Error('No source could play this song.' + (lastErr && lastErr.message ? ' ' + lastErr.message : ''));
};

function playList(tracks, index, label) {
  if (!tracks || !tracks.length) return;
  player.setQueue(tracks, index || 0, label || '');
}

function shufflePlayList(tracks, label) {
  if (!tracks || !tracks.length) return;
  if (!player.shuffle) player.setShuffle(true);
  playList(tracks, Math.floor(Math.random() * tracks.length), label);
}

function addRecent(track) {
  const key = trackKey(track);
  state.recents = state.recents.filter((t) => trackKey(t) !== key);
  state.recents.unshift(track);
  if (state.recents.length > 24) state.recents.length = 24;
  save('recents');
}

let lastCurrentKey = null;
let lastPlayingKey = null;
player.subscribe(() => {
  const cur = player.current;
  const key = cur ? trackKey(cur) : null;
  if (key && key !== lastCurrentKey) {
    lastCurrentKey = key;
    addRecent(cur);
    updateMediaSession();
    cacheArtwork(cur.albumCover);
    // Only redraw the screen the user is looking at.
    if (activeTab === 'home') renderHome();
    if (activeTab === 'library') renderLibrary();
    if (currentView && currentView.type === 'recents') renderView();
  }
  if (cur && player.playing) {
    lastPlayingKey = key;
    scheduleTick();
  }
  if (cur && player.error && player.error !== lastErrorShown) {
    lastErrorShown = player.error;
    toast('Playback: ' + player.error);
  }
  if (!player.error) lastErrorShown = '';
  updatePlayerUI();
  if (!player.loading) scheduleTick();
});

function updateArtworkEverywhere(track) {
  const key = trackKey(track);
  document.querySelectorAll('img[data-art-key]').forEach((img) => {
    if (img.dataset.artKey === key && !img.src) img.src = track.albumCover;
  });
  renderNowPlaying();
}

function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const t = player.current;
  if (!t) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.title,
      artist: t.artist,
      album: t.album || '',
      artwork: t.albumCover ? [{ src: t.albumCover, sizes: '512x512', type: 'image/jpeg' }] : [],
    });
    cacheArtwork(t.albumCover);
  } catch (e) {
    /* ignore */
  }
}

function setupMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const ms = navigator.mediaSession;
  const safe = (action, fn) => {
    try {
      ms.setActionHandler(action, fn);
    } catch (e) {
      /* ignore */
    }
  };
  safe('play', () => player.toggle());
  safe('pause', () => player.toggle());
  safe('previoustrack', () => player.prev());
  safe('nexttrack', () => player.nextUser());
  safe('seekto', (d) => {
    if (d && typeof d.seekTime === 'number') player.seek(d.seekTime);
  });
}

/* ------------------------------------------------------------------ likes & playlists */
function isLiked(track) {
  return Boolean(state.liked[trackKey(track)]);
}

function toggleLike(track) {
  const key = trackKey(track);
  if (state.liked[key]) {
    delete state.liked[key];
    toast('Removed from Liked Songs');
  } else {
    state.liked[key] = track;
    toast('Added to Liked Songs');
  }
  save('liked');
  refreshLikeButtons(key);
  if (currentView && currentView.type === 'liked') renderView();
  if (activeTab === 'home') renderHome();
  if (activeTab === 'library') renderLibrary();
}

function refreshLikeButtons(key) {
  const liked = Boolean(state.liked[key]);
  document.querySelectorAll('[data-act="like"]').forEach((btn) => {
    if (btn.dataset.key !== key) return;
    btn.classList.toggle('liked', liked);
    btn.innerHTML = iconHTML(liked ? 'heart-fill' : 'heart', 'sm');
  });
}

function likedTracks() {
  return Object.values(state.liked).filter(Boolean);
}

function createPlaylist(name) {
  const clean = String(name || '').trim() || 'My Playlist #' + (state.playlists.length + 1);
  const playlist = { id: 'pl-' + Date.now().toString(36), name: clean, tracks: [] };
  state.playlists.push(playlist);
  save('playlists');
  return playlist;
}

function addToPlaylist(playlistId, track) {
  const pl = state.playlists.find((p) => p.id === playlistId);
  if (!pl) return;
  if (pl.tracks.some((t) => trackKey(t) === trackKey(track))) {
    toast('Already in ' + pl.name);
    return;
  }
  pl.tracks.push(track);
  save('playlists');
  toast('Added to ' + pl.name);
  if (currentView && currentView.type === 'playlist' && currentView.playlist.id === playlistId) renderView();
  if (activeTab === 'library') renderLibrary();
}

function removeFromPlaylist(playlistId, key) {
  const pl = state.playlists.find((p) => p.id === playlistId);
  if (!pl) return;
  pl.tracks = pl.tracks.filter((t) => trackKey(t) !== key);
  save('playlists');
  if (currentView && currentView.type === 'playlist' && currentView.playlist.id === playlistId) renderView();
  if (activeTab === 'library') renderLibrary();
  toast('Removed from ' + pl.name);
}

function deletePlaylist(playlistId) {
  state.playlists = state.playlists.filter((p) => p.id !== playlistId);
  save('playlists');
  renderLibrary();
  if (activeTab === 'home') renderHome();
  toast('Playlist deleted');
}

/* ------------------------------------------------------------------ toast */
let toastTimer = null;
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ------------------------------------------------------------------ home */
function greetingText() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function renderHome() {
  const body = $('home-body');
  const recents = state.recents;
  const liked = likedTracks();
  const playlists = state.playlists;
  const srcName = (activeModule() && activeModule().info.name) || 'your module';

  let html = '';

  // Spotify-style quick tiles: playlists only, never single songs.
  const tiles = [];
  tiles.push({ act: 'openLiked', title: 'Liked Songs', cls: 'tile-liked grad', icon: 'heart-fill' });
  playlists.slice(0, 3).forEach((pl) => {
    const cover = (pl.tracks.find((t) => t.albumCover) || {}).albumCover || '';
    const hue = hashHue(pl.id + pl.name);
    tiles.push({ act: 'openPlaylist', id: pl.id, title: pl.name, cover, cls: 'grad', style: 'background:linear-gradient(135deg,hsl(' + hue + ' 55% 42%),hsl(' + ((hue + 40) % 360) + ' 60% 24%))' });
  });
  const fillers = [['Top Hits', 'top hits'], ['New Releases', 'new releases'], ['Chill Mix', 'chill'], ['Workout', 'workout'], ['Focus', 'focus'], ['Hip-Hop Hits', 'hip hop'], ['R&B Mix', 'r&b'], ['Late Night', 'late night']];
  let fi = 0;
  while (tiles.length < 8 && fi < fillers.length) {
    const [title, q] = fillers[fi++];
    const hue = (fi * 53 + 200) % 360;
    tiles.push({ act: 'quickSearch', q, title, cls: 'grad', icon: 'music', style: 'background:linear-gradient(135deg,hsl(' + hue + ' 52% 40%),hsl(' + ((hue + 45) % 360) + ' 55% 22%))' });
  }
  html += '<div class="quick-grid">';
  tiles.slice(0, 8).forEach((t) => {
    let attrs = '';
    if (t.act === 'openPlaylist') attrs = ' data-act="openPlaylist" data-id="' + esc(t.id) + '"';
    else if (t.act === 'playRecent') attrs = ' data-act="playRecent" data-idx="' + t.idx + '"';
    else if (t.act === 'quickSearch') attrs = ' data-act="quickSearch" data-q="' + esc(t.q) + '"';
    else attrs = ' data-act="' + t.act + '"';
    const thumb = t.cover
      ? '<span class="thumb"><img src="' + esc(t.cover) + '" alt="" loading="lazy" decoding="async"></span>'
      : '<span class="thumb ' + (t.cls || 'grad') + '" style="' + (t.style || '') + '">' + ic(t.icon || 'music') + '</span>';
    html += '<button class="quick-tile"' + attrs + '>' + thumb + '<span class="t">' + esc(t.title) + '</span></button>';
  });
  html += '</div>';

  if (!recents.length && !liked.length && !playlists.length) {
    html += '<div class="section"><div class="mod-card"><div class="mod-name">Find your first song</div><p class="hint">SpotiFin searches for music with 8spine modules. Open Search, type a song or an artist, and tap a result to play it.</p><div style="margin-top:12px"><button class="btn green small" data-act="goSearch">' + ic('search', 'sm') + ' Search music</button></div></div></div>';
  }

  // New and trending shelf.
  html += '<div class="section"><div class="trend-label">New and trending in</div><h2 class="trend-title">Trap soul</h2><div class="hrow">';
  const trending = [['Trap Soul', 'trap soul'], ['R&B', 'r&b'], ['Pop', 'pop hits'], ['Hip-Hop', 'hip hop'], ['Chill', 'chill'], ['Late Night', 'late night']];
  trending.forEach(([label, q], i) => {
    const hue = (i * 47 + 260) % 360;
    html += '<button class="card genre-card" data-act="quickSearch" data-q="' + esc(q) + '"><div class="art" style="background:linear-gradient(135deg,hsl(' + hue + ' 55% 35%),hsl(' + ((hue + 40) % 360) + ' 60% 18%))">' + esc(label) + '</div><div class="name">' + esc(label) + '</div><div class="sub">Playlist</div></button>';
  });
  html += '</div></div>';

  if (playlists.length) {
    html += '<div class="section"><div class="section-head"><h2>Your playlists</h2></div><div class="hrow">';
    playlists.forEach((pl) => {
      html += '<button class="card" data-act="openPlaylist" data-id="' + esc(pl.id) + '">' + playlistArt(pl, 'art') + '<div class="name">' + esc(pl.name) + '</div><div class="sub">' + pl.tracks.length + (pl.tracks.length === 1 ? ' song' : ' songs') + '</div></button>';
    });
    html += '</div></div>';
  }

  setHTML(body, html);
}

function hashHue(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
  return h;
}

function playlistArt(pl, cls) {
  const first = pl.tracks.find((t) => t.albumCover);
  if (first) return artHTML(first.albumCover, cls);
  const hue = hashHue(pl.id + pl.name);
  return '<div class="' + cls + ' grad" style="background:linear-gradient(135deg,hsl(' + hue + ' 55% 42%),hsl(' + ((hue + 40) % 360) + ' 60% 24%))">' + ic('music') + '</div>';
}

/* ------------------------------------------------------------------ search */
const SEARCH_TTL = 5 * 60 * 1000;
const searchState = { query: '', results: [], total: 0, loading: false, error: null, seq: 0, sourceId: null, sourceName: '', note: '', albums: [], artists: [], groups: null };
let searchTimer = null;

function onSearchInput() {
  const input = $('search-input');
  const value = input.value;
  const clear = $('search-clear');
  if (value) clear.classList.remove('hidden');
  else clear.classList.add('hidden');
  clearTimeout(searchTimer);
  if (!value.trim()) {
    searchState.query = '';
    searchState.results = [];
    searchState.error = null;
    searchState.loading = false;
    searchState.seq++;
    renderSearch();
    return;
  }
  searchTimer = setTimeout(() => runSearch(value), 320);
}

// Group search tracks into albums and artists for the result shelves.
function buildSearchGroups(tracks) {
  const albums = new Map();
  const artists = new Map();
  for (const t of tracks) {
    if (t.album && !/^unknown album$/i.test(t.album)) {
      const k = t.albumId ? 'id:' + t.albumId : 'n:' + normText(t.album) + '|' + normText(primaryArtist(t.artist));
      if (!albums.has(k)) {
        albums.set(k, { key: k, id: t.albumId || null, title: t.album, artist: primaryArtist(t.artist), cover: t.albumCover || '', tracks: [] });
      }
      const g = albums.get(k);
      if (!g.cover && t.albumCover) g.cover = t.albumCover;
      g.tracks.push(t);
    }
    const name = primaryArtist(t.artist);
    if (name && !/^unknown artist$/i.test(name)) {
      const k = 'a:' + normText(name);
      if (!artists.has(k)) {
        artists.set(k, { key: k, id: t.artistId || null, name, cover: '', tracks: [] });
      }
      const g = artists.get(k);
      g.tracks.push(t);
    }
  }
  searchState.groups = { albums, artists };
  searchState.albums = Array.from(albums.values()).slice(0, 12);
  searchState.artists = Array.from(artists.values()).slice(0, 12);
}

function applySearchResult(seq, tracks, total, entry, failures, isFresh) {
  if (seq !== searchState.seq) return;
  tracks = preferExplicit(tracks);
  searchState.results = tracks;
  searchState.total = total;
  searchState.loading = false;
  searchState.error = null;
  searchState.sourceId = entry.info.id;
  searchState.sourceName = entry.info.name;
  const preferred = state.activeModuleId;
  if (entry.info.id !== preferred && failures && failures.length) {
    searchState.note = failures.map((f) => f.entry.info.name + ' did not answer (' + f.message + ')').join(' · ') + '. Using ' + entry.info.name + '.';
  } else {
    searchState.note = '';
  }
  buildSearchGroups(tracks);
  if (isFresh) toast(entry.info.id !== preferred ? 'Results from ' + entry.info.name : tracks.length + ' results');
  renderSearch();
}

// Search with automatic fallback: the active module first, then the best other module.
async function runSearch(query, opts = {}) {
  const q = String(query || '').trim();
  if (!q) return;
  searchState.query = q;
  const seq = ++searchState.seq;
  const preferred = state.activeModuleId;
  const order = rankedModules(preferred);
  if (!order.length) {
    searchState.loading = false;
    searchState.error = booting ? null : 'No music source is installed.';
    searchState.results = [];
    searchState.albums = [];
    searchState.artists = [];
    searchState.groups = null;
    renderSearch();
    return;
  }

  if (!opts.force) {
    for (const entry of order) {
      const cached = cacheGet(entry.info.id + '|' + q.toLowerCase(), SEARCH_TTL);
      if (cached && cached.tracks && cached.tracks.length) {
        applySearchResult(seq, cached.tracks, cached.total || cached.tracks.length, entry, null, false);
        return;
      }
    }
  }

  searchState.loading = true;
  searchState.error = null;
  searchState.note = '';
  if (!opts.keepResults) {
    searchState.results = [];
    searchState.albums = [];
    searchState.artists = [];
    searchState.groups = null;
  }
  renderSearch();

  const failures = [];
  let empty = null;
  for (const entry of order) {
    try {
      const res = await entry.module.searchTracks(q, 25, contextFor(entry.info.id));
      if (seq !== searchState.seq) return;
      const raw = res && Array.isArray(res.tracks) ? res.tracks : [];
      const tracks = raw.map((t) => cleanTrack(t, entry.info.id)).filter(Boolean);
      recordModuleResult(entry.info.id, true);
      if (tracks.length) {
        const total = (res && Number(res.total)) || tracks.length;
        cachePut(entry.info.id + '|' + q.toLowerCase(), { tracks, total }, SEARCH_TTL);
        rememberSearch(q);
        applySearchResult(seq, tracks, total, entry, failures, true);
        return;
      }
      if (!empty) empty = { entry, tracks };
    } catch (err) {
      if (seq !== searchState.seq) return;
      recordModuleResult(entry.info.id, false);
      failures.push({ entry, message: (err && err.message) || String(err) });
    }
  }
  if (seq !== searchState.seq) return;
  searchState.loading = false;
  if (empty) {
    applySearchResult(seq, [], 0, empty.entry, null, false);
    searchState.note = failures.length ? failures.map((f) => f.entry.info.name + ' did not answer (' + f.message + ')').join(' · ') : '';
    renderSearch();
    return;
  }
  searchState.results = [];
  searchState.albums = [];
  searchState.artists = [];
  searchState.groups = null;
  searchState.error = failures.length ? failures[0].message : 'No music source could answer.';
  searchState.note = failures.length > 1 ? failures.map((f) => f.entry.info.name + ' (' + f.message + ')').join(' · ') : '';
  renderSearch();
}

function rememberSearch(q) {
  const clean = q.trim();
  if (!clean) return;
  state.searches = [clean, ...state.searches.filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
  save('searches');
}

function renderSearch() {
  const body = $('search-body');
  if (!searchState.query) {
    renderSearchBrowseInto(body);
    return;
  }
  if (searchState.loading) {
    let html = '';
    for (let i = 0; i < 6; i++) {
      html += '<div class="skel"><div class="b b1"></div><div style="flex:1"><div class="b b2"></div><div class="b b3"></div></div></div>';
    }
    setHTML(body, html);
    return;
  }
  if (searchState.error) {
    const info = friendlyError(searchState.error);
    setHTML(
      body,
      '<div class="status"><b>' + esc(info.main) + '</b>' + esc(info.sub) +
        '<div style="margin-top:8px;font-size:11px;color:#777;word-break:break-word">' + esc(info.note || info.raw) + '</div>' +
        '<div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
        '<button class="btn ghost small" data-act="retrySearch">Try again</button>' +
        '<button class="btn green small" data-act="openLibrary">Music sources</button></div></div>'
    );
    return;
  }
  const tracks = searchState.results;
  if (!tracks.length) {
    setHTML(body, '<div class="status"><b>No results for “' + esc(searchState.query) + '”</b>' + (searchState.note ? esc(searchState.note) : 'Try a different spelling or name.') + '</div>');
    return;
  }
  const groups = searchState.groups || { albums: new Map(), artists: new Map() };
  const listId = registerList(tracks, 'Search: ' + searchState.query);
  let html = '';
  if (searchState.note) html += '<p class="hint" style="margin:6px 0 0">' + esc(searchState.note) + '</p>';

  // One flat list like the Spotify search photo: each album and artist row sits next to its songs.
  const shownAlbums = new Set();
  const shownArtists = new Set();
  let artistRows = 0;
  tracks.forEach((t, i) => {
    if (t.album && !/^unknown album$/i.test(t.album)) {
      const ak = t.albumId ? 'id:' + t.albumId : 'n:' + normText(t.album) + '|' + normText(primaryArtist(t.artist));
      const a = groups.albums.get(ak);
      if (a && !shownAlbums.has(ak)) {
        shownAlbums.add(ak);
        html += '<div class="srow" data-act="openAlbumGroup" data-key="' + esc(a.key) + '" role="button" tabindex="0">' +
          artHTML(a.cover, 'srow-art') +
          '<div class="srow-info"><div class="srow-title">' + esc(a.title) + '</div>' +
          '<div class="srow-sub"><span>Album · ' + esc(a.artist) + '</span></div></div>' +
          '<div class="srow-side"><span class="srow-ic">' + ic('plus-circle-o') + '</span></div></div>';
      }
    }
    html += searchSongRowHTML(t, i, listId);
    if (artistRows < 3) {
      const name = primaryArtist(t.artist);
      if (name && !/^unknown artist$/i.test(name)) {
        const ar = groups.artists.get('a:' + normText(name));
        if (ar && !shownArtists.has(ar.key)) {
          shownArtists.add(ar.key);
          artistRows++;
          html += '<div class="srow" data-act="openArtistGroup" data-key="' + esc(ar.key) + '" role="button" tabindex="0">' +
            artistAvatarHTML(ar.name, 'srow-art round') +
            '<div class="srow-info"><div class="srow-title">' + esc(ar.name) + '</div>' +
            '<div class="srow-sub"><span>Artist</span></div></div>' +
            '<div class="srow-side"><span class="srow-ic">' + ic('plus-circle-o') + '</span></div></div>';
        }
      }
    }
  });
  setHTML(body, html);
}

function searchSongRowHTML(t, idx, listId) {
  const key = trackKey(t);
  const liked = isLiked(t);
  const current = player.current && trackKey(player.current) === key;
  return (
    '<div class="srow' + (current ? ' current' : '') + '" data-act="play" data-list="' + listId + '" data-idx="' + idx + '" role="button" tabindex="0">' +
    artHTML(t.albumCover, 'srow-art') +
    '<div class="srow-info"><div class="srow-title">' + esc(t.title) + '</div>' +
    '<div class="srow-sub">' + (t.explicit ? '<span class="badge">E</span>' : '') + '<span>Song · ' + esc(t.artist || '') + '</span></div></div>' +
    '<div class="srow-side">' +
    '<button class="srow-ic" data-act="more" data-key="' + esc(key) + '" aria-label="More options">' + ic('more') + '</button>' +
    (liked
      ? '<button class="save-check" data-act="like" data-key="' + esc(key) + '" aria-label="Liked">' + ic('check', 'sm') + '</button>'
      : '<button class="srow-ic" data-act="like" data-key="' + esc(key) + '" aria-label="Save to Liked Songs">' + ic('plus-circle-o') + '</button>') +
    '</div></div>'
  );
}

function renderSearchBrowseInto(body) {
  setHTML(body, '<div class="search-empty"><b>Play what you love</b><span>Search for artists, songs, playlists, podcasts or audiobooks.</span></div>');
}

function goSearch(query) {
  const input = $('search-input');
  input.value = query;
  $('search-clear').classList.remove('hidden');
  switchTab('search');
  runSearch(query);
}

function trackRowHTML(t, idx, listId, opts = {}) {
  const key = trackKey(t);
  const liked = isLiked(t);
  const current = player.current && trackKey(player.current) === key;
  const num = opts.number != null ? '<span class="num">' + opts.number + '</span>' : '';
  const showArt = opts.art !== false;
  const showAlbum = opts.album !== false;
  const subText = opts.sub != null ? opts.sub : (showAlbum && t.album ? t.artist + ' · ' + t.album : t.artist);
  const sub = (t.explicit ? '<span class="badge">E</span>' : '') + '<span>' + esc(subText) + '</span>';
  return (
    '<div class="track-row' + (current ? ' current' : '') + '" data-act="play" data-list="' + listId + '" data-idx="' + idx + '" role="button" tabindex="0">' +
    num +
    (showArt ? artHTML(t.albumCover, 'track-art') : '') +
    '<div class="track-info"><div class="track-title">' + esc(t.title) + '</div>' +
    '<div class="track-sub">' + sub + '</div></div>' +
    '<div class="track-side">' +
    (offlineSet.has(key) ? '<span class="track-offline" aria-label="Downloaded"><span class="ic sm" data-icon="download"></span></span>' : '') +
    '<button class="save-check' + (liked ? ' liked' : '') + '" data-act="like" data-key="' + esc(key) + '" aria-label="Like"><span class="ic sm" data-icon="check"></span></button>' +
    '<button class="icon-btn" data-act="more" data-key="' + esc(key) + '" aria-label="More options"><span class="ic sm" data-icon="more"></span></button>' +
    '</div></div>'
  );
}

/* ------------------------------------------------------------------ library */
function renderLibrary() {
  const body = $('library-body');
  let html = '';

  const likedCount = likedTracks().length;
  html += '<div class="lib-tile" data-act="openLiked" role="button" tabindex="0">' +
    '<div class="art grad">' + ic('heart-fill') + '</div>' +
    '<div><div class="name">Liked Songs</div><div class="sub">Playlist · ' + likedCount + (likedCount === 1 ? ' song' : ' songs') + '</div></div></div>';

  if (state.recents.length) {
    html += '<div class="lib-tile" data-act="openRecents" role="button" tabindex="0">' +
      '<div class="art recent">' + ic('clock') + '</div>' +
      '<div><div class="name">Recently played</div><div class="sub">Playlist · ' + state.recents.length + (state.recents.length === 1 ? ' song' : ' songs') + '</div></div></div>';
  }

  const dlCount = offlineSet.size;
  html += '<div class="lib-tile" data-act="openDownloads" role="button" tabindex="0">' +
    '<div class="art grad" style="background:linear-gradient(135deg,#145a37,#1ed760)">' + ic('download') + '</div>' +
    '<div><div class="name">Downloaded</div><div class="sub">Playlist · ' + dlCount + (dlCount === 1 ? ' song' : ' songs') + ' • Available offline</div></div></div>';

  state.playlists.forEach((pl) => {
    html += '<div class="lib-tile" data-act="openPlaylist" data-id="' + esc(pl.id) + '" role="button" tabindex="0">' +
      playlistArt(pl, 'art') +
      '<div><div class="name">' + esc(pl.name) + '</div><div class="sub">Playlist · ' + pl.tracks.length + (pl.tracks.length === 1 ? ' song' : ' songs') + '</div></div></div>';
  });

  setHTML(body, html);
}

/* ------------------------------------------------------------------ settings */
function renderSettings() {
  const body = $('settings-body');
  if (!body) return;
  let html = '';
  html += '<div class="section" style="margin-top:0"><div class="section-head"><h2>Music source</h2></div>' +
    '<p class="hint" style="margin:-4px 0 10px">SpotiFin tries the active module first. If it fails, the best other module is used for search and playback.</p>';
  if (bootError) html += '<div class="mod-err">' + esc(bootError) + '</div>';

  const mod = activeModule();
  if (mod) {
    const info = mod.info;
    html += '<div class="mod-card"><div class="mod-top">' +
      '<div class="mod-logo">' + esc(info.name.slice(0, 1).toUpperCase()) + '</div>' +
      '<div style="flex:1;min-width:0"><div class="mod-name">' + esc(info.name) + '</div>' +
      '<div class="mod-sub">' + (info.version ? 'v' + esc(info.version) : '') + (info.author ? (info.version ? ' · ' : '') + 'by ' + esc(info.author) : '') + '</div></div>' +
      '</div>';
    if (info.labels.length) {
      html += '<div class="mod-labels">' + info.labels.map((l) => '<span class="label">' + esc(l) + '</span>').join('') + '</div>';
    }
    if (info.description) html += '<p class="hint">' + esc(info.description) + '</p>';

    // Module-defined settings (for example audio quality)
    const defs = info.settings || {};
    const values = getModuleSettings(info.id);
    const keys = Object.keys(defs);
    if (keys.length) {
      html += '<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:4px">';
      keys.forEach((key) => {
        const def = defs[key] || {};
        const value = (values && values[key] != null) ? values[key] : (def.defaultValue != null ? def.defaultValue : '');
        if (Array.isArray(def.options)) {
          html += '<div class="setting-row"><div><div class="lbl">' + esc(def.label || key) + '</div>' +
            (def.description ? '<div class="desc">' + esc(def.description) + '</div>' : '') + '</div>' +
            '<select data-setting="' + esc(key) + '" data-module="' + esc(info.id) + '">' +
            def.options.map((o) => '<option value="' + esc(o.value) + '"' + (String(o.value) === String(value) ? ' selected' : '') + '>' + esc(o.label || o.value) + '</option>').join('') +
            '</select></div>';
        } else {
          html += '<div class="setting-row"><div><div class="lbl">' + esc(def.label || key) + '</div>' +
            (def.description ? '<div class="desc">' + esc(def.description) + '</div>' : '') + '</div>' +
            '<input type="text" data-setting="' + esc(key) + '" data-module="' + esc(info.id) + '" value="' + esc(value) + '" placeholder="' + esc(def.placeholder || '') + '" style="width:180px"></div>';
        }
      });
      html += '</div>';
    }
    html += '</div>';
  } else if (!booting) {
    html += '<div class="status" style="padding:16px 8px"><b>No music source is installed</b>Add an 8spine module below.</div>';
  } else {
    html += '<div class="skel" style="padding:14px 0"><div class="b b1"></div><div style="flex:1"><div class="b b2"></div><div class="b b3"></div></div></div>';
  }

  // Installed modules
  if (modules.size > 0) {
    html += '<div class="mod-card"><div class="mod-sub" style="margin-bottom:2px;font-weight:700;color:#fff;font-size:13px">Installed modules</div>';
    modules.forEach((entry) => {
      const info = entry.info;
      const on = info.id === state.activeModuleId;
      html += '<div class="mod-row" data-act="selectModule" data-id="' + esc(info.id) + '" role="button" tabindex="0">' +
        '<span class="radio' + (on ? ' on' : '') + '" aria-hidden="true"></span>' +
        '<div class="grow"><div class="name" style="font-size:14px;font-weight:700">' + esc(info.name) + '</div>' +
        '<div class="mod-sub">' + (info.version ? 'v' + esc(info.version) + ' · ' : '') + (entry.builtin ? 'built in' : (entry.source === 'file' ? 'from file' : 'from URL')) + '</div></div>';
      if (!entry.builtin) {
        html += '<button class="icon-btn" data-act="removeModule" data-id="' + esc(info.id) + '" aria-label="Remove module">' + ic('trash', 'sm') + '</button>';
      }
      html += '</div>';
    });
    html += '</div>';
  }

  // Add a module
  html += '<div class="mod-card"><div class="mod-name" style="font-size:14px">Add a module</div>' +
    '<p class="hint">Paste a link to an <code>.8spine</code> module, or pick a module file from this device.</p>' +
    '<div class="field"><input id="module-url" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://…/module.8spine">' +
    '<button class="btn green small" data-act="addModuleUrl" id="btn-add-module">Add</button></div>' +
    '<div style="margin-top:10px"><button class="btn ghost small" data-act="addModuleFile">' + ic('upload', 'sm') + ' Choose file</button></div>' +
    '<input id="module-file" type="file" accept=".8spine,.txt,.js,text/plain,application/javascript" class="hidden">' +
    (moduleAddError ? '<div class="mod-err">' + esc(moduleAddError) + '</div>' : '') +
    '<p class="hint">Modules run in this browser. A module works only if its music API allows browser requests (CORS).</p></div>';

  // Network bridge (for modules whose API blocks browser requests, such as YouTube Music)
  html += '<div class="mod-card"><div class="setting-row"><div><div class="mod-name" style="font-size:14px">Network bridge <span class="label">OPTIONAL</span></div><div class="desc">Use a deployed bridge for YouTube Music.</div></div>' +
    '<button class="btn small ' + (state.bridgeEnabled ? 'green' : 'ghost') + '" data-act="toggleBridge">' + (state.bridgeEnabled ? 'On' : 'Off') + '</button></div>' +
    '<p class="hint">YouTube Music blocks direct browser requests. If a module fails with a CORS error, deploy the bridge in <code>worker/cors-bridge.js</code> and paste its URL here. If you already have a bridge, copy the new bridge code into your Cloudflare Worker and press Deploy again, or downloads from Tidal will fail.</p>' +
    '<div class="field"><input id="bridge-url" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://your-bridge.workers.dev" value="' + esc(state.bridgeUrl || '') + '">' +
    '<button class="btn green small" data-act="saveBridge">Save</button></div>' +
    (state.bridgeUrl ? '<div style="margin-top:10px;display:flex;align-items:center;gap:10px"><span class="label">' + (state.bridgeEnabled ? 'ACTIVE' : 'SAVED') + '</span><span class="mod-sub" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">' + esc(state.bridgeUrl) + '</span><button class="btn ghost small" data-act="clearBridge">Remove</button></div>' : '') +
    '</div>';

  html += '</div>';

  // Offline downloads
  const dlSummary = offlineSummaryText || (offlineSet.size + (offlineSet.size === 1 ? ' song saved on this device' : ' songs saved on this device'));
  const dq = String(state.downloadQuality || 'auto');
  const dqOptions = [
    ['auto', 'Best available'],
    ['high', 'High (320 kbps)'],
    ['low', 'Data saver (low)'],
    ['lossless', 'Lossless (largest)'],
  ];
  html += '<div class="mod-card"><div class="mod-name" style="font-size:14px">Offline downloads</div>' +
    '<div class="setting-row"><div><div class="lbl">Download quality</div><div class="desc">Used for new downloads.</div></div>' +
    '<select id="download-quality">' +
    dqOptions.map((o) => '<option value="' + o[0] + '"' + (o[0] === dq ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
    '</select></div>' +
    '<p class="hint" id="offline-summary">' + esc(dlSummary) + '</p>' +
    '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
    '<button class="btn ghost small" data-act="openDownloadsFromSettings">View downloads</button>' +
    (offlineSet.size ? '<button class="btn ghost small" data-act="clearDownloads">Remove all</button>' : '') +
    '</div>' +
    '<p class="hint">Downloaded songs stay on this device and play without internet. Use the ⋯ menu on a song, or the download button on an album, to save songs. Downloads use space on this device.</p></div>';
  setHTML(body, html);
  updateOfflineSummary();
}

function saveBridge() {
  const input = $('bridge-url');
  const value = ((input && input.value) || '').trim();
  if (value && !/^https?:\/\//i.test(value)) {
    moduleAddError = 'The bridge URL must start with https://';
    renderSettings();
    return;
  }
  state.bridgeUrl = value;
  if (value) state.bridgeEnabled = true;
  save('bridgeUrl');
  save('bridgeEnabled');
  clearStreamCache();
  toast(value ? 'Network bridge saved' : 'Network bridge removed');
  renderSettings();
}

async function addModuleFromUrl() {
  const input = $('module-url');
  const url = (input && input.value || '').trim();
  if (!url) return;
  moduleAddError = '';
  const btn = $('btn-add-module');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Adding…';
  }
  try {
    const res = await fetch(url, { cache: 'force-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    const entry = await addModuleFromText(text, { source: 'url', url });
    state.activeModuleId = entry.info.id;
    save('activeModuleId');
    clearStreamCache();
    moduleAddError = '';
    toast('Added ' + entry.info.name);
    updateSourcePill();
    renderSettings();
    renderHome();
  } catch (err) {
    moduleAddError = 'Could not add this module: ' + ((err && err.message) || err);
    renderSettings();
  }
}

async function addModuleFromFile(file) {
  if (!file) return;
  moduleAddError = '';
  try {
    const text = await file.text();
    const entry = await addModuleFromText(text, { source: 'file', url: '' });
    state.activeModuleId = entry.info.id;
    save('activeModuleId');
    clearStreamCache();
    toast('Added ' + entry.info.name);
    updateSourcePill();
    renderSettings();
    renderHome();
  } catch (err) {
    moduleAddError = 'Could not add this module: ' + ((err && err.message) || err);
    renderSettings();
  }
}

/* ------------------------------------------------------------------ detail view */
let currentView = null;
let viewToken = 0;
let viewStack = [];

function showOverlay(el) {
  el.classList.remove('hidden');
  el.classList.add('enter');
  el.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.remove('enter'));
  });
}

function hideOverlay(el) {
  el.classList.add('enter');
  el.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    if (el.classList.contains('enter')) el.classList.add('hidden');
  }, 300);
}

// Save the current detail view so the Back arrow can return to it.
function rememberView() {
  const el = $('view');
  if (!currentView || !el || el.classList.contains('hidden') || el.classList.contains('enter')) return;
  viewStack.push({ view: currentView, scrollTop: $('view-body').scrollTop || 0 });
  if (viewStack.length > 20) viewStack.shift();
}

function openView(type) {
  currentView = { type, loading: false, error: null };
  showOverlay($('view'));
  renderView();
}

function openLiked() {
  currentView = { type: 'liked' };
  showOverlay($('view'));
  renderView();
}

function openRecents() {
  currentView = { type: 'recents' };
  showOverlay($('view'));
  renderView();
}

function openPlaylist(id) {
  const pl = state.playlists.find((p) => p.id === id);
  if (!pl) return;
  currentView = { type: 'playlist', playlist: pl };
  showOverlay($('view'));
  renderView();
  if (pl.tracks.some((t) => typeof t.id === 'string' && t.id.indexOf('spotify:track:') === 0 && !t.coverLocked && (t._imported || !t.album))) {
    refreshImportedCovers(pl).then((n) => {
      if (n > 0 && currentView && currentView.type === 'playlist' && currentView.playlist === pl) {
        const body = $('view-body');
        const top = body.scrollTop;
        renderView();
        body.scrollTop = top;
      }
    });
  }
}

function openGroupView(groupType, data) {
  currentView = {
    type: 'group',
    groupType,
    title: data.title || data.name || '',
    subtitle: data.subtitle || data.artist || '',
    cover: data.cover || '',
    releaseDate: data.releaseDate || '',
    tracks: preferExplicit(data.tracks || []),
  };
  showOverlay($('view'));
  renderView();
}

function openArtistGroup(group) {
  currentView = {
    type: 'group',
    groupType: 'artist',
    title: group.name,
    subtitle: 'Artist',
    cover: group.cover || '',
    tracks: group.tracks || [],
    releases: null,
    releasesLoading: true,
    releasesError: null,
    releaseFilter: 'all',
    following: false,
  };
  showOverlay($('view'));
  renderView();
  loadArtistReleases(group.name, currentView);
}

// Merge album editions that are the same release (Deluxe, Explicit, Remaster, copies from other stores).
function albumEditionBase(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/\s*[\(\[][^\)\]]*(deluxe|explicit|clean|remaster|edition|version|expanded|anniversary|bonus|international|special|complete|original|alternate|collector|director|video|remix|instrumental|acoustic|live)[^\)\]]*[\)\]]/g, ' ')
    .replace(/\s*[-–—]\s*(single|ep)$/i, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function albumEditionKey(title) {
  const m = String(title || '').match(/[-–—]\s*(single|ep)$/i);
  return albumEditionBase(title) + '|' + (m ? m[1].toLowerCase() : '');
}

function albumPlainName(title) {
  return String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

async function fetchItunesArtistAlbums(artist) {
  const name = String(artist || '').trim();
  const mapAlbum = (r) => ({
    id: String(r.collectionId),
    title: r.collectionName || 'Unknown',
    artist: r.artistName || name,
    cover: String(r.artworkUrl100 || '').replace('100x100', '600x600'),
    releaseDate: r.releaseDate || '',
    trackCount: Number(r.trackCount || 0),
  });
  let list = [];
  // Find the artist ID first so the lookup returns every album, including older releases.
  try {
    const res = await fetch('https://itunes.apple.com/search?term=' + encodeURIComponent(name) + '&entity=musicArtist&limit=10');
    if (res.ok) {
      const data = await res.json();
      const artists = (data.results || []).filter((r) => r.wrapperType === 'artist');
      const pick = artists.find((r) => String(r.artistName || '').toLowerCase() === name.toLowerCase()) || artists[0];
      if (pick && pick.artistId) {
        const look = await fetch('https://itunes.apple.com/lookup?id=' + encodeURIComponent(pick.artistId) + '&entity=album&limit=200');
        if (look.ok) {
          const ld = await look.json();
          list = (ld.results || []).filter((r) => r.wrapperType === 'collection').map(mapAlbum);
        }
      }
    }
  } catch (e) {
    // Fall back to the album search below.
  }
  if (!list.length) {
    const res = await fetch('https://itunes.apple.com/search?term=' + encodeURIComponent(name) + '&entity=album&limit=200');
    if (!res.ok) throw new Error('iTunes search failed');
    const data = await res.json();
    list = (data.results || []).filter((r) => r.wrapperType === 'collection').map(mapAlbum);
  }
  const exact = list.filter((a) => String(a.artist).toLowerCase() === name.toLowerCase());
  if (exact.length) list = exact;
  const seenIds = new Set();
  list = list.filter((a) => {
    if (seenIds.has(a.id)) return false;
    seenIds.add(a.id);
    return true;
  });
  // Keep one entry per release: prefer the standard title, then the fullest track list.
  const byEdition = new Map();
  for (const a of list) {
    const key = albumEditionKey(a.title) || 'id:' + a.id;
    const prev = byEdition.get(key);
    if (!prev) {
      byEdition.set(key, a);
      continue;
    }
    const aPlain = albumPlainName(a.title) === albumEditionBase(a.title);
    const pPlain = albumPlainName(prev.title) === albumEditionBase(prev.title);
    const better = (aPlain && !pPlain) ||
      (aPlain === pPlain && (a.trackCount > prev.trackCount ||
        (a.trackCount === prev.trackCount && new Date(a.releaseDate || 0) < new Date(prev.releaseDate || 0))));
    if (better) byEdition.set(key, a);
  }
  list = Array.from(byEdition.values());
  list.sort((a, b) => new Date(b.releaseDate || 0) - new Date(a.releaseDate || 0));
  return list;
}

function albumReleaseType(album) {
  const t = String(album.title || '').toLowerCase();
  if (t.includes(' - single') || album.trackCount === 1) return 'single';
  if (t.includes(' - ep') || t.includes(' ep')) return 'ep';
  if (t.includes('compilation') || t.includes('greatest hits') || t.includes('best of')) return 'compilation';
  return 'album';
}

function releaseAttrs(a) {
  return ' data-act="openItunesAlbum" data-id="' + esc(a.id) + '" data-title="' + esc(a.title) + '" data-artist="' + esc(a.artist) + '" data-cover="' + esc(a.cover) + '"';
}

function releaseTypeLabel(a) {
  const t = albumReleaseType(a);
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function renderArtistReleases(cv) {
  if (cv.releasesLoading) return '<div class="status"><div class="spinner"></div>Loading releases…</div>';
  if (cv.releasesError) return '<div class="status">Could not load releases.</div>';
  const rels = cv.releases || [];
  if (!rels.length) return '';
  const filter = cv.releaseFilter || 'all';
  const filtered = filter === 'all' ? rels : rels.filter((a) => albumReleaseType(a) === filter);
  let html = '<div class="section" style="margin-top:24px"><div class="section-head"><h2>Popular releases</h2><button data-act="openDiscography">Show all</button></div>';
  html += '<div class="releases-filters" style="margin:0;padding:8px 0 10px">';
  [['all', 'All'], ['album', 'Albums'], ['single', 'Singles'], ['ep', 'EPs'], ['compilation', 'Compilations']].forEach(([key, label]) => {
    html += '<button class="filter-pill' + (filter === key ? ' active' : '') + '" data-act="filterReleases" data-filter="' + key + '">' + label + '</button>';
  });
  html += '</div>';
  const items = filtered.slice(0, 4);
  items.forEach((a, i) => {
    html += '<button class="release-card"' + releaseAttrs(a) + '>' +
      artHTML(a.cover, 'release-cover') +
      '<div class="release-info">' +
      (i === 0 && filter === 'all' ? '<div class="latest-label">Latest release</div>' : '') +
      '<div class="release-title">' + esc(a.title) + '</div>' +
      '<div class="release-sub">' + esc(releaseTypeLabel(a)) + ' • ' + esc(String(a.releaseDate || '').slice(0, 4)) + '</div>' +
      '</div></button>';
  });
  if (!items.length) html += '<div class="status">No releases in this filter.</div>';
  html += '<div class="see-discography-wrap"><button class="see-discography" data-act="openDiscography">See discography</button></div>';
  html += '</div>';
  return html;
}

function renderReleasesPage(cv) {
  const rels = cv.releases || [];
  const filter = cv.releaseFilter || 'all';
  const groups = { album: [], single: [], ep: [], compilation: [] };
  rels.forEach((a) => {
    const t = albumReleaseType(a);
    if (groups[t]) groups[t].push(a);
    else groups.album.push(a);
  });
  const labels = { album: 'Albums', single: 'Singles', ep: 'EPs', compilation: 'Compilations' };
  let html = '<div class="releases-filters">';
  [['all', 'All'], ['album', 'Albums'], ['single', 'Singles'], ['ep', 'EPs'], ['compilation', 'Compilations']].forEach(([key, label]) => {
    html += '<button class="filter-pill' + (filter === key ? ' active' : '') + '" data-act="filterReleases" data-filter="' + key + '">' + label + '</button>';
  });
  html += '<button class="filter-pill"><span class="ic sm" data-icon="sort"></span> Sort</button></div>';
  ['album', 'single', 'ep', 'compilation'].forEach((type) => {
    if (filter !== 'all' && filter !== type) return;
    const items = groups[type];
    if (!items.length) return;
    html += '<div class="section" style="margin-top:18px"><div class="section-head"><h2>' + labels[type] + '</h2></div>';
    items.forEach((a) => {
      html += '<button class="release-card"' + releaseAttrs(a) + '>' +
        artHTML(a.cover, 'release-cover') +
        '<div class="release-info"><div class="release-title">' + esc(a.title) + '</div><div class="release-sub">' + esc(releaseTypeLabel(a)) + ' • ' + esc(String(a.releaseDate || '').slice(0, 4)) + '</div></div></button>';
    });
    html += '</div>';
  });
  if (!html.includes('release-card')) html += '<div class="status">No releases found.</div>';
  return html;
}

function openDiscography() {
  if (!currentView || !currentView.releases) return;
  rememberView();
  currentView = { type: 'releases', title: currentView.title, cover: currentView.cover, releases: currentView.releases, releaseFilter: 'all' };
  renderView();
}

async function loadArtistReleases(artist, viewRef) {
  const token = ++viewToken;
  try {
    const releases = await fetchItunesArtistAlbums(artist);
    if (token !== viewToken || currentView !== viewRef) return;
    currentView.releases = releases;
    currentView.releasesLoading = false;
    renderView();
  } catch (err) {
    if (token !== viewToken || currentView !== viewRef) return;
    currentView.releasesError = (err && err.message) || String(err);
    currentView.releasesLoading = false;
    renderView();
  }
}

function appleAlbumIdFromTracks(tracks) {
  for (const t of tracks || []) {
    const m = String(t.url || '').match(/\/album\/[^/]*\/(\d+)/);
    if (m) return m[1];
  }
  return null;
}

async function searchItunesAlbumId(title, artist) {
  const q = encodeURIComponent(String(title || '') + ' ' + String(artist || ''));
  const res = await fetch('https://itunes.apple.com/search?term=' + q + '&entity=album&limit=5');
  if (!res.ok) throw new Error('iTunes search failed');
  const data = await res.json();
  const list = data.results || [];
  const match = list.find((r) => String(r.collectionName || '').toLowerCase() === String(title || '').toLowerCase() && (!artist || String(r.artistName || '').toLowerCase() === String(artist || '').toLowerCase())) || list[0];
  return match ? String(match.collectionId) : null;
}

async function fetchItunesAlbumTracks(albumId) {
  const res = await fetch('https://itunes.apple.com/lookup?id=' + encodeURIComponent(albumId) + '&entity=song&limit=200');
  if (!res.ok) throw new Error('iTunes lookup failed');
  const data = await res.json();
  const collection = (data.results || []).find((r) => r.wrapperType === 'collection');
  const tracks = (data.results || [])
    .filter((r) => r.wrapperType === 'track')
    .sort((a, b) => (a.discNumber || 1) - (b.discNumber || 1) || (a.trackNumber || 0) - (b.trackNumber || 0))
    .map((t) => ({
      id: 'apple:' + t.trackId,
      title: t.trackName || 'Unknown title',
      artist: t.artistName || 'Unknown artist',
      album: t.collectionName || '',
      albumId: String(t.collectionId || albumId),
      albumCover: String(t.artworkUrl100 || '').replace('100x100', '600x600'),
      duration: Math.round((t.trackTimeMillis || 0) / 1000),
      explicit: /^explicit$/i.test(String(t.trackExplicitness || '')),
      audioQuality: '',
      url: t.trackViewUrl || '',
    }));
  return { album: collection || {}, tracks: preferExplicit(tracks) };
}

async function openAlbumGroup(group) {
  const moduleId = (group.tracks && group.tracks[0] && group.tracks[0]._m) || searchState.sourceId || state.activeModuleId;
  const entry = modules.get(moduleId);
  const tracks = preferExplicit(group.tracks || []);
  const parsedId = group.id || appleAlbumIdFromTracks(tracks);
  // Ash Baby's getAlbum is a stub, so do not use it.
  const supportsAlbum = entry && typeof entry.module.getAlbum === 'function' && moduleId !== 'tidals-morgk';
  if (parsedId && supportsAlbum) {
    openAlbum(parsedId, moduleId, group);
    return;
  }
  rememberView();
  // Full album from iTunes (works for Apple Music / Ash Baby tracks).
  if (parsedId || (group.title && group.artist)) {
      currentView = { type: 'album', loading: true, moduleId };
    showOverlay($('view'));
    renderView();
    const token = ++viewToken;
    try {
      let aid = parsedId;
      if (!aid) aid = await searchItunesAlbumId(group.title, group.artist);
      if (!aid) throw new Error('Album not found.');
      const { album, tracks: full } = await fetchItunesAlbumTracks(aid);
      if (token !== viewToken) return;
      if (!full.length) throw new Error('The album has no tracks.');
      const cleaned = full.map((t) => ({ ...t, _m: moduleId }));
      openGroupView('album', {
        title: (album && album.collectionName) || group.title,
        artist: (album && album.artistName) || group.artist,
        cover: (album && album.artworkUrl100) ? String(album.artworkUrl100).replace('100x100', '600x600') : group.cover,
        releaseDate: (album && album.releaseDate) || '',
        tracks: cleaned,
      });
      return;
    } catch (err) {
      if (token !== viewToken) return;
      // Fall back to the songs found in search.
    }
  }
  openGroupView('album', { title: group.title, artist: group.artist, cover: group.cover, tracks });
}

async function openAlbum(albumId, moduleId, fallbackGroup) {
  const mid = moduleId || state.activeModuleId;
  rememberView();
  const token = ++viewToken;
  const useFallback = () => {
    if (fallbackGroup && fallbackGroup.tracks && fallbackGroup.tracks.length) {
      openGroupView('album', {
        title: fallbackGroup.title,
        artist: fallbackGroup.artist,
        cover: fallbackGroup.cover,
        tracks: fallbackGroup.tracks,
      });
      return true;
    }
    return false;
  };
  currentView = { type: 'album', loading: true, moduleId: mid, albumId };
  showOverlay($('view'));
  renderView();
  const entry = modules.get(mid);
  if (!entry || typeof entry.module.getAlbum !== 'function') {
    if (useFallback()) return;
    currentView = { type: 'album', loading: false, error: entry ? entry.info.name + ' cannot list album tracks.' : 'The module for this album is not installed.' };
    renderView();
    return;
  }
  try {
    const res = await entry.module.getAlbum(albumId, contextFor(mid));
    if (token !== viewToken) return;
    const album = (res && res.album) || {};
    const tracks = preferExplicit(((res && res.tracks) || []).map((t) => cleanTrack(t, mid)).filter(Boolean));
    if (!tracks.length) throw new Error('The album has no tracks.');
    currentView = { type: 'album', loading: false, album, tracks, moduleId: mid };
    renderView();
  } catch (err) {
    if (token !== viewToken) return;
    if (useFallback()) return;
    currentView = { type: 'album', loading: false, error: (err && err.message) || String(err) };
    renderView();
  }
}

function albumActionsHTML(cover) {
  const thumb = cover
    ? '<span class="album-stack"><span class="album-stack-back"></span><img class="album-stack-front" src="' + esc(cover) + '" alt=""></span>'
    : '<span class="album-stack"><span class="album-stack-back"></span><span class="album-stack-front ph">' + ic('music', 'sm') + '</span></span>';
  return '<div class="album-actions"><div class="album-actions-left">' +
    '<button class="album-stack-btn" data-act="albumAdd" aria-label="Add to library">' + thumb + '</button>' +
    '<button class="icon-btn" data-act="albumAdd" aria-label="Add"><span class="ic" data-icon="plus-circle"></span></button>' +
    '<button class="icon-btn" data-act="albumDownload" aria-label="Download"><span class="ic" data-icon="download-circle"></span></button>' +
    '<button class="icon-btn" data-act="albumMore" aria-label="More"><span class="ic" data-icon="more"></span></button>' +
    '</div><div class="album-actions-right">' +
    '<button class="icon-btn shuffle-btn" data-act="playView" data-shuffle="1" aria-label="Shuffle">' + ic('shuffle') + '</button>' +
    '<button class="round-play" data-act="playView" data-shuffle="0" aria-label="Play">' + ic('play') + '</button>' +
    '</div></div>';
}

function albumCountText(tracks) {
  const list = tracks || [];
  if (!list.length) return '';
  const total = list.reduce((s, t) => s + (Number(t.duration) || 0), 0);
  const label = list.length + (list.length === 1 ? ' song' : ' songs');
  if (!total) return label;
  const mins = Math.round(total / 60);
  const dur = mins >= 60 ? Math.floor(mins / 60) + ' hr ' + (mins % 60) + 'min' : mins + 'min';
  return label + ' • ' + dur;
}

function renderMoreBy(cv) {
  const artist = cv.moreByArtist || '';
  const list = cv.moreBy || [];
  if (!artist || !list.length) return '';
  let html = '<div class="section album-moreby"><div class="section-head"><h2>More by ' + esc(artist) + '</h2>' +
    '<button data-act="openDiscography">Show all</button></div><div class="hrow">';
  list.forEach((a) => {
    html += '<button class="card" data-act="openItunesAlbum" data-id="' + esc(a.id) + '" data-title="' + esc(a.title) + '" data-artist="' + esc(a.artist) + '" data-cover="' + esc(a.cover) + '">' +
      artHTML(a.cover, 'art') + '<div class="name">' + esc(a.title) + '</div></button>';
  });
  return html + '</div></div>';
}

async function maybeLoadMoreBy(cv, artist) {
  if (!artist) return;
  cv.moreByArtist = artist;
  if (cv.moreBy || cv.moreByLoading) return;
  cv.moreByLoading = true;
  try {
    const albums = await fetchItunesArtistAlbums(artist);
    const base = albumEditionBase(cv.headerTitle || cv.title || '');
    cv.releases = albums;
    cv.moreBy = albums.filter((a) => albumEditionBase(a.title) !== base).slice(0, 12);
  } catch (e) {
    cv.moreBy = [];
  }
  cv.moreByLoading = false;
  if (currentView === cv) {
    const body = $('view-body');
    const top = body.scrollTop;
    renderView();
    body.scrollTop = top;
    updateViewHeader();
  }
}

const ROW_CHUNK = 100;

function loadMoreRowsIfNeeded() {
  const cv = currentView;
  const st = cv && cv._rowState;
  if (!st) return;
  const body = $('view-body');
  if (!body) return;
  if (body.scrollTop + body.clientHeight < body.scrollHeight - 900) return;
  appendMoreRows(cv);
}

function appendMoreRows(cv) {
  const st = cv && cv._rowState;
  if (!st) return;
  const body = $('view-body');
  if (!body) return;
  const end = Math.min(st.tracks.length, st.next + ROW_CHUNK);
  const rows = [];
  for (let i = st.next; i < end; i++) {
    rows.push(st.opts
      ? trackRowHTML(st.tracks[i], i, st.listId, st.opts)
      : trackRowHTML(st.tracks[i], i, st.listId, { number: i + 1, art: true, album: true }));
  }
  const anchor = $('view-rows-more');
  if (anchor) anchor.insertAdjacentHTML('beforebegin', rows.join(''));
  else body.insertAdjacentHTML('beforeend', rows.join(''));
  fillIcons(body);
  st.next = end;
  if (end >= st.tracks.length && anchor) anchor.remove();
}

function onViewScroll() {
  updateViewHeader();
  loadMoreRowsIfNeeded();
}

function updateViewHeader() {
  const view = $('view');
  if (!view) return;
  if (!currentView) {
    view.classList.remove('scrolled');
    return;
  }
  const isAlbum = currentView.type === 'album' || (currentView.type === 'group' && currentView.groupType === 'album');
  if (!isAlbum || currentView.loading || currentView.error) {
    view.classList.remove('scrolled');
    return;
  }
  view.classList.toggle('scrolled', ($('view-body').scrollTop || 0) > 250);
}

function renderView() {
  const view = $('view');
  const body = $('view-body');
  const kindEl = $('view-kind');
  const cv = currentView;
  if (!cv) return;
  cv._rowState = null;
  const viewType = cv.type === 'group' ? cv.groupType : cv.type;
  view.dataset.view = viewType;

  if (cv.loading) {
    kindEl.textContent = 'ALBUM';
    $('view-title').textContent = '';
    view.classList.remove('scrolled');
    view.classList.add('no-art');
    view.style.removeProperty('--view-art');
    setHTML(body, '<div class="status"><div class="spinner"></div>Loading album…</div>');
    return;
  }
  if (cv.error) {
    kindEl.textContent = 'ALBUM';
    $('view-title').textContent = '';
    view.classList.remove('scrolled');
    setHTML(body, '<div class="status"><b>Could not open this album</b>' + esc(cv.error) + '</div>');
    return;
  }

  let hero = '';
  let tracks = [];
  let label = '';
  let backdrop = '';

  if (cv.type === 'liked') {
    tracks = likedTracks();
    kindEl.textContent = 'PLAYLIST';
    hero = '<div class="view-hero"><div class="hero-art grad">' + ic('heart-fill') + '</div><h2>Liked Songs</h2><div class="meta">' + tracks.length + (tracks.length === 1 ? ' song' : ' songs') + '</div></div>';
    label = 'Liked Songs';
  } else if (cv.type === 'recents') {
    tracks = state.recents;
    kindEl.textContent = 'PLAYLIST';
    hero = '<div class="view-hero"><div class="hero-art grad" style="background:linear-gradient(135deg,#1d6f4a,#2fd17c)">' + ic('clock') + '</div><h2>Recently played</h2><div class="meta">' + tracks.length + (tracks.length === 1 ? ' song' : ' songs') + '</div></div>';
    label = 'Recently played';
  } else if (cv.type === 'downloads') {
    tracks = cv.tracks || [];
    kindEl.textContent = 'PLAYLIST';
    hero = '<div class="view-hero"><div class="hero-art grad" style="background:linear-gradient(135deg,#145a37,#1ed760)">' + ic('download') + '</div><h2>Downloaded</h2><div class="meta">' + tracks.length + (tracks.length === 1 ? ' song' : ' songs') + ' • Plays without internet</div></div>';
    label = 'Downloaded';
  } else if (cv.type === 'playlist') {
    const pl = cv.playlist;
    tracks = sortPlaylistTracks(pl.tracks, cv.sort);
    kindEl.textContent = 'PLAYLIST';
    backdrop = '';
    hero = '<div class="view-hero">' + playlistArt(pl, 'hero-art') + '<h2>' + esc(pl.name) + '</h2><div class="meta">Playlist • ' + tracks.length + (tracks.length === 1 ? ' song' : ' songs') + '</div></div>';
    label = pl.name;
  } else if (cv.type === 'album') {
    const a = cv.album || {};
    tracks = cv.tracks || [];
    kindEl.textContent = 'ALBUM';
    const cover = a.albumCover || a.cover || '';
    const albumTitle = a.title || a.collectionName || 'Album';
    const albumArtist = a.artist || a.artistName || '';
    backdrop = cover;
    const dateStr = fmtDate(a.releaseDate);
    cv.title = albumTitle;
    cv.cover = cover;
    cv.headerTitle = albumTitle;
    cv.moreByArtist = albumArtist;
    hero = '<div class="album-hero">' +
      '<div class="album-art-wrap">' + artHTML(cover, 'hero-art') + '</div>' +
      '<h2 class="album-title">' + esc(albumTitle) + '</h2>' +
      '<div class="album-artist-row">' + (albumArtist ? artistAvatarHTML(albumArtist, 'album-artist-img') : '') + '<span>' + esc(albumArtist) + '</span></div>' +
      '<div class="album-meta">' + esc(['Album', dateStr].filter(Boolean).join(' • ')) + '</div>' +
      albumActionsHTML(cover) + '</div>';
    label = 'Album: ' + albumTitle;
  } else if (cv.type === 'group') {
    const isArtist = cv.groupType === 'artist';
    tracks = cv.tracks || [];
    kindEl.textContent = isArtist ? 'ARTIST' : 'ALBUM';
    if (isArtist) {
      backdrop = '';
      const followers = cv.following ? 'Following' : 'Follow';
      hero = '<div class="artist-hero"><div class="artist-hero-content"><h2>' + esc(cv.title) + '</h2><div class="artist-verified">' + iconHTML('check', 'sm') + ' Verified by Spotify</div></div></div>' +
        '<div class="artist-content">' +
        '<div class="artist-listeners">' + tracks.length + (tracks.length === 1 ? ' popular track' : ' popular tracks') + '</div>' +
        '<div class="artist-actions"><div class="artist-actions-left">' +
        artistAvatarHTML(cv.title, 'artist-thumb') +
        '<button class="follow-btn' + (cv.following ? ' following' : '') + '" data-act="followArtist">' + followers + '</button>' +
        '<button class="icon-btn" data-act="artistMore" aria-label="More"><span class="ic sm" data-icon="more"></span></button>' +
        '</div><div class="artist-actions-right">' +
        '<button class="icon-btn shuffle-btn" data-act="playView" data-shuffle="1" aria-label="Shuffle">' + ic('shuffle') + '</button>' +
        '<button class="round-play" data-act="playView" data-shuffle="0" aria-label="Play">' + ic('play') + '</button>' +
        '</div></div>' +
        '<div class="artist-tabs">' +
        '<button class="artist-tab active" data-act="artistTab" data-tab="music">Music</button>' +
        '</div></div>';
    } else {
      backdrop = cv.cover || '';
      const art = cv.cover ? artHTML(cv.cover, 'hero-art') : '<div class="hero-art grad">' + ic('music') + '</div>';
      cv.headerTitle = cv.title || 'Album';
      cv.moreByArtist = cv.subtitle || '';
      hero = '<div class="album-hero"><div class="album-art-wrap">' + art + '</div><h2 class="album-title">' + esc(cv.title) + '</h2><div class="album-artist-row">' + (cv.subtitle ? artistAvatarHTML(cv.subtitle, 'album-artist-img') : '') + '<span>' + esc(cv.subtitle || '') + '</span></div><div class="album-meta">' + esc(['Album', fmtDate(cv.releaseDate)].filter(Boolean).join(' • ')) + '</div>' +
        albumActionsHTML(cv.cover || '') + '</div>';
    }
    label = (isArtist ? 'Artist: ' : 'Album: ') + cv.title;
  } else if (cv.type === 'releases') {
    kindEl.textContent = 'RELEASES';
    backdrop = cv.cover || '';
    hero = '<div class="releases-head"><div class="releases-title">Releases <span class="ic sm" data-icon="down"></span></div><div class="releases-artist">' + artistAvatarHTML(cv.title || '', 'releases-cover') + '<b>' + esc(cv.title || '') + '</b><span> • ' + ((cv.releases || []).length) + ' releases</span></div></div>';
    label = 'Releases';
  }

  if (backdrop) {
    view.classList.remove('no-art');
    view.style.setProperty('--view-art', 'url("' + String(backdrop).replace(/"/g, '%22') + '")');
  } else {
    view.classList.add('no-art');
    view.style.removeProperty('--view-art');
  }

  const listId = registerList(tracks, label);
  cv._listId = listId;
  const isArtist = cv.type === 'group' && cv.groupType === 'artist';
  const isAlbumView = viewType === 'album';

  if (!tracks.length && cv.type !== 'releases') {
    const emptyMsg = cv.type === 'downloads'
      ? 'No downloads yet. Open the ⋯ menu on a song and choose Download.'
      : (cv.type === 'playlist' ? 'This playlist is empty. Use the ⋯ menu on any song to add it.' : (isArtist ? '' : 'Nothing here yet.'));
    setHTML(body, hero + (emptyMsg ? '<div class="status">' + emptyMsg + '</div>' : '') + (isArtist ? renderArtistReleases(cv) : ''));
    body.scrollTop = 0;
    $('view-title').textContent = isAlbumView ? (cv.headerTitle || cv.title || '') : '';
    view.classList.remove('scrolled');
    return;
  }

  let html = hero;
  if (cv.type === 'liked' || cv.type === 'recents' || cv.type === 'playlist' || cv.type === 'downloads') {
    html += '<div class="view-actions">' +
      '<button class="icon-btn" data-act="playView" data-shuffle="1" aria-label="Shuffle play">' + ic('shuffle') + '</button>' +
      '<button class="round-play" data-act="playView" data-shuffle="0" aria-label="Play">' + ic('play') + '</button></div>';
  }
  if (cv.type === 'playlist' && tracks.length) {
    const sort = cv.sort || 'original';
    const sortOpts = [['original', 'Original order'], ['title', 'Title'], ['artist', 'Artist'], ['album', 'Album']];
    html += '<div class="sort-row" role="group" aria-label="Sort playlist">' +
      '<span class="sort-label">Sort</span>' +
      sortOpts.map(([val, text]) =>
        '<button class="sort-chip' + (sort === val ? ' active' : '') + '" data-act="sortPlaylist" data-sort="' + val + '" aria-pressed="' + (sort === val) + '">' + text + '</button>'
      ).join('') + '</div>';
  }
  if (isArtist) {
    html += '<div class="section-head" style="margin:8px 0 10px"><h2>Popular</h2><button data-act="artistShowAll">Show all</button></div>';
  }
  if (tracks.length) {
    const popular = isArtist ? tracks.slice(0, 10) : tracks;
    const rowOpts = (cv.type === 'album' || (cv.type === 'group' && cv.groupType !== 'artist'))
      ? { art: false, album: false }
      : null;
    // Long lists draw the first rows now. More rows come in while you scroll.
    const first = Math.min(popular.length, ROW_CHUNK);
    for (let i = 0; i < first; i++) {
      html += rowOpts
        ? trackRowHTML(popular[i], i, listId, rowOpts)
        : trackRowHTML(popular[i], i, listId, { number: i + 1, art: true, album: true });
    }
    cv._rowState = popular.length > first ? { listId, tracks: popular, next: first, opts: rowOpts } : null;
    if (popular.length > first) html += '<div id="view-rows-more"></div>';
  }
  if (isArtist) html += renderArtistReleases(cv);
  if (cv.type === 'releases') html += renderReleasesPage(cv);
  if (isAlbumView) {
    html += '<div class="album-count">' + esc(albumCountText(tracks)) + '</div>';
    html += renderMoreBy(cv);
  }

  setHTML(body, html);
  body.scrollTop = 0;
  $('view-title').textContent = isAlbumView ? (cv.headerTitle || cv.title || '') : '';
  if (isAlbumView) maybeLoadMoreBy(cv, cv.moreByArtist || '');
  updateViewHeader();
}

function cmpPlaylistText(a, b) {
  return String(a || '').localeCompare(String(b || ''), undefined, { sensitivity: 'base', numeric: true });
}

function sortPlaylistTracks(list, mode) {
  const arr = (list || []).slice();
  const trackNo = (t) => Number(t.trackNumber) || 0;
  const discNo = (t) => Number(t.discNumber) || 1;
  if (mode === 'title') {
    arr.sort((a, b) => cmpPlaylistText(a.title, b.title) || cmpPlaylistText(a.artist, b.artist));
  } else if (mode === 'artist') {
    const artistKey = (t) => normText(primaryArtist(t.artist));
    const artistId = (t) => t.artistId || primaryArtist(t.artist).toLowerCase();
    const albumKey = (t) => (t.albumId || (t.album || '').trim().toLowerCase());
    const albumName = (t) => t.album || '\uffff';
    // Keep the album order: disc, then track number, then the order in the list.
    // Old imports have no track numbers, so their original order stays.
    const indexed = arr.map((t, i) => ({ t, i }));
    indexed.sort((A, B) => {
      const a = A.t;
      const b = B.t;
      return (
        cmpPlaylistText(artistKey(a), artistKey(b)) ||
        cmpPlaylistText(artistId(a), artistId(b)) ||
        cmpPlaylistText(albumName(a), albumName(b)) ||
        cmpPlaylistText(albumKey(a), albumKey(b)) ||
        (discNo(a) - discNo(b)) ||
        (trackNo(a) - trackNo(b)) ||
        (A.i - B.i)
      );
    });
    return indexed.map((x) => x.t);
  } else if (mode === 'album') {
    const an = (t) => t.album || '\uffff';
    const indexed = arr.map((t, i) => ({ t, i }));
    indexed.sort((A, B) => {
      const a = A.t;
      const b = B.t;
      return (
        cmpPlaylistText(an(a), an(b)) ||
        cmpPlaylistText(a.artist, b.artist) ||
        (discNo(a) - discNo(b)) ||
        (trackNo(a) - trackNo(b)) ||
        (A.i - B.i)
      );
    });
    return indexed.map((x) => x.t);
  }
  return arr;
}

function closeView() {
  viewToken++;
  const prev = viewStack.pop();
  if (prev && prev.view) {
    currentView = prev.view;
    const view = $('view');
    if (view.classList.contains('hidden') || view.classList.contains('enter')) showOverlay(view);
    renderView();
    const body = $('view-body');
    body.scrollTop = prev.scrollTop || 0;
    updateViewHeader();
    if (prev.view.type === 'group' && prev.view.groupType === 'artist' && prev.view.releasesLoading && !prev.view.releases) {
      loadArtistReleases(prev.view.title, prev.view);
    }
    return;
  }
  viewStack = [];
  $('view').classList.remove('scrolled');
  $('view-title').textContent = '';
  hideOverlay($('view'));
  currentView = null;
}

function openSettings() {
  renderSettings();
  showOverlay($('settings'));
}

function closeSettings() {
  hideOverlay($('settings'));
}

/* ------------------------------------------------------------------ now playing */
let npOpen = false;
let seekDragging = false;

function openNowPlaying() {
  if (!player.current) return;
  npOpen = true;
  renderNowPlaying();
  showOverlay($('nowplaying'));
}

function closeNowPlaying() {
  npOpen = false;
  hideOverlay($('nowplaying'));
}

function renderNowPlaying() {
  const t = player.current;
  setCover($('np-cover'), (t && t.albumCover) || '');
  $('np-title').textContent = (t && t.title) || 'Nothing playing';
  $('np-artist').textContent = t ? t.artist + (t.album ? ' · ' + t.album : '') : '';
  const entry = t ? modules.get(t._playedBy || t._m || state.activeModuleId) || activeModule() : activeModule();
  $('np-source').textContent = (entry && entry.info.name) || '—';
  const likeBtn = $('np-like');
  const liked = t && isLiked(t);
  likeBtn.classList.toggle('liked', Boolean(liked));
  likeBtn.innerHTML = iconHTML(liked ? 'heart-fill' : 'heart');
  $('np-quality').textContent = (t && t.audioQuality) || '';
  renderPlayState();
  renderShuffleRepeat();
}

function renderPlayState() {
  const playing = player.playing;
  const loading = player.loading;
  const icon = playing ? 'pause' : 'play';
  const np = $('np-play');
  np.innerHTML = iconHTML(icon);
  np.classList.toggle('loading', loading);
  np.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  $('mini-play').innerHTML = iconHTML(icon);
  $('np-error').textContent = player.error || '';
}

function renderShuffleRepeat() {
  $('np-shuffle').classList.toggle('active', player.shuffle);
  const rep = $('np-repeat');
  rep.classList.toggle('active', player.repeat !== 'off');
  rep.innerHTML = iconHTML(player.repeat === 'one' ? 'repeat-one' : 'repeat');
}

let lastRowKey;

function updatePlayerUI() {
  const t = player.current;
  $('miniplayer').classList.toggle('hidden', !t);
  if (t) {
    const cover = $('mini-cover');
    if (t.albumCover) {
      setCover(cover, t.albumCover);
    } else {
      setCover(cover, '');
    }
    $('mini-title').textContent = t.title;
    $('mini-artist').textContent = player.error ? player.error : t.artist;
    $('mini-title').style.color = player.error ? '#ff9c9c' : '';
    const miniLike = $('mini-like');
    if (miniLike) miniLike.classList.toggle('liked', Boolean(isLiked(t)));
  }
  renderPlayState();
  renderShuffleRepeat();
  if (npOpen) {
    if (t) {
      setCover($('np-cover'), t.albumCover || '');
      $('np-title').textContent = t.title;
      $('np-artist').textContent = t.artist + (t.album ? ' · ' + t.album : '');
      const likeBtn = $('np-like');
      const liked = isLiked(t);
      likeBtn.classList.toggle('liked', liked);
      likeBtn.innerHTML = iconHTML(liked ? 'heart-fill' : 'heart');
      const entry = modules.get(t._playedBy || t._m || state.activeModuleId) || activeModule();
      $('np-source').textContent = (entry && entry.info.name) || '—';
      $('np-quality').textContent = t.audioQuality || '';
    } else {
      $('np-title').textContent = 'Nothing playing';
      $('np-artist').textContent = '';
    }
    renderPlayState();
  }
  const curKey = t ? trackKey(t) : null;
  if (curKey !== lastRowKey) {
    lastRowKey = curKey;
    document.querySelectorAll('.track-row').forEach((row) => {
      const list = lists.get(row.dataset.list);
      if (!list) return;
      const track = list.tracks[Number(row.dataset.idx)];
      row.classList.toggle('current', Boolean(track && curKey && trackKey(track) === curKey));
    });
  }
  if ('mediaSession' in navigator) {
    try {
      const want = player.playing || player._wantPlay;
      navigator.mediaSession.playbackState = want ? 'playing' : 'paused';
      if (typeof navigator.mediaSession.setPositionState === 'function' && player.duration) {
        try {
          navigator.mediaSession.setPositionState({
            duration: player.duration,
            playbackRate: 1,
            position: Math.min(player.currentTime, player.duration),
          });
        } catch (e) { /* ignore */ }
      }
    } catch (e) {
      /* ignore */
    }
  }
}

let tickRaf = 0;
function scheduleTick() {
  if (!tickRaf) tickRaf = requestAnimationFrame(tick);
}

// Draw the progress bar only while something moves. When the music is paused,
// no animation frames run, so the phone stays fast and saves battery.
function tick() {
  tickRaf = 0;
  const t = player.current;
  if (t) {
    const d = player.duration;
    const cur = player.currentTime;
    const p = d > 0 ? Math.min(1, cur / d) : 0;
    $('mini-progress').style.width = (p * 100).toFixed(2) + '%';
    if (npOpen) {
      if (!seekDragging) {
        const seek = $('np-seek');
        seek.value = String(Math.round(p * 1000));
        seek.style.setProperty('--p', (p * 100).toFixed(1) + '%');
        $('np-cur').textContent = fmtTime(cur);
        $('np-dur').textContent = fmtTime(d);
      }
    }
  }
  if (player.playing || seekDragging) scheduleTick();
}

/* ------------------------------------------------------------------ sheets */
let sheetOpen = false;
let sheetHideTimer = null;

function openSheet(title, html) {
  clearTimeout(sheetHideTimer);
  $('sheet-title').textContent = title;
  setHTML($('sheet-body'), html);
  $('sheet-backdrop').classList.remove('hidden');
  const sheet = $('sheet');
  sheet.classList.remove('hidden');
  sheet.classList.add('enter');
  sheet.setAttribute('aria-hidden', 'false');
  sheetOpen = true;
  requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.remove('enter')));
}

function closeSheet() {
  if (!sheetOpen) return;
  sheetOpen = false;
  $('sheet-backdrop').classList.add('hidden');
  const sheet = $('sheet');
  sheet.classList.add('enter');
  sheet.setAttribute('aria-hidden', 'true');
  clearTimeout(sheetHideTimer);
  sheetHideTimer = setTimeout(() => {
    if (!sheetOpen) sheet.classList.add('hidden');
  }, 280);
}

function openTrackMenu(track, ctx = {}) {
  const key = trackKey(track);
  const liked = isLiked(track);
  let html = '';
  html += '<button class="sheet-item" data-sheet-act="playNext">' + ic('queue', 'sm') + '<span class="grow">Play next</span></button>';
  html += '<button class="sheet-item" data-sheet-act="addQueue">' + ic('plus', 'sm') + '<span class="grow">Add to queue</span></button>';
  html += '<button class="sheet-item" data-sheet-act="addPlaylist">' + ic('addlist', 'sm') + '<span class="grow">Add to playlist</span></button>';
  html += '<button class="sheet-item" data-sheet-act="like">' + ic(liked ? 'heart-fill' : 'heart', 'sm') + '<span class="grow">' + (liked ? 'Remove from Liked Songs' : 'Add to Liked Songs') + '</span></button>';
  if (track.id !== undefined && track.id !== null && !track._localUrl && String(track.id).indexOf('local:') !== 0) {
    const saved = isDownloaded(track);
    html += '<button class="sheet-item" data-sheet-act="' + (saved ? 'removeDownload' : 'download') + '">' + ic(saved ? 'check' : 'download', 'sm') + '<span class="grow">' + (saved ? 'Remove download' : 'Download') + '</span></button>';
  }
  if (track.albumId) {
    html += '<button class="sheet-item" data-sheet-act="album">' + ic('music', 'sm') + '<span class="grow">Go to album' + (track.album ? ' · ' + esc(track.album) : '') + '</span></button>';
  }
  if (ctx.playlistId) {
    html += '<button class="sheet-item danger" data-sheet-act="removePlaylist">' + ic('trash', 'sm') + '<span class="grow">Remove from this playlist</span></button>';
  }
  openSheet(track.title, html);
  $('sheet-body').onclick = (e) => {
    const btn = e.target.closest('[data-sheet-act]');
    if (!btn) return;
    const act = btn.dataset.sheetAct;
    closeSheet();
    if (act === 'playNext') {
      player.addToQueue(track, true);
      toast('Playing next');
    } else if (act === 'addQueue') {
      player.addToQueue(track, false);
      toast('Added to queue');
    } else if (act === 'addPlaylist') {
      openAddToPlaylist(track);
    } else if (act === 'like') {
      toggleLike(track);
    } else if (act === 'download') {
      toast('Downloading…');
      downloadTrack(track).then((res) => {
        toast(res === 'saved' ? 'Downloaded' : (res === 'already' ? 'Already downloaded' : 'Downloading…'));
        afterOfflineChange();
      }).catch((err) => {
        toast('Could not download: ' + ((err && err.message) || err));
      });
    } else if (act === 'removeDownload') {
      removeDownload(track).then(() => {
        toast('Download removed');
        afterOfflineChange();
      });
    } else if (act === 'album') {
      const fallback = { title: track.album || 'Album', artist: primaryArtist(track.artist), cover: track.albumCover || '', tracks: [track] };
      openAlbum(track.albumId, track._m || state.activeModuleId, fallback);
    } else if (act === 'removePlaylist') {
      removeFromPlaylist(ctx.playlistId, key);
    }
  };
}

function openAddToPlaylist(track) {
  let html = '';
  html += '<button class="sheet-item" data-sheet-act="new"><span class="ic" data-icon="plus"></span><span class="grow">New playlist</span></button>';
  state.playlists.forEach((pl) => {
    html += '<button class="sheet-item" data-sheet-act="add" data-id="' + esc(pl.id) + '">' + playlistArt(pl, 'art') + '<span class="grow">' + esc(pl.name) + '<span class="sub" style="display:block">' + pl.tracks.length + (pl.tracks.length === 1 ? ' song' : ' songs') + '</span></span></button>';
  });
  openSheet('Add to playlist', html);
  $('sheet-body').onclick = (e) => {
    const btn = e.target.closest('[data-sheet-act]');
    if (!btn) return;
    const act = btn.dataset.sheetAct;
    if (act === 'new') {
      openNewPlaylistPrompt(track);
      return;
    }
    if (act === 'add') {
      addToPlaylist(btn.dataset.id, track);
      closeSheet();
    }
  };
}

function openNewPlaylistPrompt(trackToAdd) {
  const html =
    '<input id="new-pl-name" class="prompt-input" type="text" maxlength="60" placeholder="Playlist name" autocomplete="off" enterkeyhint="done">' +
    '<div class="prompt-actions"><button class="btn ghost" data-sheet-act="cancel">Cancel</button><button class="btn green" data-sheet-act="create">Create</button></div>';
  openSheet('New playlist', html);
  const input = $('new-pl-name');
  setTimeout(() => input && input.focus(), 60);
  const submit = () => {
    const pl = createPlaylist(input ? input.value : '');
    if (trackToAdd) addToPlaylist(pl.id, trackToAdd);
    else {
      toast('Playlist created');
      if (activeTab === 'library') renderLibrary();
      if (activeTab === 'home') renderHome();
      openPlaylist(pl.id);
    }
    closeSheet();
  };
  $('sheet-body').onclick = (e) => {
    const btn = e.target.closest('[data-sheet-act]');
    if (!btn) return;
    if (btn.dataset.sheetAct === 'create') submit();
    else closeSheet();
  };
  input.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  };
}

function parseSpotifyPlaylistId(url) {
  const s = String(url || '').trim();
  const m = s.match(/playlist[\/:]([A-Za-z0-9]+)/i);
  if (m) return m[1];
  if (/^[A-Za-z0-9]{18,24}$/.test(s)) return s;
  return null;
}

function openImportSpotifyPrompt() {
  const html =
    '<input id="spotify-url" class="prompt-input" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://open.spotify.com/playlist/…" autocomplete="off" enterkeyhint="done">' +
    '<div class="prompt-actions"><button class="btn ghost" data-sheet-act="cancel">Cancel</button><button class="btn green" data-sheet-act="import">Import</button></div>';
  openSheet('Import from Spotify', html);
  const input = $('spotify-url');
  setTimeout(() => input && input.focus(), 60);
  const submit = async () => {
    const url = input ? input.value.trim() : '';
    if (!url) { toast('Paste a Spotify playlist link'); return; }
    closeSheet();
    await importSpotifyPlaylist(url);
  };
  $('sheet-body').onclick = (e) => {
    const btn = e.target.closest('[data-sheet-act]');
    if (!btn) return;
    if (btn.dataset.sheetAct === 'import') submit();
    else closeSheet();
  };
  if (input) {
    input.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submit();
      }
    };
  }
}

async function fetchSpotifyHtml(kind, id) {
  const target = 'https://open.spotify.com/embed/' + kind + '/' + encodeURIComponent(id);
  const enc = encodeURIComponent(target);
  const sources = [
    { url: 'https://api.allorigins.win/raw?url=' + enc },
    { url: 'https://r.jina.ai/' + target, headers: { 'X-Return-Format': 'html' } },
    { url: 'https://proxy.corsfix.com/?' + target },
  ];
  const bridge = String(state.bridgeEnabled ? state.bridgeUrl : '').trim();
  if (bridge) {
    const b = bridge.replace(/\/+$/, '');
    sources.push({ url: /[?&]url=$/.test(b) || b.endsWith('=') ? b + enc : b + '/?url=' + enc });
  }
  let lastErr = null;
  for (const src of sources) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(src.url, src.headers ? { headers: src.headers } : undefined);
        if (!res.ok) { lastErr = new Error('HTTP ' + res.status); continue; }
        const html = await res.text();
        if (html.indexOf('__NEXT_DATA__') !== -1) return html;
        lastErr = new Error('Could not read playlist data.');
      } catch (e) {
        lastErr = e;
      }
    }
  }
  throw lastErr || new Error('Could not reach Spotify.');
}

function getSpotifyNextData(html) {
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch (e) {
    return null;
  }
}

function spotifyEmbedEntity(data) {
  const pp = data && data.props && data.props.pageProps;
  return (pp && pp.state && pp.state.data && pp.state.data.entity) || null;
}

function spotifyTrackFromEntity(t, cover, uri) {
  const artists = Array.isArray(t.artists)
    ? t.artists.map((a) => a && a.name).filter(Boolean).join(', ')
    : '';
  const subtitle = String(t.subtitle || artists || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  return {
    id: t.uri || uri || ('spotify:track:' + (t.id || t.uid || '')),
    title: t.title || t.name || 'Unknown title',
    artist: subtitle || 'Unknown artist',
    album: '',
    albumId: '',
    artistId: '',
    albumCover: cover,
    trackNumber: 0,
    discNumber: 0,
    duration: Math.round((Number(t.duration) || 0) / 1000),
    explicit: Boolean(t.isExplicit),
    audioQuality: '',
    _m: '__none__',
    _imported: true,
  };
}

function spotifyIdToUri(gid) {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let n = BigInt('0x' + String(gid || ''));
  let out = '';
  do {
    out = alphabet[Number(n % 62n)] + out;
    n /= 62n;
  } while (n > 0n);
  return out.padStart(22, '0');
}

// Re-check old imported songs so each one gets its own album cover and album.
async function refreshImportedCovers(pl) {
  if (!pl || !Array.isArray(pl.tracks) || !pl.tracks.length) return 0;
  // Old imports that never had their own album cover get the cover now. All
  // tracks with the playlist cover and no album are treated as old imports.
  const pending = pl.tracks.filter((t) =>
    typeof t.id === 'string' &&
    t.id.indexOf('spotify:track:') === 0 &&
    !t.coverLocked &&
    (t._imported || !t.album));
  if (!pending.length) return 0;
  let done = 0;
  toast('Updating covers… 0/' + pending.length);
  try {
    const id = pl.sourceId;
    // A fresh embed page gives a fresh anonymous token. Old tokens expire
    // and then the song metadata request fails with 401.
    let token = '';
    const html = await fetchSpotifyHtml('playlist', id);
    const data = getSpotifyNextData(html);
    const entity = spotifyEmbedEntity(data);
    if (!entity) throw new Error('Could not read playlist data.');
    token = spotifyAccessToken(data);
    if (!token) throw new Error('Spotify did not give a token.');
    let playlist = pl;
    if (pl.id !== id) {
      const oldId = pl.id;
      playlist = createPlaylist(entity.name || pl.name || 'Imported playlist');
      playlist.sourceId = id;
      playlist.tracks = pl.tracks;
      const idx = state.playlists.findIndex((p) => p.id === oldId);
      if (idx > 0) {
        state.playlists.splice(idx, 1);
        state.playlists.unshift(playlist);
      }
      pl = playlist;
      if (currentView && currentView.type === 'playlist' && currentView.playlist && currentView.playlist.id === oldId) {
        currentView.playlist = playlist;
      }
    }
    const fallbackCover = (entity.coverArt && Array.isArray(entity.coverArt.sources) && entity.coverArt.sources[0] && entity.coverArt.sources[0].url) || '';
    let failures = 0;
    await mapLimit(pending, 6, async (t) => {
      const meta = await fetchSpotifyTrackMeta(token, t.id.split(':').pop());
      if (meta && meta.name) {
        const fresh = spotifyTrackFromMetadata(meta, fallbackCover, t.id);
        t.title = fresh.title;
        t.artist = fresh.artist;
        t.album = fresh.album;
        t.albumId = fresh.albumId;
        t.artistId = fresh.artistId;
        t.albumCover = fresh.albumCover;
        t.trackNumber = fresh.trackNumber;
        t.discNumber = fresh.discNumber;
        t.duration = fresh.duration;
        t.coverLocked = true;
        t._imported = true;
      } else {
        failures++;
      }
      done++;
      if (done % 5 === 0) toast('Updating covers… ' + done + '/' + pending.length);
    });
    save('playlists');
    toast(failures ? 'Updated ' + (done - failures) + ' covers' : 'Covers updated');
  } catch (e) {
    toast('Could not update covers: ' + ((e && e.message) || e));
  }
  return done;
}

function spotifyAccessToken(data) {
  const pp = data && data.props && data.props.pageProps;
  const paths = [
    pp && pp.state && pp.state.settings && pp.state.settings.session,
    pp && pp.settings && pp.settings.session,
    pp && pp.session,
  ];
  for (const sess of paths) {
    if (sess && sess.accessToken) return sess.accessToken;
  }
  return '';
}

async function fetchSpotifyPlaylistUris(id, token) {
  if (!token) return null;
  try {
    const res = await fetch('https://spclient.wg.spotify.com/playlist/v2/playlist/' + encodeURIComponent(id), {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const items = (data && data.contents && data.contents.items) || [];
    const uris = items.map((it) => (it && it.uri) || '').filter((u) => u.indexOf('spotify:track:') === 0);
    return uris.length ? uris : null;
  } catch (e) {
    return null;
  }
}

function spotifyIdToHex(id) {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let n = 0n;
  for (const ch of String(id || '')) {
    const v = alphabet.indexOf(ch);
    if (v < 0) return '';
    n = n * 62n + BigInt(v);
  }
  return n.toString(16).padStart(32, '0');
}

function spotifyTrackFromMetadata(m, cover, uri) {
  const artists = Array.isArray(m.artist)
    ? m.artist.map((a) => a && a.name).filter(Boolean).join(', ')
    : '';
  let albumCover = cover;
  const imgs = m.album && m.album.cover_group && m.album.cover_group.image;
  if (Array.isArray(imgs) && imgs.length) {
    const best = imgs.slice().sort((a, b) => (Number(b.width) || 0) - (Number(a.width) || 0))[0];
    if (best && best.file_id) albumCover = 'https://i.scdn.co/image/' + best.file_id;
  }
  return {
    id: uri,
    title: m.name || 'Unknown title',
    artist: artists || 'Unknown artist',
    album: (m.album && m.album.name) || '',
    albumId: (m.album && m.album.gid) || '',
    artistId: (m.artist && m.artist[0] && m.artist[0].gid) || '',
    albumCover,
    trackNumber: Number(m.number) || 0,
    discNumber: Number(m.disc_number) || 0,
    duration: Math.round((Number(m.duration) || 0) / 1000),
    explicit: Boolean(m.explicit),
    audioQuality: '',
    _m: '__none__',
    _imported: true,
  };
}

async function fetchSpotifyTrackMeta(token, trackId) {
  const hex = spotifyIdToHex(trackId);
  if (!token || !hex) return null;
  try {
    const res = await fetch('https://spclient.wg.spotify.com/metadata/4/track/' + hex + '?market=from_token', {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      try {
        out[i] = await fn(items[i], i);
      } catch (e) {
        out[i] = null;
      }
    }
  };
  const workers = [];
  for (let i = 0; i < Math.min(limit, items.length); i++) workers.push(worker());
  await Promise.all(workers);
  return out;
}

async function importSpotifyPlaylist(url) {
  const id = parseSpotifyPlaylistId(url);
  if (!id) { toast('Invalid Spotify playlist link'); return null; }
  toast('Importing playlist…');
  try {
    const html = await fetchSpotifyHtml('playlist', id);
    const data = getSpotifyNextData(html);
    const entity = spotifyEmbedEntity(data);
    if (!entity) throw new Error('Playlist not found.');
    const name = entity.name || 'Imported playlist';
    const cover = (entity.coverArt && Array.isArray(entity.coverArt.sources) && entity.coverArt.sources[0] && entity.coverArt.sources[0].url) || '';
    const embedTracks = (entity.trackList || []).map((t) => spotifyTrackFromEntity(t, cover));
    let tracks = embedTracks;

    // The embed page stops at 100 songs. Ask Spotify for the full track list,
    // then load song metadata for every song so each one gets its own album
    // cover and album name. The song metadata is the most reliable part, so
    // keep the embed tracks if the token does not work.
    const token = spotifyAccessToken(data);
    const uris = await fetchSpotifyPlaylistUris(id, token);
    if (uris && uris.length) {
      const byUri = new Map(embedTracks.map((t) => [t.id, t]));
      let done = 0;
      let metaOk = 0;
      const fetched = await mapLimit(uris, 6, async (uri) => {
        const trackId = uri.split(':').pop();
        let out = null;
        // Song metadata gives each song its own album cover and album name.
        const meta = await fetchSpotifyTrackMeta(token, trackId);
        if (meta && meta.name) {
          out = spotifyTrackFromMetadata(meta, cover, uri);
          metaOk++;
        }
        if (!out) out = byUri.get(uri) || null;
        if (out && out.albumCover && out.coverLocked !== false) out.coverLocked = true;
        if (!out) {
          try {
            const th = await fetchSpotifyHtml('track', trackId);
            const te = spotifyEmbedEntity(getSpotifyNextData(th));
            out = te ? spotifyTrackFromEntity(te, cover, uri) : null;
          } catch (e) {
            out = null;
          }
        }
        if (out && !out.albumCover) out.albumCover = cover;
        done++;
        if (uris.length > 10 && done % 5 === 0) toast('Importing playlist… ' + done + '/' + uris.length);
        return out;
      });
      tracks = fetched.filter(Boolean);
      // If song metadata did not answer, keep the embed tracks as they are
      // and let the cover refresh on open try again.
      if (!metaOk) {
        tracks = embedTracks;
      }
    }

    const pl = createPlaylist(name);
    pl.sourceId = id;
    pl.tracks = tracks;
    save('playlists');
    toast('Imported ' + tracks.length + ' songs');
    renderLibrary();
    if (activeTab === 'home') renderHome();
    openPlaylist(pl.id);
    return pl;
  } catch (err) {
    toast('Import failed: ' + ((err && err.message) || err));
    return null;
  }
}

function openQueue() {
  const up = player.upNext;
  const cur = player.current;
  let html = '';
  if (cur) {
    html += '<div class="mod-sub" style="font-weight:700;color:#fff;margin-bottom:2px">Now playing</div>';
    html += '<div class="sheet-item" style="border-bottom:0">' + artHTML(cur.albumCover, 'art') + '<span class="grow">' + esc(cur.title) + '<span class="sub" style="display:block">' + esc(cur.artist) + '</span></span></div>';
  }
  html += '<div class="mod-sub" style="font-weight:700;color:#fff;margin:10px 0 2px">Next up</div>';
  if (!up.length) {
    html += '<p class="hint">Nothing is queued after this song.</p>';
  } else {
    up.forEach((t, i) => {
      html += '<button class="sheet-item" data-sheet-act="jump" data-pos="' + (i + 1) + '">' + artHTML(t.albumCover, 'art') + '<span class="grow">' + esc(t.title) + '<span class="sub" style="display:block">' + esc(t.artist) + '</span></span></button>';
    });
  }
  openSheet('Queue', html);
  $('sheet-body').onclick = (e) => {
    const btn = e.target.closest('[data-sheet-act="jump"]');
    if (!btn) return;
    const pos = Number(btn.dataset.pos);
    const target = player.order[player.pos + pos];
    if (target !== undefined) {
      player.pos += pos;
      player.loadCurrent(true);
      closeSheet();
    }
  };
}

/* ------------------------------------------------------------------ navigation */
// Close open detail pages so the tab bar always opens the chosen tab.
function closePanelsForTab() {
  viewToken++;
  viewStack = [];
  currentView = null;
  const view = $('view');
  view.classList.remove('scrolled');
  $('view-title').textContent = '';
  if (!view.classList.contains('hidden')) hideOverlay(view);
  const settings = $('settings');
  if (settings && !settings.classList.contains('hidden')) hideOverlay(settings);
  if (sheetOpen) closeSheet();
}

function switchTab(name) {
  closePanelsForTab();
  if (name === 'create') {
    openNewPlaylistPrompt(null);
    return;
  }
  activeTab = name;
  document.querySelectorAll('.tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.tab === name));
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
  if (name === 'home') renderHome();
  if (name === 'library') renderLibrary();
  if (name === 'search') renderSearch();
}

/* ------------------------------------------------------------------ events */
function playFromList(listId, idx) {
  const list = lists.get(listId);
  if (!list) return;
  const track = list.tracks[idx];
  if (!track) return;
  const sameQueue = player.queue.length && player.queue[0] && trackKey(player.queue[0]) === trackKey(list.tracks[0]);
  if (sameQueue && player.current && trackKey(player.current) === trackKey(track)) {
    openNowPlaying();
    return;
  }
  player.setQueue(list.tracks, idx, list.label);
  openNowPlayingSoon();
}

let npTimer = null;
function openNowPlayingSoon() {
  clearTimeout(npTimer);
  npTimer = setTimeout(() => {
    if (player.current) openNowPlaying();
  }, 60);
}

function handleAction(act, el, e) {
  switch (act) {
    case 'play': {
      // Ignore when the click was on a button inside the row (handled by its own data-act).
      playFromList(el.dataset.list, Number(el.dataset.idx));
      break;
    }
    case 'like': {
      const track = findTrack(el.dataset.key);
      if (track) toggleLike(track);
      break;
    }
    case 'more': {
      const key = el.dataset.key;
      const track = findTrack(key);
      if (!track) break;
      const ctx = currentView && currentView.type === 'playlist' ? { playlistId: currentView.playlist.id } : {};
      openTrackMenu(track, ctx);
      break;
    }
    case 'openLiked':
      openLiked();
      break;
    case 'openRecents':
      openRecents();
      break;
    case 'openPlaylist':
      openPlaylist(el.dataset.id);
      break;
    case 'quickSearch':
      goSearch(el.dataset.q || '');
      break;
    case 'openAlbumGroup': {
      const g = searchState.groups && searchState.groups.albums.get(el.dataset.key);
      if (g) openAlbumGroup(g);
      break;
    }
    case 'openArtistGroup': {
      const g = searchState.groups && searchState.groups.artists.get(el.dataset.key);
      if (g) openArtistGroup(g);
      break;
    }
    case 'openItunesAlbum': {
      const g = { id: el.dataset.id, title: el.dataset.title, artist: el.dataset.artist, cover: el.dataset.cover, tracks: [] };
      openAlbumGroup(g);
      break;
    }
    case 'openDiscography': {
      openDiscography();
      break;
    }
    case 'homeFilter': {
      document.querySelectorAll('.home-filters .filter-pill').forEach((p) => p.classList.toggle('active', p === el));
      break;
    }
    case 'followArtist': {
      if (currentView && currentView.type === 'group' && currentView.groupType === 'artist') {
        currentView.following = !currentView.following;
        toast(currentView.following ? 'Following ' + currentView.title : 'Unfollowed ' + currentView.title);
        const body = $('view-body');
        const top = body.scrollTop;
        renderView();
        body.scrollTop = top;
      }
      break;
    }
    case 'artistMore': {
      if (currentView) openSheet(currentView.title || 'Artist', '<p class="hint">More artist options are not available in this app.</p>');
      break;
    }
    case 'artistShowAll':
      toast('Showing the 10 most popular tracks.');
      break;
    case 'artistTab': {
      if (el.dataset.tab !== 'music') toast(el.textContent + ' are not available in this app.');
      break;
    }
    case 'albumAdd':
      toast('Added to Your Library');
      break;
    case 'albumDownload': {
      if (!currentView) break;
      let list = [];
      let label = '';
      if (currentView._listId) {
        const l = lists.get(currentView._listId);
        if (l) {
          list = l.tracks;
          label = typeof l.label === 'string' ? l.label.replace(/^(Album|Artist): /, '') : '';
        }
      }
      if (!list.length && currentView.type === 'album') list = currentView.tracks || [];
      if (!list.length && currentView.type === 'playlist') {
        list = currentView.playlist.tracks;
        label = currentView.playlist.name;
      }
      if (!list.length && currentView.type === 'group') {
        list = currentView.tracks || [];
        label = currentView.title || '';
      }
      downloadTracks(list, label);
      break;
    }
    case 'openDownloads':
      openDownloads();
      break;
    case 'openDownloadsFromSettings':
      closeSettings();
      openDownloads();
      break;
    case 'clearDownloads':
      clearAllDownloads();
      break;
    case 'albumMore':
      openSheet('Album', '<p class="hint">Album details come from iTunes and the active music source.</p>');
      break;
    case 'sortPlaylist': {
      if (!currentView || currentView.type !== 'playlist') break;
      const body = $('view-body');
      const top = body.scrollTop;
      currentView.sort = el.dataset.sort || 'original';
      renderView();
      body.scrollTop = top;
      break;
    }
    case 'filterReleases': {
      if (!currentView) break;
      const body = $('view-body');
      const top = body.scrollTop;
      currentView.releaseFilter = el.dataset.filter || 'all';
      renderView();
      body.scrollTop = top;
      break;
    }
    case 'goSearch':
      switchTab('search');
      $('search-input').focus();
      break;
    case 'playRecent': {
      const idx = Number(el.dataset.idx);
      player.setQueue(state.recents.slice(), idx, 'Recently played');
      openNowPlayingSoon();
      break;
    }
    case 'playView': {
      if (!currentView) break;
      let tracks = null;
      let label = '';
      if (currentView._listId) {
        const list = lists.get(currentView._listId);
        if (list) {
          tracks = list.tracks;
          label = list.label;
        }
      }
      if (!tracks || !tracks.length) break;
      if (el.dataset.shuffle === '1') shufflePlayList(tracks, label);
      else {
        if (player.shuffle) player.setShuffle(false);
        playList(tracks, 0, label);
      }
      openNowPlayingSoon();
      break;
    }
    case 'retrySearch':
      runSearch(searchState.query, { force: true });
      break;
    case 'openLibrary':
      closeView();
      openSettings();
      break;
    case 'openSettings':
      openSettings();
      break;
    case 'newPlaylist':
      openNewPlaylistPrompt(null);
      break;
    case 'importSpotify':
      openImportSpotifyPrompt();
      break;
    case 'selectModule':
      setActiveModule(el.dataset.id);
      break;
    case 'removeModule': {
      e.stopPropagation();
      removeModule(el.dataset.id);
      break;
    }
    case 'addModuleUrl':
      addModuleFromUrl();
      break;
    case 'addModuleFile': {
      const file = $('module-file');
      if (file) file.click();
      break;
    }
    case 'saveBridge':
      saveBridge();
      break;
    case 'clearBridge':
      state.bridgeUrl = '';
      state.bridgeEnabled = false;
      save('bridgeUrl');
      save('bridgeEnabled');
      clearStreamCache();
      toast('Network bridge removed');
      renderSettings();
      break;
    case 'toggleBridge':
      state.bridgeEnabled = !state.bridgeEnabled;
      save('bridgeEnabled');
      clearStreamCache();
      toast(state.bridgeEnabled ? 'Network bridge on' : 'Network bridge off');
      renderSettings();
      break;
    default:
      break;
  }
}

function bindEvents() {
  // Global delegated clicks
  document.getElementById('app').addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'play' && e.target.closest('[data-act="like"],[data-act="more"]')) return;
    handleAction(act, el, e);
  });

  document.getElementById('app').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest && e.target.closest('[data-act="play"],[data-act="openLiked"],[data-act="openRecents"],[data-act="openPlaylist"],[data-act="selectModule"]');
    if (!el || e.target.closest('button')) return;
    e.preventDefault();
    handleAction(el.dataset.act, el, e);
  });

  // Tabs
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  // Search
  const searchInput = $('search-input');
  searchInput.addEventListener('input', onSearchInput);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(searchTimer);
      searchInput.blur();
      runSearch(searchInput.value, { force: true });
    }
  });
  $('search-clear').addEventListener('click', () => {
    searchInput.value = '';
    $('search-clear').classList.add('hidden');
    searchState.query = '';
    searchState.results = [];
    searchState.error = null;
    searchState.seq++;
    renderSearch();
    searchInput.focus();
  });
  $('search-cancel').addEventListener('click', () => {
    clearTimeout(searchTimer);
    searchInput.value = '';
    $('search-clear').classList.add('hidden');
    searchState.query = '';
    searchState.results = [];
    searchState.albums = [];
    searchState.artists = [];
    searchState.groups = null;
    searchState.error = null;
    searchState.loading = false;
    searchState.seq++;
    renderSearch();
    searchInput.blur();
  });
  $('btn-new-playlist').addEventListener('click', () => openNewPlaylistPrompt(null));
  $('btn-search-tab').addEventListener('click', () => switchTab('search'));

  // Module file input
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t) return;
    if (t.id === 'module-file') {
      addModuleFromFile(t.files && t.files[0]);
      t.value = '';
    } else if (t.id === 'download-quality') {
      state.downloadQuality = t.value;
      save('downloadQuality');
      toast('Download quality saved');
    } else if (t.dataset && t.dataset.setting) {
      setModuleSetting(t.dataset.module, t.dataset.setting, t.value);
      toast('Setting saved');
    }
  });

  // View overlay
  $('view-back').addEventListener('click', closeView);
  $('settings-back').addEventListener('click', closeSettings);
  $('view-body').addEventListener('scroll', onViewScroll, { passive: true });
  $('view-more').addEventListener('click', () => {
    const cv = currentView;
    if (!cv) return;
    if (cv.type === 'playlist') {
      openSheet(cv.playlist.name, '<button class="sheet-item" data-sheet-act="download">' + ic('download', 'sm') + '<span class="grow">Download playlist</span></button>' +
        '<button class="sheet-item danger" data-sheet-act="del">' + ic('trash', 'sm') + '<span class="grow">Delete playlist</span></button>');
      $('sheet-body').onclick = (e) => {
        const btn = e.target.closest('[data-sheet-act]');
        if (!btn) return;
        if (btn.dataset.sheetAct === 'download') {
          const tracks = cv.playlist.tracks.slice();
          const name = cv.playlist.name;
          closeSheet();
          downloadTracks(tracks, name);
          return;
        }
        if (btn.dataset.sheetAct !== 'del') return;
        const id = cv.playlist.id;
        closeSheet();
        closeView();
        deletePlaylist(id);
      };
    } else if (cv.type === 'liked' || cv.type === 'recents') {
      openSheet('Playlist', '<p class="hint">' + (cv.type === 'liked' ? 'Songs you liked are saved on this device.' : 'Songs you played recently on this device.') + '</p>');
    } else {
      openSheet('Album', '<p class="hint">Album details come from the active module.</p>');
    }
  });

  // Now playing
  $('np-close').addEventListener('click', closeNowPlaying);
  $('np-play').addEventListener('click', () => player.toggle());
  $('np-next').addEventListener('click', () => player.nextUser());
  $('np-prev').addEventListener('click', () => player.prev());
  $('np-shuffle').addEventListener('click', () => player.setShuffle(!player.shuffle));
  $('np-repeat').addEventListener('click', () => player.cycleRepeat());
  $('np-like').addEventListener('click', () => {
    if (player.current) toggleLike(player.current);
  });
     $('np-queue').addEventListener('click', openQueue);
   $('btn-local-files').addEventListener('click', () => $('local-file-input').click());
   $('local-file-input').addEventListener('change', (e) => {
     const files = Array.from(e.target.files || []);
     if (!files.length) return;
     const tracks = files.map((f) => ({
       id: 'local:' + f.name + ':' + f.size,
       title: f.name.replace(/\.[^.]+$/, ''),
       artist: 'Local file',
       album: '',
       albumCover: '',
       duration: 0,
       _m: null,
       _localUrl: URL.createObjectURL(f),
     }));
     player.playQueue(tracks, 0);
     e.target.value = '';
   });
  $('np-add').addEventListener('click', () => {
    if (player.current) openAddToPlaylist(player.current);
  });
  $('np-menu').addEventListener('click', () => {
    if (player.current) openTrackMenu(player.current);
  });
  $('np-source').addEventListener('click', () => {
    if (!player.current) return;
    const mid = player.current._playedBy || player.current._m || state.activeModuleId;
    if (mid) {
      setActiveModule(mid);
      toast('Music source set to ' + ((modules.get(mid) && modules.get(mid).info.name) || ''));
    }
  });

  const seek = $('np-seek');
  seek.addEventListener('input', () => {
    seekDragging = true;
    const d = player.duration;
    const p = Number(seek.value) / 1000;
    seek.style.setProperty('--p', (p * 100).toFixed(1) + '%');
    $('np-cur').textContent = fmtTime(p * d);
    scheduleTick();
  });
  const commitSeek = () => {
    if (!seekDragging) return;
    const d = player.duration;
    const p = Number(seek.value) / 1000;
    seekDragging = false;
    if (d > 0) player.seek(p * d);
  };
  seek.addEventListener('change', commitSeek);
  seek.addEventListener('touchend', () => setTimeout(commitSeek, 0));

  // Mini player
  $('mini-open').addEventListener('click', openNowPlaying);
  $('mini-play').addEventListener('click', () => player.toggle());
  $('mini-like').addEventListener('click', () => {
    if (player.current) toggleLike(player.current);
  });
  $('mini-device').addEventListener('click', () => {
    if (player.current) openQueue();
  });

  // Sheets
  $('sheet-backdrop').addEventListener('click', closeSheet);

  // Swipe down to close Now Playing / view
  let touchStartY = 0;
  let touchStartT = 0;
  let dragging = false;
  const npEl = $('nowplaying');
  const onStart = (e) => {
    if (e.touches.length !== 1) return;
    const target = e.target;
    if (target.closest('input, button')) return;
    touchStartY = e.touches[0].clientY;
    touchStartT = Date.now();
    dragging = true;
  };
  const onMove = (e) => {
    if (!dragging) return;
    const dy = e.touches[0].clientY - touchStartY;
    if (dy > 0) {
      npEl.style.transition = 'none';
      npEl.style.transform = 'translateY(' + Math.min(dy, 200) + 'px)';
    }
  };
  const onEnd = (e) => {
    if (!dragging) return;
    dragging = false;
    const dy = (e.changedTouches[0] ? e.changedTouches[0].clientY : touchStartY) - touchStartY;
    npEl.style.transition = '';
    npEl.style.transform = '';
    if (dy > 100 || (dy > 40 && Date.now() - touchStartT < 250)) closeNowPlaying();
  };
  npEl.addEventListener('touchstart', onStart, { passive: true });
  npEl.addEventListener('touchmove', onMove, { passive: true });
  npEl.addEventListener('touchend', onEnd, { passive: true });
  npEl.addEventListener('touchcancel', () => {
    dragging = false;
    npEl.style.transition = '';
    npEl.style.transform = '';
  });

  // Keyboard: space toggles playback when not typing
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (sheetOpen) closeSheet();
      else if (!$('settings').classList.contains('hidden')) closeSettings();
      else if (npOpen) closeNowPlaying();
      else if (currentView) closeView();
    }
  });

  // Pause visual updates when iOS interrupts audio
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      updatePlayerUI();
      // iOS may stall audio while the screen is off. Try to start it again
      // as soon as the app is in the foreground.
      if (player._wantPlay && player.audio.paused) {
        try { player._playWithRetry(); } catch (e) { /* ignore */ }
      }
    }
  });
  player.audio.addEventListener('pause', () => {
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'paused';
      } catch (e) {
        /* ignore */
      }
    }
  });
}

/* ------------------------------------------------------------------ boot */
function initViewportFix() {
  const apply = () => {
    const vv = window.visualViewport;
    const h = vv && vv.height ? vv.height : window.innerHeight;
    if (h) document.documentElement.style.setProperty('--app-h', Math.round(h) + 'px');
    if (window.scrollY || window.scrollX) {
      try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    }
  };
  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', () => setTimeout(apply, 120));
  window.addEventListener('scroll', apply, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', apply);
    window.visualViewport.addEventListener('scroll', apply);
  }
  document.addEventListener('focusout', () => {
    setTimeout(apply, 60);
    setTimeout(apply, 300);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) setTimeout(apply, 60);
  });
}

function boot() {
  initViewportFix();
  fillIcons(document);
  bindEvents();
  setupMediaSession();
  renderHome();
  renderLibrary();
  renderSearch();
  updateSourcePill();
  scheduleTick();
  bootModules();
  initOffline();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
