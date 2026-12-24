import { loadModule, createModuleFetch, buildContext, cleanTrack, trackKey } from './engine.js';
import { state, save, cacheGet, cachePut } from './store.js';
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
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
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

function setCover(img, url) {
  if (url) {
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

function artHTML(url, cls) {
  if (url) return '<img class="' + cls + '" src="' + esc(url) + '" alt="" loading="lazy" decoding="async" onerror="this.style.visibility=\'hidden\'">';
  return '<div class="' + cls + ' ph">' + ic('music', 'sm') + '</div>';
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

async function addModuleFromText(text, meta = {}) {
  const loaded = await loadModule(text, { fetch: moduleFetch });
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
        .then((text) => addModuleFromText(text, { source: 'builtin', builtin: true }))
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
  if (activeTab === 'search') renderSearch();
}

function setActiveModule(id) {
  if (!modules.has(id)) return;
  state.activeModuleId = id;
  save('activeModuleId');
  clearStreamCache();
  updateSourcePill();
  renderLibrary();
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
    return { main: 'This music source is offline (HTTP 410).', sub: 'Pick or install another 8spine module in Library.', raw };
  }
  if (/failed to fetch|networkerror|load failed|timed? ?out|cors/i.test(raw)) {
    if (!state.bridgeUrl) {
      return { main: 'This music API blocks browser requests (CORS).', sub: 'Add a network bridge in Library → Music source, or pick another module.', raw };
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
  return /failed to fetch|networkerror|cors|load failed/i.test(String(message || ''));
}

async function tryResolveStream(entry, trackId, track, qualityHint) {
  const settings = getModuleSettings(entry.info.id);
  const preferred = qualityHint || settings.quality || 'LOSSLESS';
  const ladder = qualityHint ? [qualityHint] : qualityLadder(entry.info.id, preferred);
  let lastErr = null;
  for (const q of ladder) {
    try {
      const res = await entry.module.getTrackStreamUrl(trackId, q, contextFor(entry.info.id, track, q));
      const stream = typeof res === 'string' ? { streamUrl: res } : res || {};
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
  const cacheResult = opts.cache !== false;
  const qualityHint = opts.qualityHint || null;
  const skip = new Set(opts.skip || []);
  if (track && track._localUrl) return { streamUrl: track._localUrl, ts: Date.now() };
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
      const stream = await tryResolveStream(modules.get(saved.m), saved.id, track, qualityHint);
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
      const stream = await tryResolveStream(own, track.id, track, qualityHint);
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
          const stream = await tryResolveStream(entry, match.id, match, qualityHint);
          recordModuleResult(entry.info.id, true);
          track._play = { m: entry.info.id, id: match.id, ts: Date.now() };
          toast('Playing with ' + entry.info.name);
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
      const stream = await tryResolveStream(own, track.id, track, qualityHint);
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
    renderHome();
    if (activeTab === 'library') renderLibrary();
    if (currentView && currentView.type === 'recents') renderView();
    if (!$('lyrics').classList.contains('hidden')) openLyrics();
  }
  if (cur && player.playing) {
    lastPlayingKey = key;
  }
  if (cur && player.error && player.error !== lastErrorShown) {
    lastErrorShown = player.error;
    toast('Playback: ' + player.error);
  }
  if (!player.error) lastErrorShown = '';
  updatePlayerUI();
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

  // Quick tiles
  html += '<div class="quick-grid">';
  html += '<button class="quick-tile" data-act="openLiked"><span class="thumb tile-liked">' + ic('heart-fill') + '</span><span class="t">Liked Songs</span></button>';
  if (recents.length) {
    html += '<button class="quick-tile" data-act="openRecents"><span class="thumb tile-recent">' + ic('clock') + '</span><span class="t">Recently played</span></button>';
  }
  playlists.slice(0, 2).forEach((pl) => {
    html += '<button class="quick-tile" data-act="openPlaylist" data-id="' + esc(pl.id) + '"><span class="thumb grad-mini">' + ic('music') + '</span><span class="t">' + esc(pl.name) + '</span></button>';
  });
  html += '</div>';

  if (!recents.length && !liked.length && !playlists.length) {
    html += '<div class="section"><div class="mod-card"><div class="mod-name">Find your first song</div><p class="hint">SpotiFin searches for music with 8spine modules. Open Search, type a song or an artist, and tap a result to play it.</p><div style="margin-top:12px"><button class="btn green small" data-act="goSearch">' + ic('search', 'sm') + ' Search music</button></div></div></div>';
  }

  if (recents.length) {
    html += '<div class="section"><div class="section-head"><h2>Jump back in</h2></div><div class="hrow">';
    recents.slice(0, 10).forEach((t, i) => {
      html += '<button class="card" data-act="playRecent" data-idx="' + i + '">' + artHTML(t.albumCover, 'art') + '<div class="name">' + esc(t.title) + '</div><div class="sub">' + esc(t.artist) + '</div></button>';
    });
    html += '</div></div>';
  }

  html += '<div class="section"><div class="section-head"><h2>Quick picks</h2><button data-act="goSearch">Search</button></div><div class="chips">';
  GENRES.forEach(([label, query]) => {
    html += '<button class="chip" data-act="quickSearch" data-q="' + esc(query) + '">' + esc(label) + '</button>';
  });
  html += '</div><p class="hint">Tap a genre to search with ' + esc(srcName) + '.</p></div>';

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
        artists.set(k, { key: k, id: t.artistId || null, name, cover: t.albumCover || '', tracks: [] });
      }
      const g = artists.get(k);
      if (!g.cover && t.albumCover) g.cover = t.albumCover;
      g.tracks.push(t);
    }
  }
  searchState.groups = { albums, artists };
  searchState.albums = Array.from(albums.values()).slice(0, 12);
  searchState.artists = Array.from(artists.values()).slice(0, 12);
}

function applySearchResult(seq, tracks, total, entry, failures, isFresh) {
  if (seq !== searchState.seq) return;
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
  const albums = searchState.albums || [];
  const artists = searchState.artists || [];
  const listId = registerList(tracks, 'Search: ' + searchState.query);
  let html = '';
  if (searchState.note) html += '<p class="hint" style="margin:8px 0 0">' + esc(searchState.note) + '</p>';

  if (albums.length) {
    html += '<div class="section" style="margin-top:14px"><div class="section-head"><h2>Albums</h2></div><div class="hrow">';
    albums.forEach((a) => {
      html += '<button class="card" data-act="openAlbumGroup" data-key="' + esc(a.key) + '">' + artHTML(a.cover, 'art') +
        '<div class="name">' + esc(a.title) + '</div><div class="sub">' + esc(a.artist) + '</div></button>';
    });
    html += '</div></div>';
  }

  if (artists.length) {
    html += '<div class="section" style="margin-top:14px"><div class="section-head"><h2>Artists</h2></div><div class="hrow">';
    artists.forEach((a) => {
      html += '<button class="card artist-card" data-act="openArtistGroup" data-key="' + esc(a.key) + '">' + artHTML(a.cover, 'art round') +
        '<div class="name" style="text-align:center">' + esc(a.name) + '</div><div class="sub" style="text-align:center">Artist</div></button>';
    });
    html += '</div></div>';
  }

  html += '<div class="section" style="margin-top:14px"><div class="section-head"><h2>Songs</h2>' +
    '<span class="hint" style="margin:0">' + esc(searchState.sourceName) + ' · ' + (searchState.total > tracks.length ? tracks.length + ' of ' + searchState.total : tracks.length) + '</span></div>';
  tracks.forEach((t, i) => {
    html += trackRowHTML(t, i, listId);
  });
  html += '</div>';
  setHTML(body, html);
}

function renderSearchBrowseInto(body) {
  let html = '';
  if (state.searches.length) {
    html += '<div class="section" style="margin-top:8px"><div class="section-head"><h2>Recent searches</h2></div><div class="chips">';
    state.searches.forEach((s) => {
      html += '<button class="chip" data-act="quickSearch" data-q="' + esc(s) + '">' + esc(s) + '</button>';
    });
    html += '</div></div>';
  }
  html += '<div class="section" style="margin-top:' + (state.searches.length ? '20' : '8') + 'px"><div class="section-head"><h2>Browse all</h2></div><div class="genre-grid">';
  GENRES.forEach(([label, query]) => {
    html += '<button class="genre-tile" data-act="quickSearch" data-q="' + esc(query) + '"><span>' + esc(label) + '</span><span class="decoy">' + ic('music') + '</span></button>';
  });
  html += '</div></div>';
  setHTML(body, html);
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
  const sub = showAlbum && t.album ? esc(t.artist) + ' · ' + esc(t.album) : esc(t.artist);
  return (
    '<div class="track-row' + (current ? ' current' : '') + '" data-act="play" data-list="' + listId + '" data-idx="' + idx + '" role="button" tabindex="0">' +
    num +
    (showArt ? artHTML(t.albumCover, 'track-art') : '') +
    '<div class="track-info"><div class="track-title">' + esc(t.title) + (t.explicit ? '<span class="badge">E</span>' : '') + '</div>' +
    '<div class="track-sub">' + sub + '</div></div>' +
    '<div class="track-side">' +
    '<button class="icon-btn' + (liked ? ' liked' : '') + '" data-act="like" data-key="' + esc(key) + '" aria-label="Like"><span class="ic sm" data-icon="' + (liked ? 'heart-fill' : 'heart') + '"></span></button>' +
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
    '<div><div class="name">Liked Songs</div><div class="sub">' + likedCount + (likedCount === 1 ? ' song' : ' songs') + '</div></div></div>';

  if (state.recents.length) {
    html += '<div class="lib-tile" data-act="openRecents" role="button" tabindex="0">' +
      '<div class="art recent">' + ic('clock') + '</div>' +
      '<div><div class="name">Recently played</div><div class="sub">' + state.recents.length + (state.recents.length === 1 ? ' song' : ' songs') + '</div></div></div>';
  }

  state.playlists.forEach((pl) => {
    html += '<div class="lib-tile" data-act="openPlaylist" data-id="' + esc(pl.id) + '" role="button" tabindex="0">' +
      playlistArt(pl, 'art') +
      '<div><div class="name">' + esc(pl.name) + '</div><div class="sub">Playlist · ' + pl.tracks.length + (pl.tracks.length === 1 ? ' song' : ' songs') + '</div></div></div>';
  });

  html += '<div class="section"><div class="section-head"><h2>Playlists</h2><button data-act="newPlaylist">+ New</button></div>' +
    '<button class="btn ghost small" data-act="newPlaylist">' + ic('plus', 'sm') + ' Create playlist</button></div>';

  // Music source manager
  html += '<div class="section"><div class="section-head"><h2>Music source</h2></div>' +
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
    '<p class="hint">YouTube Music blocks direct browser requests. If a module fails with a CORS error, deploy the small bridge in <code>worker/cors-bridge.js</code> (see README) and paste its URL here.</p>' +
    '<div class="field"><input id="bridge-url" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://your-bridge.workers.dev" value="' + esc(state.bridgeUrl || '') + '">' +
    '<button class="btn green small" data-act="saveBridge">Save</button></div>' +
    (state.bridgeUrl ? '<div style="margin-top:10px;display:flex;align-items:center;gap:10px"><span class="label">' + (state.bridgeEnabled ? 'ACTIVE' : 'SAVED') + '</span><span class="mod-sub" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">' + esc(state.bridgeUrl) + '</span><button class="btn ghost small" data-act="clearBridge">Remove</button></div>' : '') +
    '</div>';

  html += '</div>';
  setHTML(body, html);
}

function saveBridge() {
  const input = $('bridge-url');
  const value = ((input && input.value) || '').trim();
  if (value && !/^https?:\/\//i.test(value)) {
    moduleAddError = 'The bridge URL must start with https://';
    renderLibrary();
    return;
  }
  state.bridgeUrl = value;
  if (value) state.bridgeEnabled = true;
  save('bridgeUrl');
  save('bridgeEnabled');
  clearStreamCache();
  toast(value ? 'Network bridge saved' : 'Network bridge removed');
  renderLibrary();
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
    renderLibrary();
    renderHome();
  } catch (err) {
    moduleAddError = 'Could not add this module: ' + ((err && err.message) || err);
    renderLibrary();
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
    renderLibrary();
    renderHome();
  } catch (err) {
    moduleAddError = 'Could not add this module: ' + ((err && err.message) || err);
    renderLibrary();
  }
}

/* ------------------------------------------------------------------ detail view */
let currentView = null;
let viewToken = 0;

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
}

function openGroupView(groupType, data) {
  currentView = {
    type: 'group',
    groupType,
    title: data.title || data.name || '',
    subtitle: data.subtitle || data.artist || '',
    cover: data.cover || '',
    tracks: data.tracks || [],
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
  };
  showOverlay($('view'));
  renderView();
  loadArtistReleases(group.name, currentView);
}

async function fetchItunesArtistAlbums(artist) {
  const q = encodeURIComponent(String(artist || ''));
  const res = await fetch('https://itunes.apple.com/search?term=' + q + '&entity=album&limit=50');
  if (!res.ok) throw new Error('iTunes search failed');
  const data = await res.json();
  let list = (data.results || [])
    .filter((r) => r.wrapperType === 'collection')
    .map((r) => ({
      id: String(r.collectionId),
      title: r.collectionName || 'Unknown',
      artist: r.artistName || artist,
      cover: String(r.artworkUrl100 || '').replace('100x100', '600x600'),
      releaseDate: r.releaseDate || '',
      trackCount: Number(r.trackCount || 0),
    }));
  const exact = list.filter((a) => String(a.artist).toLowerCase() === String(artist).toLowerCase());
  if (exact.length) list = exact;
  const seen = new Set();
  list = list.filter((a) => {
    if (seen.has(a.id)) return false;
    seen.add(a.id);
    return true;
  });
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

function renderArtistReleases(cv) {
  if (cv.releasesLoading) return '<div class="status"><div class="spinner"></div>Loading releases…</div>';
  if (cv.releasesError) return '<div class="status">Could not load releases.</div>';
  const rels = cv.releases || [];
  if (!rels.length) return '';
  const latest = rels[0];
  const rest = rels.slice(1, 4);
  const attrs = (a) => ' data-act="openItunesAlbum" data-id="' + esc(a.id) + '" data-title="' + esc(a.title) + '" data-artist="' + esc(a.artist) + '" data-cover="' + esc(a.cover) + '"';
  const typeLabel = (a) => {
    const t = albumReleaseType(a);
    return t.charAt(0).toUpperCase() + t.slice(1);
  };
  let html = '<div class="section" style="margin-top:24px"><div class="section-head"><h2>Releases</h2></div>';
  html += '<button class="release-latest"' + attrs(latest) + '>' + artHTML(latest.cover, 'release-cover') +
    '<div class="release-info"><div class="release-title">' + esc(latest.title) + '</div><div class="release-sub">' + esc(typeLabel(latest)) + ' · ' + esc(String(latest.releaseDate || '').slice(0, 4)) + '</div></div></button>';
  if (rest.length) {
    html += '<div class="hrow" style="margin-top:12px">';
    rest.forEach((a) => {
      html += '<button class="card"' + attrs(a) + '>' + artHTML(a.cover, 'art') +
        '<div class="name">' + esc(a.title) + '</div><div class="sub">' + esc(String(a.releaseDate || '').slice(0, 4)) + '</div></button>';
    });
    html += '</div>';
  }
  html += '<div style="margin-top:14px"><button class="btn ghost" data-act="openDiscography">See discography</button></div>';
  html += '</div>';
  return html;
}

function renderReleasesPage(cv) {
  const rels = cv.releases || [];
  const groups = { album: [], single: [], ep: [], compilation: [] };
  rels.forEach((a) => {
    const t = albumReleaseType(a);
    if (groups[t]) groups[t].push(a);
    else groups.album.push(a);
  });
  const labels = { album: 'Albums', single: 'Singles', ep: 'EPs', compilation: 'Compilations' };
  let html = '';
  ['album', 'single', 'ep', 'compilation'].forEach((type) => {
    const items = groups[type];
    if (!items.length) return;
    html += '<div class="section" style="margin-top:18px"><div class="section-head"><h2>' + labels[type] + '</h2></div>';
    items.forEach((a) => {
      html += '<button class="release-card" data-act="openItunesAlbum" data-id="' + esc(a.id) + '" data-title="' + esc(a.title) + '" data-artist="' + esc(a.artist) + '" data-cover="' + esc(a.cover) + '">' +
        artHTML(a.cover, 'release-cover') +
        '<div class="release-info"><div class="release-title">' + esc(a.title) + '</div><div class="release-sub">' + esc(String(a.releaseDate || '').slice(0, 4)) + '</div></div></button>';
    });
    html += '</div>';
  });
  if (!html) html = '<div class="status">No releases found.</div>';
  return html;
}

function openDiscography() {
  if (!currentView || !currentView.releases) return;
  currentView = { type: 'releases', title: currentView.title, cover: currentView.cover, releases: currentView.releases };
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
      explicit: false,
      audioQuality: '',
      url: t.trackViewUrl || '',
    }));
  return { album: collection || {}, tracks };
}

