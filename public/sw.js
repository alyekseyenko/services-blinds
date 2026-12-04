const CACHE_PREFIX = 'technician-app';
const META_CACHE = `${CACHE_PREFIX}-meta-v1`;
const SHELL_BUILD_KEY = 'technician-app-shell-build-id';

const urlsToCache = [
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
];

function isStaticPrecacheUrl(url) {
  return urlsToCache.some((p) => url.endsWith(p));
}

function isCacheableResponse(response) {
  return (
    response &&
    response.status === 200 &&
    !response.redirected &&
    response.type === 'basic'
  );
}

function staticCacheName(buildId) {
  return `${CACHE_PREFIX}-static-${buildId}`;
}

function shellCacheName(buildId) {
  return `${CACHE_PREFIX}-shell-${buildId}`;
}

async function resolveBuildId() {
  try {
    const res = await fetch('/api/app-version', { cache: 'no-store' });
    if (!res.ok) return 'unknown';
    const data = await res.json();
    return data.buildId || 'unknown';
  } catch (_e) {
    return 'unknown';
  }
}

/** Build id from install meta — avoids /api/app-version on every static asset fetch (offline-safe). */
async function readCachedBuildId() {
  try {
    const meta = await caches.open(META_CACHE);
    const buildResponse = await meta.match(SHELL_BUILD_KEY);
    if (buildResponse) {
      const id = (await buildResponse.text()).trim();
      if (id && id !== 'unknown') return id;
    }
  } catch (_e) {
    /* ignore */
  }
  return null;
}

async function resolveBuildIdForAssetCache() {
  const cached = await readCachedBuildId();
  if (cached) return cached;
  return resolveBuildId();
}

async function matchStaticAsset(request, buildId) {
  const cache = await caches.open(staticCacheName(buildId));
  const hit = await cache.match(request);
  if (hit) return hit;
  return caches.match(request);
}

async function cacheDashboardShell(buildId) {
  const shellCache = await caches.open(shellCacheName(buildId));
  try {
    const response = await fetch('/dashboard', { credentials: 'include' });
    if (isCacheableResponse(response)) {
      await shellCache.put('/dashboard', response);
      const meta = await caches.open(META_CACHE);
      await meta.put(
        SHELL_BUILD_KEY,
        new Response(buildId, { headers: { 'Content-Type': 'text/plain' } })
      );
    }
  } catch (_e) {
    /* offline install */
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const buildId = await resolveBuildId();
      const cache = await caches.open(staticCacheName(buildId));
      await cache.addAll(urlsToCache);
      await cacheDashboardShell(buildId);
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const meta = await caches.open(META_CACHE);
      const buildResponse = await meta.match(SHELL_BUILD_KEY);
      const buildId = buildResponse ? await buildResponse.text() : 'unknown';
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => {
            if (key === META_CACHE) return false;
            if (key === staticCacheName(buildId) || key === shellCacheName(buildId)) return false;
            return key.startsWith(`${CACHE_PREFIX}-`);
          })
          .map((key) => caches.delete(key))
      );
      await clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data && event.data.type === 'CACHE_SHELL') {
    event.waitUntil(resolveBuildId().then((buildId) => cacheDashboardShell(buildId)));
  }
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  if (event.request.method !== 'GET' || url.includes('hot-update') || url.includes('n8n')) {
    return;
  }

  if (url.includes('/api/')) {
    return;
  }

  if (url.includes('/_next/static/')) {
    event.respondWith(
      (async () => {
        const buildId = await resolveBuildIdForAssetCache();
        const cached = await matchStaticAsset(event.request, buildId);
        if (cached) return cached;
        const response = await fetch(event.request);
        if (isCacheableResponse(response)) {
          const cache = await caches.open(staticCacheName(buildId));
          void cache.put(event.request, response.clone());
        }
        return response;
      })()
    );
    return;
  }

  if (url.includes('/_next/')) {
    return;
  }

  if (isStaticPrecacheUrl(url)) {
    event.respondWith(
      (async () => {
        const buildId = await resolveBuildIdForAssetCache();
        const cached = await matchStaticAsset(event.request, buildId);
        if (cached) return cached;
        const response = await fetch(event.request);
        if (isCacheableResponse(response)) {
          const cache = await caches.open(staticCacheName(buildId));
          void cache.put(event.request, response.clone());
        }
        return response;
      })()
    );
    return;
  }

  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(event.request);
          if (response.redirected) {
            throw new Error('redirected');
          }
          return response;
        } catch (_networkError) {
          const pathname = new URL(event.request.url).pathname;
          const isDashboard =
            pathname === '/dashboard' || pathname.startsWith('/dashboard/');
          if (!isDashboard) {
            throw _networkError;
          }
          const meta = await caches.open(META_CACHE);
          const buildResponse = await meta.match(SHELL_BUILD_KEY);
          const buildId = buildResponse ? await buildResponse.text() : 'unknown';
          const shellCache = await caches.open(shellCacheName(buildId));
          const shell = await shellCache.match('/dashboard');
          if (shell) return shell;
          throw _networkError;
        }
      })()
    );
    return;
  }
});

self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  notification.close();
  const data = notification.data || {};
  const targetUrl = typeof data.url === 'string' && data.url ? data.url : '/';

  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });
      for (const client of allClients) {
        if ('focus' in client) {
          await client.focus();
          client.postMessage({
            type: 'AGENDA_NOTIFICATION_CLICK',
            detail: {
              taskId: data.taskId,
              opportunityId: data.opportunityId,
              dueAtIso: data.dueAtIso,
              notificationId: data.notificationId,
              scope: data.scope,
            },
          });
          return;
        }
      }
      if (self.clients.openWindow) {
        await self.clients.openWindow(targetUrl);
      }
    })()
  );
});
