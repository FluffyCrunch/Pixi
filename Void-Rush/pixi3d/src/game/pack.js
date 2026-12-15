import { PACK } from './pack-meta.js';

// All models, textures and icons live in ONE file. It is asked for once (and the page asks for it early, see the preload tag in
// index.html), kept in the browser's Cache Storage under its content hash, and read from there on every later visit with no
// request at all. A host that answers 429 or a server error is retried with a growing pause.
const NAME = 'void-rush-' + PACK.hash;
const URL_OF_PACK = `${import.meta.env.BASE_URL}${PACK.url}?v=${PACK.hash}`;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const keyOf = (p) => p.replace(/^\.?\//, '');

async function fetchRetry(url, tries = 8) {
  for (let i = 0; ; i++) {
    let res = null;
    try { res = await fetch(url); } catch (e) { if (i >= tries) throw e; }
    if (res && res.ok) return res;
    if (res && res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status} for ${url}`);
    if (i >= tries) throw new Error(`HTTP ${res ? res.status : 'network error'} for ${url} after ${tries} tries`);
    await pause(Number(res && res.headers.get('retry-after')) * 1000 || Math.min(4000, 400 * 2 ** i));
  }
}

async function download() {
  let cache = null;
  try { cache = await caches.open(NAME); } catch { cache = null; }   // private window, blocked storage: just use the network
  let res = null;
  if (window.__earlyPack) {                                          // started by early.js before this code was even downloaded
    try { const early = await window.__earlyPack; if (early.buf) return early.buf; res = early.res; } catch { res = null; }
  }
  if (!res && cache) {
    try { const hit = await cache.match(URL_OF_PACK); if (hit) return await hit.arrayBuffer(); } catch { /* fall through to the network */ }
  }
  if (!res) res = await fetchRetry(URL_OF_PACK);
  const copy = res.clone();
  const buf = await res.arrayBuffer();
  try {
    if (cache) await cache.put(URL_OF_PACK, copy);
    for (const k of await caches.keys()) if (k.startsWith('void-rush-') && k !== NAME) await caches.delete(k);   // drop older versions
  } catch { /* the game runs either way */ }
  return buf;
}

let packPromise = null;
export const loadPack = () => (packPromise ??= download());

/** The bytes of one file in the pack, e.g. 'models3d/tile.glb' (a leading './' is fine). */
export async function fileBytes(path) {
  const entry = PACK.index[keyOf(path)];
  if (!entry) throw new Error('not in the pack: ' + path);
  return (await loadPack()).slice(entry[0], entry[0] + entry[1]);
}

const blobUrls = {};
/** A blob: URL for a file in the pack (for an <img>), made once. */
export async function fileUrl(path, type = 'image/png') {
  const k = keyOf(path);
  return (blobUrls[k] ??= URL.createObjectURL(new Blob([await fileBytes(k)], { type })));
}
