// Periodic Background Sync Service Worker
// Dit script wordt geïmporteerd in de hoofdservice worker

// Real-time sync wanneer app actief is
let isAppActive = false;
let realTimeSyncInterval = null;

// Luister naar app status berichten
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'APP_STATUS') {
    isAppActive = event.data.isActive;
    
    if (isAppActive) {
      // Start real-time sync elke minuut wanneer app actief is
      startRealTimeSync();
    } else {
      // Stop real-time sync wanneer app inactief is
      stopRealTimeSync();
    }
  }
  
  if (event.data && event.data.type === 'MANUAL_SYNC') {
    console.log('Manual sync requested from main app');
    event.waitUntil(fetchAndCacheAllCryptoData());
  }
});

function startRealTimeSync() {
  if (realTimeSyncInterval) {
    clearInterval(realTimeSyncInterval);
  }
  
  console.log('🚀 Starting REAL-TIME sync every 60 seconds while app is active');
  
  // Sync elke minuut wanneer app actief is
  realTimeSyncInterval = setInterval(() => {
    if (isAppActive) {
      console.log('⚡ Real-time sync triggered (app active)');
      fetchAndCacheAllCryptoData();
    }
  }, 60000); // 60 seconden = 1 minuut
}

function stopRealTimeSync() {
  if (realTimeSyncInterval) {
    clearInterval(realTimeSyncInterval);
    realTimeSyncInterval = null;
    console.log('⏸️ Real-time sync stopped (app inactive)');
  }
}

self.addEventListener('periodicsync', (event) => {
  console.log('Periodic sync event triggered:', event.tag);
  
  if (event.tag === 'fetch-crypto-data') {
    event.waitUntil(fetchAndCacheAllCryptoData());
  }
});

// Haal alle belangrijke crypto data op en cache deze
async function fetchAndCacheAllCryptoData() {
  console.log('🔄 Background Sync: Fetching latest crypto data...');
  
  try {
    const cache = await caches.open('api-cache');
    const cryptoSymbols = ['bitcoin', 'ethereum', 'solana', 'cardano', 'ripple', 'dogecoin', 'polkadot', 'chainlink', 'uniswap', 'aave', 'matic-network', 'avalanche-2', 'cosmos', 'shiba-inu', 'litecoin', 'stellar', 'tezos', 'algorand', 'near', 'filecoin', 'decentraland', 'the-sandbox', 'axie-infinity', 'apecoin', 'gala', 'enjincoin', 'chiliz', 'flow', 'theta-token', 'vechain', 'hedera-hashgraph', 'harmony', 'zilliqa', 'elrond-erd-2', 'kava', 'qtum', 'icon', 'ontology', '0x', 'basic-attention-token', 'curve-dao-token', 'havven', 'compound-governance-token', 'yearn-finance', 'uma', 'sushi', '1inch', 'ankr', 'republic-protocol', 'balancer', 'bancor', 'kusama', 'storj', 'ocean-protocol', 'alpha-finance', 'audius', 'pax-gold'];
    
    // Haal data op voor alle belangrijke crypto's
    for (const symbol of cryptoSymbols) {
      try {
        const url = `/api/coingecko/simple/price?ids=${symbol}&vs_currencies=eur&include_24hr_vol=true&include_24hr_change=true&include_market_cap=true&_=${Date.now()}`;
        const response = await fetch(url);
        
        if (response.ok) {
          const data = await response.json();
          
          // Cache de response
          await cache.put(url, new Response(JSON.stringify(data), {
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'max-age=60', // 1 minuut voor real-time data
              'X-Cached-At': new Date().toISOString()
            }
          }));
          
          console.log(`✅ Cached data for ${symbol}:`, data);
        }
        
        // Kortere vertraging voor snellere sync
        await new Promise(resolve => setTimeout(resolve, 50));
        
      } catch (error) {
        console.warn(`Failed to fetch data for ${symbol}:`, error);
      }
    }
    
    // Cache ook trending coins data
    try {
      const trendingUrl = '/api/coingecko/search/trending';
      const trendingResponse = await fetch(trendingUrl);
      
      if (trendingResponse.ok) {
        const trendingData = await trendingResponse.json();
        await cache.put(trendingUrl, new Response(JSON.stringify(trendingData), {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'max-age=300', // 5 minuten
            'X-Cached-At': new Date().toISOString()
          }
        }));
        
        console.log('✅ Cached trending data:', trendingData);
      }
    } catch (error) {
      console.warn('Failed to fetch trending data:', error);
    }
    
    // Cache market overview data
    try {
      const marketUrl = '/api/coingecko/global';
      const marketResponse = await fetch(marketUrl);
      
      if (marketResponse.ok) {
        const marketData = await marketResponse.json();
        await cache.put(marketUrl, new Response(JSON.stringify(marketData), {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'max-age=120', // 2 minuten
            'X-Cached-At': new Date().toISOString()
          }
        }));
        
        console.log('✅ Cached market overview data');
      }
    } catch (error) {
      console.warn('Failed to fetch market overview data:', error);
    }
    
    console.log('🎉 Background sync completed successfully!');
    
    // Stuur een bericht naar alle open tabs dat nieuwe data beschikbaar is
    const clients = await self.clients.matchAll();
    clients.forEach(client => {
      client.postMessage({
        type: 'DATA_UPDATED',
        timestamp: new Date().toISOString(),
        message: 'Nieuwe crypto data beschikbaar in cache'
      });
    });
    
  } catch (error) {
    console.error('❌ Background sync failed:', error);
  }
}

// Pre-cache belangrijke data bij installatie van de service worker
self.addEventListener('install', (event) => {
  console.log('Service Worker installing, pre-caching important data...');
  event.waitUntil(
    fetchAndCacheAllCryptoData().then(() => {
      console.log('Initial data pre-cached successfully');
    })
  );
});

// Activeer de service worker en claim alle clients
self.addEventListener('activate', (event) => {
  console.log('Service Worker activated');
  event.waitUntil(self.clients.claim());
});