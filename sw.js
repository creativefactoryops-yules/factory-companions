'use strict';

/*
 * Factory Companions service worker — factory-v3.
 *
 * index.html changed in this release, so the cache name is bumped from the
 * old factory-v1 to factory-v3; stale caches are deleted on activate.
 *
 * Strategy:
 *   - /api/* and every non-GET request: always the network, never cached.
 *   - App shell (/, /index.html, /manifest.json, /icon-192.png, /icon-512.png):
 *     cache-first (precached at install).
 *   - Everything else same-origin: network-first with a cache fallback.
 */

const CACHE = 'factory-v3';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

/* Scope-relative shell paths, so the worker behaves identically at a domain
 * root (Vercel) and under a sub-path (GitHub Pages project sites). */
const SHELL_PATHS = (() => {
  const base = new URL('./', self.location.href);
  const set = new Set();
  SHELL.forEach((s) => {
    const u = new URL(s, base);
    set.add(u.pathname);
    if (u.pathname.endsWith('/')) set.add(u.pathname + 'index.html');
    else if (u.pathname.endsWith('/index.html')) set.add(u.pathname.slice(0, -'index.html'.length));
  });
  return set;
})();

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                 // POST /api/chat etc: network only
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;  // cross-origin: browser default
  if (url.pathname.indexOf('/api/') === 0) return;  // API: never served by the SW

  const isShell = SHELL_PATHS.indexOf(url.pathname) !== -1;

  if (isShell) {
    // Cache-first for the shell; refresh the cache in the background.
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) {
        fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); }).catch(() => {});
        return hit;
      }
      try {
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) {
        const index = await cache.match('./index.html');
        return index || Response.error();
      }
    })());
    return;
  }

  // Network-first for everything else, cache as a fallback.
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req);
      return hit || Response.error();
    }
  })());
});
