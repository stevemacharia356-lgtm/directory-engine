const CACHE_NAME = 'ke-public-shell-v1';

const APP_SHELL_ASSETS = [
  '/',
  '/marketplace/',
  '/about/',
  '/privacy/',
  '/pwa.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png'
];

const OFFLINE_FALLBACK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kedirectory — Offline</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; box-sizing: border-box; }
    .card { max-width: 420px; width: 100%; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 24px; box-shadow: 0 8px 24px rgba(15,23,42,0.08); text-align: center; }
    .badge { display: inline-block; background: #0066cc; color: #fff; font-weight: 800; padding: 8px 14px; border-radius: 10px; margin-bottom: 14px; }
    .banner { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; border-radius: 10px; padding: 12px; font-size: 14px; line-height: 1.45; margin: 14px 0; }
    .btn { display: inline-block; background: #0066cc; color: #fff; border: none; border-radius: 8px; padding: 11px 18px; font-size: 14px; font-weight: 700; cursor: pointer; text-decoration: none; margin: 4px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">KE Kedirectory</div>
    <h1 style="margin:0 0 8px;font-size:20px;">You are currently offline</h1>
    <div class="banner">You are offline — showing saved info. Turn on mobile data or Wi-Fi to load latest updates or send orders.</div>
    <a class="btn" href="/">Open Saved Home</a>
    <a class="btn" style="background:#ea580c;" href="/marketplace/">Saved Marketplace</a>
    <button type="button" class="btn" style="background:#0f172a;" onclick="window.location.reload()">Try Again</button>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        APP_SHELL_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('ke-public-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

function isNavigationRequest(request, url) {
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  return accept.includes('text/html') || url.pathname === '/' || url.pathname.endsWith('/');
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js') return;
  if (url.pathname.startsWith('/__/') || url.pathname.startsWith('/api/')) return;

  // Static reference pages, icons & manifest: Stale-While-Revalidate
  if (
    url.pathname === '/about/' ||
    url.pathname === '/privacy/' ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(url.pathname);
        const net = fetch(request)
          .then((res) => {
            if (res && res.ok) cache.put(url.pathname, res.clone()).catch(() => null);
            return res;
          })
          .catch(() => null);
        return cached || (await net) || new Response(OFFLINE_FALLBACK_HTML, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      })
    );
    return;
  }

  // Pages & HTML navigations: Network-First -> Cached Page -> Shell -> Offline Fallback
  if (isNavigationRequest(request, url)) {
    const cacheKey = url.pathname;
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy)).catch(() => null);
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cached =
            (await cache.match(cacheKey)) ||
            (await cache.match(request)) ||
            (url.pathname.startsWith('/marketplace') ? await cache.match('/marketplace/') : null) ||
            (await cache.match('/'));
          return cached || new Response(OFFLINE_FALLBACK_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
          });
        })
    );
    return;
  }

  // Same-origin CSS/JS/assets: Network-First with Cache Fallback
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy)).catch(() => null);
        }
        return res;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(url.pathname)) || (await cache.match(request)) || Response.error();
      })
  );
});