// 8spine module engine for the browser.
// Handles the 8SM1 encrypted envelope, template-wrapped modules and plain JS modules.

const ALPHABET = '8spinezkxvqrwmht';
const KEY_MATERIAL =
  'wkriekqeswpwtzesmeiwqttqxenqkekenrwrqrpmehptsvvxkkkwpnzrzknvxisswxxzinxtzi8wte8vvkpqtzq8mnnekv';
const KEY_MASK_SEED = '2233412666';

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const subtle = (globalThis.crypto && globalThis.crypto.subtle) || null;

function concat(parts) {
  let size = 0;
  for (const p of parts) size += p.length;
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

function unpack(value) {
  if (typeof value !== 'string' || value.length % 2 !== 0) throw new Error('Bad 8SM1 payload');
  const out = new Uint8Array(value.length / 2);
  for (let i = 0; i < out.length; i++) {
    const hi = ALPHABET.indexOf(value[i * 2]);
    const lo = ALPHABET.indexOf(value[i * 2 + 1]);
    if (hi < 0 || lo < 0) throw new Error('Bad 8SM1 character');
    out[i] = (hi << 4) | lo;
  }
  return out;
}

function sha256(part) {
  if (!subtle) return Promise.reject(new Error('Web Crypto is not available. Use HTTPS or localhost.'));
  return subtle.digest('SHA-256', part).then((buf) => new Uint8Array(buf));
}

let keyPromise = null;
function getKey() {
  if (!keyPromise) {
    keyPromise = (async () => {
      const mask = await sha256(encoder.encode(KEY_MASK_SEED));
      const material = unpack(KEY_MATERIAL);
      const mixed = new Uint8Array(material.length);
      for (let i = 0; i < material.length; i++) mixed[i] = material[i] ^ mask[i % mask.length];
      return sha256(mixed);
    })();
    keyPromise.catch(() => {
      keyPromise = null;
    });
  }
  return keyPromise;
}

// Decode the body of an "8SM1." envelope into UTF-8 source text.
export async function decodeEnvelope(payload) {
  const key = await getKey();
  const bytes = unpack(payload);
  if (bytes.length < 32) throw new Error('8SM1 envelope is too short');
  const nonce = bytes.subarray(0, 16);
  const tag = bytes.subarray(16, 32);
  const ciphertext = bytes.subarray(32);
  const check = (await sha256(concat([key, nonce, ciphertext]))).subarray(0, 16);
  for (let i = 0; i < 16; i++) if (check[i] !== tag[i]) throw new Error('8SM1 integrity check failed');
  const seed = await sha256(concat([key, nonce]));
  const plain = new Uint8Array(ciphertext.length);
  const counter = new Uint8Array(4);
  let offset = 0;
  let count = 0;
  while (offset < ciphertext.length) {
    counter[0] = (count >>> 24) & 255;
    counter[1] = (count >>> 16) & 255;
    counter[2] = (count >>> 8) & 255;
    counter[3] = count & 255;
    const block = await sha256(concat([seed, counter]));
    const end = Math.min(offset + 32, ciphertext.length);
    for (let i = offset; i < end; i++) plain[i] = ciphertext[i] ^ block[i - offset];
    offset = end;
    count++;
  }
  return decoder.decode(plain);
}

// Extract the code inside "export const NAME = `...`" wrappers.
function unwrapTemplate(value) {
  const match = /^export\s+const\s+[A-Za-z_$][A-Za-z0-9_$]*\s*=\s*`/.exec(value);
  if (!match) return value;
  let out = '';
  let i = match[0].length;
  while (i < value.length) {
    const ch = value[i++];
    if (ch === '`') {
      return out;
    }
    if (ch === '$' && value[i] === '{') throw new Error('Template interpolation is not supported');
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    const esc = value[i++];
    if (esc === undefined) break;
    if (esc === 'n') out += '\n';
    else if (esc === 'r') out += '\r';
    else if (esc === 't') out += '\t';
    else if (esc === 'b') out += '\b';
    else if (esc === 'f') out += '\f';
    else if (esc === 'v') out += '\v';
    else if (esc === '0') out += '\0';
    else if (esc === '\n') {
      /* line continuation */
    } else if (esc === '\r') {
      if (value[i] === '\n') i++;
    } else if (esc === 'x' || esc === 'u') {
      const len = esc === 'x' ? 2 : 4;
      const digits = value.slice(i, i + len);
      if (digits.length !== len) throw new Error('Bad escape in module');
      out += String.fromCharCode(parseInt(digits, 16));
      i += len;
    } else out += esc;
  }
  throw new Error('Unclosed module template');
}

