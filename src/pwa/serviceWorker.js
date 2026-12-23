// VERSION and SHELL are injected by build/appShell.js.
const prefix = 'hand-boss-3d-shell-';
const cacheName = prefix + VERSION;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(SHELL.map(url => new Request(url, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Leave MediaPipe CDN requests and unrelated paths entirely to the browser.
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate' && ['/', '/index.html'].includes(url.pathname)) {
    event.respondWith(fetch(request).catch(() => caches.match('/index.html', { cacheName })));
  } else if (SHELL.includes(url.pathname) && !url.search) {
    // Match the same URL key used at install even for crossorigin module preloads.
    event.respondWith(caches.match(url.href, { cacheName }).then(hit => hit || fetch(request)));
  }
});
