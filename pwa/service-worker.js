/* CONNECT service worker.
 * This file is a build template: `vite.config.ts` replaces the two markers
 * below with the real build version and the list of emitted files, then writes
 * `sw.js` into the build output. Do not register this file directly.
 */

const VERSION = '__CONNECT_SW_VERSION__'
const PRECACHE = __CONNECT_PRECACHE__

const SCOPE = self.registration.scope
const PRECACHE_CACHE = `connect-precache-${VERSION}`
const RUNTIME_CACHE = 'connect-runtime-v1'
const INDEX_URL = new URL('index.html', SCOPE).href
const PRECACHE_PATHS = new Set(PRECACHE.map((path) => new URL(path, SCOPE).pathname))

const OFFLINE_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>CONNECT — offline</title>
<style>
  html,body{height:100%}
  body{margin:0;display:grid;place-items:center;padding:28px;background:#F8F5EE;color:#3D4B46;
       font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
  .card{max-width:340px}
  .mark{width:64px;height:64px;margin:0 auto 20px;border-radius:19px;display:grid;place-items:center;
        background:linear-gradient(160deg,#266A63,#123C39);color:#F8F5EE;font:600 22px/1 Georgia,serif}
  h1{margin:0 0 8px;font:500 22px/1.3 Georgia,"Palatino Linotype",serif;color:#1E2B28}
  p{margin:0;font-size:14px;line-height:1.65;color:#6F7C75}
  button{margin-top:22px;padding:11px 22px;border:0;border-radius:999px;background:#1E5A55;color:#F8F5EE;
         font:500 13px/1 Inter,system-ui,sans-serif;cursor:pointer}
</style></head>
<body><div class="card">
  <div class="mark">C</div>
  <h1>You’re offline</h1>
  <p>CONNECT could not reach the network. Pages you already opened still work — reconnect to load fresh courses and jobs.</p>
  <button onclick="location.reload()">Try again</button>
</div></body></html>`

function fetchWithTimeout(request, ms) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer))
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE_CACHE)
      await Promise.all(
        PRECACHE.map(async (path) => {
          const url = new URL(path, SCOPE).href
          try {
            await cache.add(new Request(url, { cache: 'reload' }))
          } catch (error) {
            /* A single missing asset must not block the install. */
          }
        }),
      )
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith('connect-') && key !== PRECACHE_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key)),
      )
      if (self.registration.navigationPreload) {
        try {
          await self.registration.navigationPreload.enable()
        } catch (error) {
          /* Navigation preload is an enhancement only. */
        }
      }
      await self.clients.claim()
    })(),
  )
})

async function handleNavigation(event) {
  const cache = await caches.open(PRECACHE_CACHE)
  try {
    const preload = await event.preloadResponse
    if (preload && preload.ok) {
      cache.put(INDEX_URL, preload.clone())
      return preload
    }
    const response = await fetchWithTimeout(event.request, 4000)
    if (response && response.ok) cache.put(INDEX_URL, response.clone())
    return response
  } catch (error) {
    const cached = await cache.match(INDEX_URL)
    if (cached) return cached
    return new Response(OFFLINE_HTML, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { cacheName: PRECACHE_CACHE })
  if (cached) return cached
  const response = await fetch(request)
  if (response && response.ok) {
    const cache = await caches.open(PRECACHE_CACHE)
    cache.put(request, response.clone())
  }
  return response
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request, { ignoreSearch: true })
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => null)
  if (cached) return cached
  const response = await network
  if (response) return response
  return new Response('', { status: 504, statusText: 'Offline' })
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return
  if (url.origin === self.location.origin && url.pathname.endsWith('/sw.js')) return

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(event))
    return
  }

  if (url.origin !== self.location.origin) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE))
    return
  }

  if (PRECACHE_PATHS.has(url.pathname)) {
    event.respondWith(cacheFirst(request))
    return
  }

  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE))
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting()
})