// Turn a module file (8SM1, template wrapper or plain JS) into JavaScript source.
export async function normalizeModuleSource(input) {
  let text = String(input || '').replace(/^\uFEFF/, '').trim();
  if (!text) throw new Error('Module file is empty');
  if (text.startsWith('8SM1.')) text = await decodeEnvelope(text.slice(5));
  return unwrapTemplate(text).trim();
}

// Build a fetch for modules. It tries a direct request first. If the browser
// blocks the request (CORS), it retries through the user's network bridge.
export function createModuleFetch(getBridgeUrl) {
  return async function moduleFetch(input, init) {
    try {
      return await fetch(input, init);
    } catch (err) {
      const url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      const bridge = String((getBridgeUrl && getBridgeUrl()) || '').trim();
      if (!bridge || !/^https?:\/\//i.test(url)) throw err;
      let target;
      if (/[?&]url=$/.test(bridge) || bridge.endsWith('=')) target = bridge + encodeURIComponent(url);
      else target = bridge.replace(/\/+$/, '') + '/?url=' + encodeURIComponent(url);
      return fetch(target, init);
    }
  };
}

// Run module source and return the module object.
export function instantiateModule(code, fetchImpl) {
  let factory;
  try {
    factory = fetchImpl ? new Function('fetch', code) : new Function(code);
  } catch (err) {
    throw new Error('Module syntax error: ' + err.message);
  }
  let mod;
  try {
    mod = fetchImpl ? factory(fetchImpl) : factory();
  } catch (err) {
    throw new Error('Module failed to start: ' + err.message);
  }
  if (!mod || typeof mod !== 'object' || typeof mod.searchTracks !== 'function') {
    throw new Error('This file is not an 8spine module');
  }
  return mod;
}

// Start a module from plain JavaScript code and return { info, module, code }.
export function loadModuleCode(code, options = {}) {
  const module = instantiateModule(code, options.fetch);
  const info = {
    id: String(module.id || 'module-' + Date.now()).toLowerCase().replace(/[^a-z0-9._-]+/g, '-'),
    name: String(module.name || module.id || 'Module'),
    version: String(module.version || ''),
    author: String(module.author || ''),
    description: String(module.description || ''),
    labels: Array.isArray(module.labels) ? module.labels.map(String) : [],
    settings: module.settings && typeof module.settings === 'object' ? module.settings : {},
  };
  return { info, module, code };
}

// Read one module file and return { info, module, code }.
export async function loadModule(text, options = {}) {
  const code = await normalizeModuleSource(text);
  return loadModuleCode(code, options);
}

// Normalize a track returned by a module.
export function cleanTrack(track, moduleId) {
  if (!track || track.id === undefined || track.id === null) return null;
  const dur = Number(track.duration);
  return {
    id: String(track.id),
    title: String(track.title || 'Unknown title'),
    artist: String(track.artist || 'Unknown artist'),
    album: String(track.album || ''),
    albumId: track.albumId !== undefined && track.albumId !== null ? String(track.albumId) : null,
    artistId: track.artistId !== undefined && track.artistId !== null ? String(track.artistId) : null,
    albumCover: track.albumCover || track.cover || '',
    isrc: track.isrc || track.ISRC || '',
    url: track.url || '',
    duration: Number.isFinite(dur) && dur > 0 ? Math.round(dur) : 0,
    explicit: Boolean(track.explicit),
    audioQuality: track.audioQuality || '',
    _m: moduleId,
  };
}

export function trackKey(track) {
  return (track._m || '') + '|' + track.id;
}

// Build the context object that 8spine modules read (settings + current track).
export function buildContext(settings, track) {
  const out = {};
  const values = settings || {};
  for (const key of Object.keys(values)) out[key] = { value: values[key] };
  const ctx = { settings: out };
  if (track) ctx.track = track;
  return ctx;
}
