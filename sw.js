/* Factory Companions v2 service worker.
 * - Pages: network first (3 s), so a new deploy shows on the next open; the cached copy is the offline fallback.
 * - App files: cached by versioned URL (app.js?v=…), so a new version always brings its own files.
 * - Videos: cached only when watched, prefetched for the next companion on Wi-Fi, or all at once on request.
 *   Media URLs carry ?v=<rev>, so a re-encoded video is fetched again. Range requests are answered from the cache,
 *   or passed straight to the network when the file is not cached yet (no waiting for the whole file).
 * - A new worker takes over at once (skipWaiting + clients.claim); the page then offers "New version ready, tap to refresh".
 * Since 2.2.0 this worker lives at the repo root (/factory-companions/) and serves the app there; the build used to be
 * in /v2/. Cache names start with "fcv2-" and this worker only deletes "fcv2-*" caches plus the old root build's
 * "factory-*" caches (so a phone that had the pre-2.2 root app never sees its stale index.html again). */
const VERSION = 'fcv2-2.2.0';
const SHELL = VERSION + '-shell';
const MEDIA = 'fcv2-media-r3'; // must match MEDIA_REV in app.js
const MINE = (k) => k.startsWith('fcv2-') || /^factory-v\d+$/.test(k);
const SHELL_FILES = ['./', 'index.html', 'styles.css?v=2.2.0', 'app.js?v=2.2.0', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/apple-touch-icon.png',
  'media/c1-face.jpg?v=3', 'media/c2-face.jpg?v=3', 'media/c3-face.jpg?v=3', 'media/c4-face.jpg?v=3', 'media/c5-face.jpg?v=3', 'media/c6-face.jpg?v=3'];

self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache so a new version never stores old files
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => MINE(k) && k !== SHELL && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const isVideo = (url) => /\/media\/[^/]+\.(mp4|webm)$/.test(url.pathname);
const isMedia = (url) => /\/media\//.test(url.pathname);
const inScope = (url) => url.href.startsWith(self.registration.scope);
// Another app on this origin may clear caches it does not own; re-fill the shell if it went missing.
async function ensureShell() {
  const c = await caches.open(SHELL);
  if (!(await c.match('index.html'))) await c.addAll(SHELL_FILES).catch(() => {});
}
const typeFor = (p) => p.endsWith('.webm') ? 'video/webm' : 'video/mp4';

async function fetchAndCacheMedia(href) {
  const cache = await caches.open(MEDIA);
  const hit = await cache.match(href);
  if (hit) return true;
  const net = await fetch(href, { credentials: 'omit', cache: 'no-cache' });
  if (net.ok && net.status === 200) { await cache.put(href, net); return true; }
  return false;
}
// Store a complete copy that came through a normal (passthrough) video request, so it is never downloaded twice.
async function keepFullCopy(href, res) {
  try {
    let full = null;
    if (res.status === 200) full = res;
    else if (res.status === 206) {
      const cr = res.headers.get('Content-Range') || '';
      const m = /bytes 0-(\d+)\/(\d+)/.exec(cr);
      if (m && +m[1] + 1 === +m[2]) full = res;
    }
    if (!full) return;
    const buf = await full.arrayBuffer();
    const cache = await caches.open(MEDIA);
    await cache.put(href, new Response(buf, { status: 200, headers: { 'Content-Type': full.headers.get('Content-Type') || typeFor(new URL(href).pathname), 'Content-Length': String(buf.byteLength) } }));
  } catch {}
}
async function videoResponse(e) {
  const req = e.request;
  const href = req.url;
  const cache = await caches.open(MEDIA);
  const cached = await cache.match(href);
  if (!cached) {
    const net = await fetch(req);
    if (net.ok) e.waitUntil(keepFullCopy(href, net.clone()));
    return net;
  }
  const range = req.headers.get('range');
  if (!range) return cached;
  const buf = await cached.arrayBuffer();
  const size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  let start = m && m[1] ? parseInt(m[1], 10) : 0;
  let end = m && m[2] ? parseInt(m[2], 10) : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  if (start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': cached.headers.get('Content-Type') || typeFor(new URL(href).pathname),
      'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' },
  });
}
async function pageResponse(e) {
  const cache = await caches.open(SHELL);
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok && r.type === 'basic') { const c = r.clone(); e.waitUntil(cache.put('index.html', c)); } return r; }).catch(() => null);
  const timeout = new Promise(res => setTimeout(() => res(null), 3000));
  const first = await Promise.race([net, timeout]);
  if (first) return first;
  const cached = await cache.match('index.html');
  if (cached) return cached;
  return (await net) || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
}
async function assetResponse(e, url) {
  const store = isMedia(url) ? MEDIA : SHELL;
  const cache = await caches.open(store);
  const cached = (await cache.match(e.request)) || (await caches.match(e.request));
  if (cached) return cached;
  try {
    const r = await fetch(e.request);
    if (r.ok && r.type === 'basic') e.waitUntil(cache.put(e.request, r.clone()));
    return r;
  } catch {
    // an older cached copy of the same file (other version) is better than nothing offline
    const any = await cache.match(e.request, { ignoreSearch: true });
    return any || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never touch AI engine traffic
  if (!inScope(url)) return; // leave the main site and anything outside this folder alone
  if (isVideo(url)) { e.respondWith(videoResponse(e).catch(() => fetch(req))); return; }
  if (req.mode === 'navigate') { e.respondWith(pageResponse(e)); return; }
  e.respondWith(assetResponse(e, url));
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'ensure-shell') { e.waitUntil(ensureShell()); return; }
  if (e.data && e.data.type === 'skip-waiting') { self.skipWaiting(); return; }
  if (e.data && e.data.type === 'cache-media') {
    const port = e.ports && e.ports[0];
    e.waitUntil((async () => {
      let ok = true;
      for (const u of e.data.urls) {
        try {
          const abs = new URL(u, self.registration.scope).href;
          if (!(await fetchAndCacheMedia(abs))) ok = false;
        } catch { ok = false; }
      }
      port && port.postMessage({ ok });
    })());
  }
});
