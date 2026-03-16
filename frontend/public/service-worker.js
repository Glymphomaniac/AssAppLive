// ASS APP LIVE - Service Worker v3
const CACHE_VERSION = 'v3';
const CACHE_NAME = `assapp-${CACHE_VERSION}`;

// Files to cache for offline use
const OFFLINE_URL = '/offline.html';

// Install - cache the offline page
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker v3');
  self.skipWaiting();
});

// Activate - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker v3');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('assapp-') && name !== CACHE_NAME)
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    }).then(() => {
      console.log('[SW] Claiming clients');
      return self.clients.claim();
    })
  );
});

// Fetch - network first, fallback to cache
self.addEventListener('fetch', (event) => {
  const { request } = event;
  
  // Only handle same-origin requests
  if (!request.url.startsWith(self.location.origin)) {
    return;
  }

  // Skip API requests - always go to network
  if (request.url.includes('/api/')) {
    return;
  }

  // For navigation requests (HTML pages), use network-first
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful responses
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // If offline, try to return cached version
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            // Return a basic offline page
            return new Response(
              `<!DOCTYPE html>
              <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <title>ASS APP LIVE - Offline</title>
                <style>
                  body { 
                    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
                    background: #050505; 
                    color: white; 
                    display: flex; 
                    align-items: center; 
                    justify-content: center; 
                    min-height: 100vh; 
                    margin: 0;
                    text-align: center;
                  }
                  h1 { color: #FF0055; }
                  p { color: #888; }
                  button {
                    background: #FF0055;
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                    margin-top: 20px;
                  }
                </style>
              </head>
              <body>
                <div>
                  <h1>You're Offline</h1>
                  <p>Please check your internet connection</p>
                  <button onclick="location.reload()">Try Again</button>
                </div>
              </body>
              </html>`,
              { 
                status: 200, 
                headers: { 'Content-Type': 'text/html' } 
              }
            );
          });
        })
    );
    return;
  }

  // For other requests (assets), use cache-first
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Update cache in background
        fetch(request).then((networkResponse) => {
          if (networkResponse.ok) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, networkResponse);
            });
          }
        }).catch(() => {});
        return cachedResponse;
      }
      
      // Not cached, fetch from network
      return fetch(request).then((networkResponse) => {
        if (networkResponse.ok) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return networkResponse;
      });
    })
  );
});

// Handle messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});

console.log('[SW] ASS APP LIVE Service Worker v3 loaded');
