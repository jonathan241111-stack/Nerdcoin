// Netlify Function om pre-cached data te serveren aan de frontend
exports.handler = async (event, context) => {
  const { symbol } = event.queryStringParameters || {};
  
  try {
    // In een echte implementatie zou je hier data uit een database of cache halen
    // Voor nu simuleren we dat de data al beschikbaar is
    
    if (!symbol) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({
          error: 'Symbol parameter is required'
        })
      };
    }
    
    // Simuleer pre-cached data die al op de server beschikbaar is
    const preCachedData = {
      bitcoin: { eur: 45000, eur_24h_change: 2.5, eur_24h_vol: 28000000000 },
      ethereum: { eur: 3000, eur_24h_change: 3.2, eur_24h_vol: 15000000000 },
      solana: { eur: 150, eur_24h_change: 5.1, eur_24h_vol: 2000000000 },
      cardano: { eur: 0.65, eur_24h_change: 1.8, eur_24h_vol: 800000000 },
      ripple: { eur: 2.75, eur_24h_change: 8.1, eur_24h_vol: 5000000000 }
    };
    
    const symbolLower = symbol.toLowerCase();
    const data = preCachedData[symbolLower];
    
    if (!data) {
      return {
        statusCode: 404,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({
          error: `No pre-cached data available for ${symbol}`
        })
      };
    }
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=60' // Cache 1 minuut
      },
      body: JSON.stringify({
        [symbolLower]: data,
        cached_at: new Date().toISOString(),
        source: 'netlify-pre-cache'
      })
    };
    
  } catch (error) {
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        error: error.message
      })
    };
  }
};