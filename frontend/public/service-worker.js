// ASS APP LIVE - Service Worker v5 (COMPLETE REWRITE)
// Designed to fix blank page issues on installed PWAs
// Strategy: Network-first, no caching, immediate takeover

const SW_VERSION = 'v5-' + Date.now();

// INSTALL: Immediately take control
self.addEventListener('install', (event) => {
  console.log('[SW v5] Installing:', SW_VERSION);
  // Skip waiting to activate immediately
  self.skipWaiting();
});

// ACTIVATE: Delete ALL caches and claim all clients
self.addEventListener('activate', (event) => {
  console.log('[SW v5] Activating:', SW_VERSION);
  event.waitUntil(
    (async () => {
      // Delete ALL caches - nuclear option
      const cacheNames = await caches.keys();
      console.log('[SW v5] Found caches to delete:', cacheNames);
      await Promise.all(
        cacheNames.map(cacheName => {
          console.log('[SW v5] Deleting cache:', cacheName);
          return caches.delete(cacheName);
        })
      );
      
      // Take control of all clients immediately
      await self.clients.claim();
      console.log('[SW v5] Claimed all clients');
      
      // Notify all clients to reload
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(client => {
        client.postMessage({ type: 'SW_ACTIVATED', version: SW_VERSION });
      });
    })()
  );
});

// FETCH: Always go to network, never cache
self.addEventListener('fetch', (event) => {
  // Only handle GET requests from same origin
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;
  
  event.respondWith(
    fetch(event.request, {
      // Bypass all caches
      cache: 'no-store',
      credentials: 'same-origin'
    }).catch((error) => {
      console.log('[SW v5] Network error:', error);
      
      // For navigation requests, return offline page
      if (event.request.mode === 'navigate') {
        return new Response(
          `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ASS APP LIVE - Offline</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      background: #050505; 
      color: white; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      min-height: 100vh;
      text-align: center;
      padding: 20px;
    }
    .logo { font-size: 28px; font-weight: bold; margin-bottom: 20px; }
    .logo span:first-child { color: #FF0055; }
    .logo span:nth-child(2) { color: white; }
    .logo span:last-child { color: #00F0FF; }
    h1 { color: #FF0055; margin-bottom: 10px; font-size: 24px; }
    p { color: #888; margin-bottom: 20px; }
    button {
      background: #FF0055;
      color: white;
      border: none;
      padding: 15px 30px;
      border-radius: 25px;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
    }
    button:active { background: #cc0044; }
    .version { color: #333; font-size: 10px; margin-top: 20px; }
  </style>
</head>
<body>
  <div>
    <div class="logo">
      <span>ASS</span><span>APP</span><span>LIVE</span>
    </div>
    <h1>You're Offline</h1>
    <p>Please check your internet connection and try again.</p>
    <button onclick="location.reload()">RETRY</button>
    <p class="version">SW: ${SW_VERSION}</p>
  </div>
</body>
</html>`,
          { 
            status: 200, 
            headers: { 'Content-Type': 'text/html' } 
          }
        );
      }
      
      // For other requests, return error
      return new Response('Offline', { status: 503 });
    })
  );
});

// MESSAGE: Handle commands from main page
self.addEventListener('message', (event) => {
  console.log('[SW v5] Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    caches.keys().then(names => {
      names.forEach(name => caches.delete(name));
    });
  }
});

console.log('[SW v5] Service Worker loaded:', SW_VERSION);
