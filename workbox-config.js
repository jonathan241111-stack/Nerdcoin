module.exports = {
  globDirectory: 'dist/',
  globPatterns: [
    '**/*.{html,js,css,png,jpg,jpeg,svg,ico,woff,woff2,ttf,eot}'
  ],
  swDest: 'dist/sw.js',
  importScripts: ['src/sw-periodic-sync.js'],
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/api\./,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 300, // 5 minuten voor real-time data
        },
        cacheKeyWillBeUsed: async ({ request }) => {
          // Voeg timestamp toe voor real-time cache invalidation
          const url = new URL(request.url);
          url.searchParams.set('_cache_time', Math.floor(Date.now() / 60000).toString()); // 1 min buckets
          return url.toString();
        },
      },
    },
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'image-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 86400, // 1 day
        },
      },
    },
    {
      // Cache voor lokale API calls (via proxy)
      urlPattern: /^\/api\//,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'local-api-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60, // 1 minuut voor real-time data
        },
        networkTimeoutSeconds: 5, // Snellere timeout voor real-time gevoel
      },
    },
    {
      // Cache voor statische assets
      urlPattern: /^https:\/\/cryptologos\.cc\//,
      handler: 'CacheFirst',
      options: {
        cacheName: 'crypto-logos-cache',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 604800, // 1 week
        },
      },
    },
  ],
};