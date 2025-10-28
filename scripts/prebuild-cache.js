#!/usr/bin/env node

// Script dat draait tijdens build time om data vooraf op te halen
const fs = require('fs');
const path = require('path');
const https = require('https');

console.log('🚀 Pre-build: Caching crypto data for instant loading...');

const CRYPTO_SYMBOLS = [
  'bitcoin', 'ethereum', 'solana', 'cardano', 'ripple', 'dogecoin',
  'polkadot', 'chainlink', 'uniswap', 'aave', 'matic-network',
  'avalanche-2', 'cosmos', 'shiba-inu', 'litecoin', 'stellar',
  'tezos', 'algorand', 'near', 'filecoin', 'decentraland',
  'the-sandbox', 'axie-infinity', 'apecoin', 'gala', 'enjincoin'
];

async function fetchCryptoData() {
  const allData = {};
  
  try {
    // Haal alle crypto data op in één API call
    const symbolsString = CRYPTO_SYMBOLS.join(',');
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${symbolsString}&vs_currencies=eur&include_24hr_vol=true&include_24hr_change=true&include_market_cap=true`;
    
    console.log('📡 Fetching data from CoinGecko API...');
    
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      Object.assign(allData, data);
      console.log(`✅ Successfully fetched data for ${Object.keys(data).length} cryptocurrencies`);
    } else {
      console.warn(`⚠️ CoinGecko API returned ${response.status}`);
    }
    
    // Haal trending data op
    const trendingResponse = await fetch('https://api.coingecko.com/api/v3/search/trending');
    if (trendingResponse.ok) {
      const trendingData = await trendingResponse.json();
      allData['_trending'] = trendingData;
      console.log('✅ Successfully fetched trending data');
    }
    
    // Haal global market data op
    const globalResponse = await fetch('https://api.coingecko.com/api/v3/global');
    if (globalResponse.ok) {
      const globalData = await globalResponse.json();
      allData['_global'] = globalData;
      console.log('✅ Successfully fetched global market data');
    }
    
  } catch (error) {
    console.error('❌ Error fetching crypto data:', error);
  }
  
  // Sla data op in public directory zodat het direct beschikbaar is
  const outputDir = path.join(__dirname, '..', 'public', 'cache');
  const outputFile = path.join(outputDir, 'crypto-data.json');
  
  // Maak directory aan als deze niet bestaat
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // Schrijf data naar bestand met timestamp
  const cacheData = {
    data: allData,
    timestamp: new Date().toISOString(),
    cached_items: Object.keys(allData).length,
    build_time: true
  };
  
  fs.writeFileSync(outputFile, JSON.stringify(cacheData, null, 2));
  console.log(`💾 Cached ${Object.keys(allData).length} items to ${outputFile}`);
  
  // Maak ook individuele bestanden voor snellere toegang
  for (const [symbol, data] of Object.entries(allData)) {
    if (symbol.startsWith('_')) continue; // Skip meta data
    
    const symbolFile = path.join(outputDir, `${symbol}.json`);
    fs.writeFileSync(symbolFile, JSON.stringify({
      [symbol]: data,
      timestamp: new Date().toISOString(),
      source: 'build-time-cache'
    }, null, 2));
  }
  
  console.log('🎉 Pre-build caching completed successfully!');
  console.log(`📊 Total items cached: ${Object.keys(allData).length}`);
  
  return allData;
}

// Polyfill voor fetch in Node.js
if (typeof fetch === 'undefined') {
  global.fetch = async (url, options = {}) => {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const requestOptions = {
        hostname: urlObj.hostname,
        port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: options.method || 'GET',
        headers: options.headers || {}
      };
      
      const req = https.request(requestOptions, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            json: () => Promise.resolve(JSON.parse(data))
          });
        });
      });
      
      req.on('error', reject);
      req.end();
    });
  };
}

// Run het script
fetchCryptoData().catch(console.error);