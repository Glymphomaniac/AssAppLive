// ASS APP LIVE - Service Worker v4
// This version clears ALL caches on install to fix blank page issues

const CACHE_VERSION = 'v4';
const CACHE_NAME = `assapp-${CACHE_VERSION}`;

// Install - clear ALL old caches immediately
self.addEventListener('install', (event) => {
  console.log('[SW v4] Installing - clearing all old caches');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          console.log('[SW v4] Deleting cache:', name);
          return caches.delete(name);
        })
      );
    }).then(() => {
      console.log('[SW v4] All caches cleared, skipping waiting');
      return self.skipWaiting();
    })
  );
});

// Activate - claim all clients immediately
self.addEventListener('activate', (event) => {
  console.log('[SW v4] Activating');
  event.waitUntil(
    self.clients.claim().then(() => {
      console.log('[SW v4] Claimed all clients');
    })
  );
});

// Fetch - ALWAYS go to network first, no caching for now
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Skip cross-origin requests
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // For ALL requests - go to network, fallback to showing a message
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        return response;
      })
      .catch(() => {
        // If offline and it's a navigation request, show offline message
        if (event.request.mode === 'navigate') {
          return new Response(
            `<!DOCTYPE html>
            <html>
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
                .logo span:nth-child(1) { color: #FF0055; }
                .logo span:nth-child(2) { color: white; }
                .logo span:nth-child(3) { color: #00F0FF; }
                h1 { color: #FF0055; margin-bottom: 10px; }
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
              </div>
            </body>
            </html>`,
            { 
              status: 200, 
              headers: { 'Content-Type': 'text/html' } 
            }
          );
        }
        // For other requests, return a simple error
        return new Response('Offline', { status: 503 });
      })
  );
});

console.log('[SW v4] ASS APP LIVE Service Worker loaded');
