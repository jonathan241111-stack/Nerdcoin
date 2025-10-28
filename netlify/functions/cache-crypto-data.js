const fetch = require('node-fetch');

// Netlify Function die periodiek crypto data ophaalt en cachet
exports.handler = async (event, context) => {
  console.log('🚀 Starting server-side crypto data caching...');
  
  try {
    // Lijst van alle belangrijke crypto's die we willen pre-cachen
    const cryptoSymbols = [
      'bitcoin', 'ethereum', 'solana', 'cardano', 'ripple', 'dogecoin', 
      'polkadot', 'chainlink', 'uniswap', 'aave', 'matic-network', 
      'avalanche-2', 'cosmos', 'shiba-inu', 'litecoin', 'stellar',
      'tezos', 'algorand', 'near', 'filecoin', 'decentraland',
      'the-sandbox', 'axie-infinity', 'apecoin', 'gala', 'enjincoin',
      'chiliz', 'flow', 'theta-token', 'vechain', 'hedera-hashgraph',
      'harmony', 'zilliqa', 'elrond-erd-2', 'kava', 'qtum', 'icon',
      'ontology', '0x', 'basic-attention-token', 'curve-dao-token',
      'havven', 'compound-governance-token', 'yearn-finance', 'uma',
      'sushi', '1inch', 'ankr', 'republic-protocol', 'balancer',
      'bancor', 'kusama', 'storj', 'ocean-protocol', 'alpha-finance',
      'audius', 'pax-gold'
    ];
    
    const cachedData = {};
    const errors = [];
    
    // Haal data op voor alle crypto's in batches om rate limits te vermijden
    const batchSize = 10;
    for (let i = 0; i < cryptoSymbols.length; i += batchSize) {
      const batch = cryptoSymbols.slice(i, i + batchSize);
      const batchIds = batch.join(',');
      
      try {
        console.log(`Fetching batch ${Math.floor(i/batchSize) + 1}: ${batchIds}`);
        
        const response = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${batchIds}&vs_currencies=eur&include_24hr_vol=true&include_24hr_change=true&include_market_cap=true`,
          {
            headers: {
              'Accept': 'application/json',
              'User-Agent': 'CryptoTradingApp/1.0'
            }
          }
        );
        
        if (response.ok) {
          const batchData = await response.json();
          Object.assign(cachedData, batchData);
          console.log(`✅ Successfully cached data for batch: ${batchIds}`);
        } else {
          console.warn(`⚠️ Failed to fetch batch: ${batchIds} (${response.status})`);
          errors.push(`Batch ${batchIds}: ${response.status}`);
        }
        
        // Wacht 200ms tussen batches om rate limits te respecteren
        await new Promise(resolve => setTimeout(resolve, 200));
        
      } catch (error) {
        console.error(`❌ Error fetching batch ${batchIds}:`, error);
        errors.push(`Batch ${batchIds}: ${error.message}`);
      }
    }
    
    // Haal ook trending data op
    try {
      const trendingResponse = await fetch('https://api.coingecko.com/api/v3/search/trending');
      if (trendingResponse.ok) {
        const trendingData = await trendingResponse.json();
        cachedData['_trending'] = trendingData;
        console.log('✅ Successfully cached trending data');
      }
    } catch (error) {
      console.warn('⚠️ Failed to fetch trending data:', error);
      errors.push(`Trending data: ${error.message}`);
    }
    
    // Haal global market data op
    try {
      const globalResponse = await fetch('https://api.coingecko.com/api/v3/global');
      if (globalResponse.ok) {
        const globalData = await globalResponse.json();
        cachedData['_global'] = globalData;
        console.log('✅ Successfully cached global market data');
      }
    } catch (error) {
      console.warn('⚠️ Failed to fetch global data:', error);
      errors.push(`Global data: ${error.message}`);
    }
    
    const successCount = Object.keys(cachedData).length;
    const timestamp = new Date().toISOString();
    
    console.log(`🎉 Server-side caching completed!`);
    console.log(`✅ Successfully cached: ${successCount} items`);
    console.log(`❌ Errors: ${errors.length}`);
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
      body: JSON.stringify({
        success: true,
        timestamp,
        cached_items: successCount,
        errors: errors.length,
        error_details: errors,
        message: `Successfully pre-cached ${successCount} crypto data items on server`,
        data: cachedData
      })
    };
    
  } catch (error) {
    console.error('❌ Server-side caching failed:', error);
    
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      })
    };
  }
};