async function openAlbumGroup(group) {
  const moduleId = (group.tracks && group.tracks[0] && group.tracks[0]._m) || searchState.sourceId || state.activeModuleId;
  const entry = modules.get(moduleId);
  const tracks = group.tracks || [];
  const parsedId = group.id || appleAlbumIdFromTracks(tracks);
  // Ash Baby's getAlbum is a stub, so do not use it.
  const supportsAlbum = entry && typeof entry.module.getAlbum === 'function' && moduleId !== 'tidals-morgk';
  if (parsedId && supportsAlbum) {
    openAlbum(parsedId, moduleId, group);
    return;
  }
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
    const tracks = ((res && res.tracks) || []).map((t) => cleanTrack(t, mid)).filter(Boolean);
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

function renderView() {
  const view = $('view');
  const body = $('view-body');
  const kindEl = $('view-kind');
  const cv = currentView;
  if (!cv) return;

  if (cv.loading) {
    kindEl.textContent = 'ALBUM';
    setHTML(body, '<div class="status"><div class="spinner"></div>Loading album…</div>');
    return;
  }
  if (cv.error) {
    kindEl.textContent = 'ALBUM';
    setHTML(body, '<div class="status"><b>Could not open this album</b>' + esc(cv.error) + '</div>');
    return;
  }

  let hero = '';
  let tracks = [];
  let label = '';
  let extraAction = '';

  if (cv.type === 'liked') {
    tracks = likedTracks();
    kindEl.textContent = 'PLAYLIST';
    hero = '<div class="view-hero"><div class="hero-art grad">' + ic('heart-fill') + '</div><div class="kind">Playlist</div><h2>Liked Songs</h2><div class="meta">' + tracks.length + (tracks.length === 1 ? ' song' : ' songs') + '</div></div>';
    label = 'Liked Songs';
  } else if (cv.type === 'recents') {
    tracks = state.recents;
    kindEl.textContent = 'PLAYLIST';
    hero = '<div class="view-hero"><div class="hero-art grad" style="background:linear-gradient(135deg,#1d6f4a,#2fd17c)">' + ic('clock') + '</div><div class="kind">Playlist</div><h2>Recently played</h2><div class="meta">' + tracks.length + (tracks.length === 1 ? ' song' : ' songs') + '</div></div>';
    label = 'Recently played';
  } else if (cv.type === 'playlist') {
    const pl = cv.playlist;
    tracks = pl.tracks;
    kindEl.textContent = 'PLAYLIST';
    hero = '<div class="view-hero">' + playlistArt(pl, 'hero-art') + '<div class="kind">Playlist</div><h2>' + esc(pl.name) + '</h2><div class="meta">' + tracks.length + (tracks.length === 1 ? ' song' : ' songs') + '</div></div>';
    label = pl.name;
  } else if (cv.type === 'album') {
    const a = cv.album || {};
    tracks = cv.tracks || [];
    kindEl.textContent = 'ALBUM';
    const cover = a.albumCover || a.cover || '';
    const meta = ['Album', a.artist, a.releaseDate ? String(a.releaseDate).slice(0, 4) : '', tracks.length + (tracks.length === 1 ? ' song' : ' songs')].filter(Boolean).join(' · ');
    hero = '<div class="view-hero">' + artHTML(cover, 'hero-art') + '<div class="kind">Album</div><h2>' + esc(a.title || 'Album') + '</h2><div class="meta">' + esc(meta) + '</div></div>';
    label = 'Album: ' + (a.title || '');
  } else if (cv.type === 'group') {
    const isArtist = cv.groupType === 'artist';
    tracks = cv.tracks || [];
    kindEl.textContent = isArtist ? 'ARTIST' : 'ALBUM';
    const meta = [cv.subtitle, tracks.length + (tracks.length === 1 ? ' song' : ' songs') + ' in these results'].filter(Boolean).join(' · ');
    if (isArtist) {
      const bg = cv.cover ? ' style="background-image:url(' + esc(cv.cover) + ')"' : '';
      hero = '<div class="artist-hero"' + bg + '><div class="artist-hero-overlay"><div class="kind">Artist</div><h2>' + esc(cv.title) + '</h2><div class="verified"><span class="ic sm" data-icon="check"></span>Verified</div><div class="meta">' + (tracks.length) + ' monthly listeners</div></div></div>';
    } else {
      const art = cv.cover
        ? artHTML(cv.cover, 'hero-art')
        : '<div class="hero-art grad">' + ic('music') + '</div>';
      hero = '<div class="view-hero">' + art + '<div class="kind">Album</div><h2>' + esc(cv.title) + '</h2><div class="meta">' + esc(meta) + '</div></div>';
    }
    label = (isArtist ? 'Artist: ' : 'Album: ') + cv.title;
  } else if (cv.type === 'releases') {
    kindEl.textContent = 'RELEASES';
    hero = '<h2 style="font-size:24px;font-weight:800;margin:8px 0 16px">Releases</h2>';
    tracks = [];
    label = 'Releases';
  }

  const listId = registerList(tracks, label);
  cv._listId = listId;

  if (!tracks.length && cv.type !== 'releases') {
    setHTML(body, hero + '<div class="status">' + (cv.type === 'playlist' ? 'This playlist is empty. Use the ⋯ menu on any song to add it.' : (cv.type === 'group' && cv.groupType === 'artist' ? '' : 'Nothing here yet.')) + '</div>' + (cv.type === 'group' && cv.groupType === 'artist' ? renderArtistReleases(cv) : ''));
    if (cv.type === 'group' && cv.groupType === 'artist') body.scrollTop = 0;
    return;
  }

  let html = hero;
  const isArtist = cv.type === 'group' && cv.groupType === 'artist';
  if (tracks.length) {
    if (isArtist) html += '<div class="section-head" style="margin-top:14px"><h2>Popular</h2></div>';
    html += '<div class="view-actions">' +
      '<button class="icon-btn" data-act="playView" data-shuffle="1" aria-label="Shuffle play" style="color:var(--accent)">' + ic('shuffle') + '</button>' +
      '<button class="round-play" data-act="playView" data-shuffle="0" aria-label="Play">' + ic('play') + '</button>' +
      '</div>';
    const noArt = cv.type === 'album' || (cv.type === 'group' && cv.groupType !== 'artist');
    tracks.forEach((t, i) => {
      html += trackRowHTML(t, i, listId, { number: i + 1, art: !noArt, album: !noArt });
    });
  }

  if (isArtist) html += renderArtistReleases(cv);

  if (cv.type === 'releases') {
    html += renderReleasesPage(cv);
  }

  setHTML(body, html);
  body.scrollTop = 0;
}

function closeView() {
  hideOverlay($('view'));
  currentView = null;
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

let lyricsLines = [];
let lyricsTimer = null;

function parseLRC(text) {
  const out = [];
  const re = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/;
  for (const raw of String(text || '').split(/\r?\n/)) {
    const m = raw.match(re);
    if (!m) continue;
    const min = Number(m[1]);
    const sec = Number(m[2]);
    const frac = m[3].length === 2 ? Number(m[3]) / 100 : Number(m[3]) / 1000;
    const line = m[4].trim();
    if (line) out.push({ time: min * 60 + sec + frac, text: line });
  }
  return out;
}

async function fetchLyrics(track) {
  const url = 'https://lrclib.net/api/get?artist_name=' + encodeURIComponent(primaryArtist(track.artist)) + '&track_name=' + encodeURIComponent(track.title) + '&duration=' + (track.duration || 0);
  const res = await fetch(url);
  if (!res.ok) throw new Error('No lyrics found');
  const data = await res.json();
  if (data.syncedLyrics) return { type: 'synced', lines: parseLRC(data.syncedLyrics) };
  if (data.plainLyrics) return { type: 'plain', text: data.plainLyrics };
  throw new Error('No lyrics found');
}

function openLyrics() {
  const t = player.current;
  if (!t) return;
  showOverlay($('lyrics'));
  setHTML($('lyrics-body'), '<div class="status"><div class="spinner"></div>Loading lyrics…</div>');
  if (lyricsTimer) { clearInterval(lyricsTimer); lyricsTimer = null; }
  lyricsLines = [];
  fetchLyrics(t).then((data) => {
    if (data.type === 'plain') {
      setHTML($('lyrics-body'), '<div class="lyrics-plain">' + esc(data.text).replace(/\n/g, '<br>') + '</div>');
      return;
    }
    lyricsLines = data.lines;
    let html = '<div class="lyrics-synced">';
    data.lines.forEach((l, i) => { html += '<div class="lyric-line" data-i="' + i + '">' + esc(l.text) + '</div>'; });
    html += '</div>';
    setHTML($('lyrics-body'), html);
    lyricsTimer = setInterval(() => {
      if (!lyricsLines.length) return;
      const cur = player.currentTime;
      let idx = -1;
      for (let i = 0; i < lyricsLines.length; i++) { if (lyricsLines[i].time <= cur) idx = i; else break; }
      const els = $('lyrics-body').querySelectorAll('.lyric-line');
      els.forEach((el, i) => { if (i === idx) el.classList.add('active'); else el.classList.remove('active'); });
      if (idx >= 0 && els[idx]) els[idx].scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 250);
  }).catch((e) => {
    setHTML($('lyrics-body'), '<div class="status"><b>No lyrics found</b><br>' + esc(e.message) + '</div>');
  });
}

function closeLyrics() {
  if (lyricsTimer) { clearInterval(lyricsTimer); lyricsTimer = null; }
  lyricsLines = [];
  hideOverlay($('lyrics'));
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
  document.querySelectorAll('.track-row').forEach((row) => {
    const list = lists.get(row.dataset.list);
    if (!list) return;
    const track = list.tracks[Number(row.dataset.idx)];
    row.classList.toggle('current', Boolean(track && curKey && trackKey(track) === curKey));
  });
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.playbackState = player.playing ? 'playing' : 'paused';
    } catch (e) {
      /* ignore */
    }
  }
}

function tick() {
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
  requestAnimationFrame(tick);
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
function switchTab(name) {
  if (name === 'premium' || name === 'create') {
    toast(name === 'premium' ? 'Premium is not available in this build.' : 'Create is not available in this build.');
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
      switchTab('library');
      break;
    case 'newPlaylist':
      openNewPlaylistPrompt(null);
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
      renderLibrary();
      break;
    case 'toggleBridge':
      state.bridgeEnabled = !state.bridgeEnabled;
      save('bridgeEnabled');
      clearStreamCache();
      toast(state.bridgeEnabled ? 'Network bridge on' : 'Network bridge off');
      renderLibrary();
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

  // Module file input
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t) return;
    if (t.id === 'module-file') {
      addModuleFromFile(t.files && t.files[0]);
      t.value = '';
    } else if (t.dataset && t.dataset.setting) {
      setModuleSetting(t.dataset.module, t.dataset.setting, t.value);
      toast('Setting saved');
    }
  });

  // View overlay
  $('view-back').addEventListener('click', closeView);
  $('view-more').addEventListener('click', () => {
    const cv = currentView;
    if (!cv) return;
    if (cv.type === 'playlist') {
      openSheet(cv.playlist.name, '<button class="sheet-item danger" data-sheet-act="del">' + ic('trash', 'sm') + '<span class="grow">Delete playlist</span></button>');
      $('sheet-body').onclick = (e) => {
        const btn = e.target.closest('[data-sheet-act="del"]');
        if (!btn) return;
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
   $('np-lyrics').addEventListener('click', openLyrics);
   $('lyrics-close').addEventListener('click', closeLyrics);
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
  $('mini-next').addEventListener('click', () => player.nextUser());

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
      else if (npOpen) closeNowPlaying();
      else if (currentView) closeView();
    }
  });

  // Pause visual updates when iOS interrupts audio
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updatePlayerUI();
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
function boot() {
  fillIcons(document);
  bindEvents();
  setupMediaSession();
  renderHome();
  renderLibrary();
  renderSearch();
  updateSourcePill();
  requestAnimationFrame(tick);
  bootModules();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
