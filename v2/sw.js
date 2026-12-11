/* Factory Companions v2 service worker: app shell cache-first + range-aware media cache.
 * Scope is the folder this file lives in (e.g. /factory-companions/v2/). All paths are relative.
 * Cache names start with "fcv2-" and this worker only ever deletes its own "fcv2-" caches,
 * so it never touches caches of other apps on the same origin (like the main site). */
const VERSION = 'fcv2-2.0.1';
const SHELL = VERSION + '-shell';
const MEDIA = 'fcv2-media-2'; // v2: videos now carry each companion's voice
const MINE = (k) => k.startsWith('fcv2-');
const SHELL_FILES = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'media/c1.jpg', 'media/c2.jpg', 'media/c3.jpg', 'media/c4.jpg', 'media/c5.jpg', 'media/c6.jpg'];

self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache so a new version never stores old files
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => MINE(k) && k !== SHELL && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function isVideo(url) { return /\/media\/[^/]+\.(mp4|webm)$/.test(url.pathname); }
const inScope = (url) => url.href.startsWith(self.registration.scope);
// Another app on this origin may clear caches it does not own; re-fill the shell if it went missing.
async function ensureShell() {
  const c = await caches.open(SHELL);
  if (!(await c.match('index.html'))) await c.addAll(SHELL_FILES).catch(() => {});
}

async function getFullMedia(url) {
  const cache = await caches.open(MEDIA);
  let res = await cache.match(url);
  if (res) return res;
  const net = await fetch(url, { credentials: 'omit', cache: 'no-cache' }); // revalidate so old silent copies are not reused
  if (net.ok && net.status === 200) { await cache.put(url, net.clone()); }
  return net;
}

async function rangeResponse(req) {
  const url = new URL(req.url); url.search = '';
  const full = await getFullMedia(url.href);
  const range = req.headers.get('range');
  if (!range || full.status !== 200) return full;
  const buf = await full.arrayBuffer();
  const size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  let start = m && m[1] ? parseInt(m[1], 10) : 0;
  let end = m && m[2] ? parseInt(m[2], 10) : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  if (start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': full.headers.get('Content-Type') || (url.pathname.endsWith('.webm') ? 'video/webm' : 'video/mp4'),
      'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' },
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never touch AI engine traffic
  if (!inScope(url)) return; // leave the main site and anything outside this folder alone
  if (isVideo(url)) { e.respondWith(rangeResponse(req).catch(() => fetch(req))); return; }
  // app shell: cache first, refresh in background (stale-while-revalidate)
  e.respondWith((async () => {
    const cache = await caches.open(SHELL);
    const key = req.mode === 'navigate' ? 'index.html' : req;
    const cached = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
    const net = fetch(req).then(r => { if (r.ok && r.type === 'basic') cache.put(key, r.clone()); return r; }).catch(() => null);
    if (cached) { e.waitUntil(net); return cached; }
    const r = await net;
    return r || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  })());
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'ensure-shell') { e.waitUntil(ensureShell()); return; }
  if (e.data && e.data.type === 'cache-media') {
    const port = e.ports && e.ports[0];
    e.waitUntil((async () => {
      let ok = true;
      for (const u of e.data.urls) {
        try {
          const abs = new URL(u, self.registration.scope).href;
          if (/\.(mp4|webm)$/.test(abs)) { const r = await getFullMedia(abs); if (!r.ok) ok = false; }
          else { const c = await caches.open(SHELL); if (!(await c.match(abs))) await c.add(abs); }
        } catch { ok = false; }
      }
      port && port.postMessage({ ok });
    })());
  }
});
