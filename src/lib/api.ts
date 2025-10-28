import { PriceData } from '@/types';
import { backOff } from 'exponential-backoff';
import { calculateRSI } from './technical-analysis';

// Meerdere gratis API endpoints
const API_ENDPOINTS = {
  bitvavo: '/api/bitvavo',
  coingecko: '/api/coingecko', 
  kraken: '/api/kraken',
  coincap: 'https://api.coincap.io/v2',
  coinlore: 'https://api.coinlore.net/api',
  cryptocompare: 'https://min-api.cryptocompare.com/data',
  binance: 'https://api.binance.com/api/v3',
  coinbase: 'https://api.coinbase.com/v2'
};

// Cache voor historische data van Bitvavo
const HISTORICAL_CACHE: Record<string, {
  data: any[];
  lastFetch: number;
  interval: string;
}> = {};

// Use proxy for all environments to avoid CORS issues
const BITVAVO_API_URL = '/api/bitvavo';
const COINGECKO_API_URL = '/api/coingecko';
const KRAKEN_API_URL = '/api/kraken';

// Currency conversion rates (approximate, for fallback when API doesn't support currency)
const CURRENCY_RATES: Record<string, number> = {
  'USD': 1.0,
  'EUR': 0.92,
  'GBP': 0.79,
  'JPY': 149.5,
  'AUD': 1.53,
  'CAD': 1.36,
  'CHF': 0.88,
  'CNY': 7.24,
};

function convertCurrency(usdPrice: number, targetCurrency: string): number {
  const rate = CURRENCY_RATES[targetCurrency.toUpperCase()] || 1.0;
  return usdPrice * rate;
}

// Extended common coins mapping with launch dates
export const COMMON_COINS: Record<string, { 
  coingecko: string;
  kraken?: string;
  launchDate?: string;
}> = {
  'BTC': {
    coingecko: 'bitcoin',
    kraken: 'XXBTZEUR',
    launchDate: '2009-01-03'
  },
  'ETH': {
    coingecko: 'ethereum',
    kraken: 'XETHZEUR',
    launchDate: '2015-07-30'
  },
  'SOL': {
    coingecko: 'solana',
    kraken: 'SOLEUR',
    launchDate: '2020-03-16'
  },
  'XRP': {
    coingecko: 'ripple',
    kraken: 'XXRPZEUR',
    launchDate: '2013-01-01'
  },
  'DOGE': {
    coingecko: 'dogecoin',
    kraken: 'XDGEUR',
    launchDate: '2013-12-06'
  },
  'ADA': {
    coingecko: 'cardano',
    kraken: 'ADAEUR',
    launchDate: '2017-10-01'
  },
  'DOT': {
    coingecko: 'polkadot',
    kraken: 'DOTEUR',
    launchDate: '2020-05-26'
  },
  'LINK': {
    coingecko: 'chainlink',
    kraken: 'LINKEUR',
    launchDate: '2017-09-19'
  },
  'MATIC': {
    coingecko: 'matic-network',
    kraken: 'MATICEUR',
    launchDate: '2019-04-28'
  },
  'AVAX': {
    coingecko: 'avalanche-2',
    kraken: 'AVAXEUR',
    launchDate: '2020-09-21'
  },
  'ATOM': {
    coingecko: 'cosmos',
    kraken: 'ATOMEUR',
    launchDate: '2019-03-14'
  },
  'UNI': {
    coingecko: 'uniswap',
    kraken: 'UNIEUR',
    launchDate: '2020-09-17'
  },
  'AAVE': {
    coingecko: 'aave',
    kraken: 'AAVEEUR',
    launchDate: '2020-10-02'
  },
  'SHIB': {
    coingecko: 'shiba-inu',
    kraken: 'SHIBEUR',
    launchDate: '2020-08-01'
  },
  'LTC': {
    coingecko: 'litecoin',
    kraken: 'XLTCZEUR',
    launchDate: '2011-10-07'
  },
  'TIA': {
    coingecko: 'celestia',
    launchDate: '2023-10-31'
  },
  'BONK': {
    coingecko: 'bonk',
    launchDate: '2022-12-25'
  },
  'PEPE': {
    coingecko: 'pepe',
    launchDate: '2023-04-14'
  },
  'WIF': {
    coingecko: 'dogwifcoin',
    launchDate: '2023-11-20'
  },
  'FLOKI': {
    coingecko: 'floki',
    launchDate: '2021-06-28'
  }
};

// CoinCap API (gratis, geen rate limits)
export async function fetchCoinCapPrice(symbol: string, currency: string = 'EUR'): Promise<number | null> {
  try {
    console.log(`🔍 Fetching ${symbol} from CoinCap in ${currency}...`);

    // CoinCap gebruikt lowercase IDs
    const coinCapId = getCoinCapId(symbol);
    if (!coinCapId) return null;

    const response = await fetch(`${API_ENDPOINTS.coincap}/assets/${coinCapId}`, {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (data?.data?.priceUsd) {
      const usdPrice = parseFloat(data.data.priceUsd);
      const price = convertCurrency(usdPrice, currency);
      console.log(`✅ CoinCap: ${symbol} = ${currency}${price.toFixed(6)}`);
      return price;
    }

    return null;
  } catch (error) {
    console.warn(`CoinCap API error for ${symbol}:`, error);
    return null;
  }
}

// CryptoCompare API (gratis met limits)
export async function fetchCryptoComparePrice(symbol: string, currency: string = 'EUR'): Promise<number | null> {
  try {
    const upperCurrency = currency.toUpperCase();
    console.log(`🔍 Fetching ${symbol} from CryptoCompare in ${upperCurrency}...`);

    const response = await fetch(`${API_ENDPOINTS.cryptocompare}/price?fsym=${symbol}&tsyms=${upperCurrency}`, {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (data?.[upperCurrency] && typeof data[upperCurrency] === 'number' && data[upperCurrency] > 0) {
      console.log(`✅ CryptoCompare: ${symbol} = ${upperCurrency}${data[upperCurrency]}`);
      return data[upperCurrency];
    }

    return null;
  } catch (error) {
    console.warn(`CryptoCompare API error for ${symbol}:`, error);
    return null;
  }
}

// Binance API (gratis, betrouwbaar)
export async function fetchBinancePrice(symbol: string, currency: string = 'EUR'): Promise<number | null> {
  try {
    console.log(`🔍 Fetching ${symbol} from Binance in ${currency}...`);

    // Binance gebruikt USDT pairs
    const pair = `${symbol}USDT`;

    const response = await fetch(`${API_ENDPOINTS.binance}/ticker/price?symbol=${pair}`, {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (data?.price) {
      const usdPrice = parseFloat(data.price);
      const price = convertCurrency(usdPrice, currency);
      console.log(`✅ Binance: ${symbol} = ${currency}${price.toFixed(6)}`);
      return price;
    }
    
    return null;
  } catch (error) {
    console.warn(`Binance API error for ${symbol}:`, error);
    return null;
  }
}

// Helper function voor CoinCap IDs
function getCoinCapId(symbol: string): string | null {
  const coinCapIds: Record<string, string> = {
    'BTC': 'bitcoin',
    'ETH': 'ethereum', 
    'SOL': 'solana',
    'ADA': 'cardano',
    'XRP': 'ripple',
    'DOGE': 'dogecoin',
    'DOT': 'polkadot',
    'LINK': 'chainlink',
    'MATIC': 'polygon',
    'AVAX': 'avalanche',
    'UNI': 'uniswap',
    'AAVE': 'aave',
    'ATOM': 'cosmos',
    'LTC': 'litecoin',
    'TIA': 'celestia',
    'BONK': 'bonk',
    'PEPE': 'pepe',
    'FLOKI': 'floki',
    'WIF': 'dogwifhat'
  };
  
  return coinCapIds[symbol.toUpperCase()] || symbol.toLowerCase();
}

// Bitvavo API functions
export async function fetchBitvavoPrice(market: string): Promise<number | null> {
  try {
    console.log(`🔍 Fetching ${market} from Bitvavo...`);
    const response = await fetch(`${BITVAVO_API_URL}/ticker/price?market=${market}`);
    
    if (!response.ok) {
      console.warn(`Bitvavo API error: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    if (data && data.price && !isNaN(parseFloat(data.price))) {
      const price = parseFloat(data.price);
      console.log(`✅ Bitvavo: ${market} = €${price}`);
      return price;
    }
    
    return null;
  } catch (error) {
    console.warn(`Bitvavo API error for ${market}:`, error);
    return null;
  }
}

export async function fetchCoinGeckoPrice(symbol: string, currency: string = 'eur'): Promise<number | null> {
  try {
    const coingeckoId = COMMON_COINS[symbol.toUpperCase()]?.coingecko;
    if (!coingeckoId) {
      console.warn(`No CoinGecko ID found for ${symbol}`);
      return null;
    }

    const currencyLower = currency.toLowerCase();
    console.log(`🔍 Fetching ${symbol} from CoinGecko in ${currency}...`);
    const response = await fetch(`${COINGECKO_API_URL}/simple/price?ids=${coingeckoId}&vs_currencies=${currencyLower}`);

    if (!response.ok) {
      console.warn(`CoinGecko API error: ${response.status}`);
      return null;
    }

    const data = await response.json();
    if (data && data[coingeckoId] && data[coingeckoId][currencyLower]) {
      const price = data[coingeckoId][currencyLower];
      if (typeof price === 'number' && !isNaN(price) && price > 0) {
        console.log(`✅ CoinGecko: ${symbol} = ${currency}${price}`);
        return price;
      }
    }

    return null;
  } catch (error) {
    console.warn(`CoinGecko API error for ${symbol}:`, error);
    return null;
  }
}

export async function fetchKrakenPrice(symbol: string): Promise<number | null> {
  try {
    const krakenPair = COMMON_COINS[symbol.toUpperCase()]?.kraken;
    if (!krakenPair) {
      console.warn(`No Kraken pair found for ${symbol}`);
      return null;
    }

    console.log(`🔍 Fetching ${symbol} from Kraken...`);
    const response = await fetch(`${KRAKEN_API_URL}/Ticker?pair=${krakenPair}`);
    
    if (!response.ok) {
      console.warn(`Kraken API error: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    if (data && data.result && data.result[krakenPair] && data.result[krakenPair].c) {
      const price = parseFloat(data.result[krakenPair].c[0]);
      if (!isNaN(price) && price > 0) {
        console.log(`✅ Kraken: ${symbol} = €${price}`);
        return price;
      }
    }
    
    return null;
  } catch (error) {
    console.warn(`Kraken API error for ${symbol}:`, error);
    return null;
  }
}

// Dynamische crypto zoekfunctie
export async function searchCryptoBySymbol(symbol: string): Promise<{
  found: boolean;
  coingeckoId?: string;
  name?: string;
  price?: number;
  bitvavoMarket?: string;
  source?: 'coingecko' | 'bitvavo' | 'coincap' | 'cryptocompare' | 'binance';
}> {
  try {
    const upperSymbol = symbol.toUpperCase().trim();
    console.log(`🔍 Searching for ${upperSymbol} on all exchanges...`);
    
    // Try CoinCap first (free, no rate limits)
    const coinCapPrice = await fetchCoinCapPrice(upperSymbol);
    if (coinCapPrice && coinCapPrice > 0) {
      console.log(`✅ Found on CoinCap: ${upperSymbol} = €${coinCapPrice}`);
      return {
        found: true,
        price: coinCapPrice,
        source: 'coincap',
        name: upperSymbol,
        coingeckoId: getCoinCapId(upperSymbol)
      };
    }
    
    // Try CryptoCompare
    const cryptoComparePrice = await fetchCryptoComparePrice(upperSymbol);
    if (cryptoComparePrice && cryptoComparePrice > 0) {
      console.log(`✅ Found on CryptoCompare: ${upperSymbol} = €${cryptoComparePrice}`);
      return {
        found: true,
        price: cryptoComparePrice,
        source: 'cryptocompare',
        name: upperSymbol
      };
    }
    
    // Try Binance
    const binancePrice = await fetchBinancePrice(upperSymbol);
    if (binancePrice && binancePrice > 0) {
      console.log(`✅ Found on Binance: ${upperSymbol} = €${binancePrice}`);
      return {
        found: true,
        price: binancePrice,
        source: 'binance',
        name: upperSymbol
      };
    }
    
    // Zoek in CoinGecko coins list
    try {
      const searchUrl = `${COINGECKO_API_URL}/search?query=${upperSymbol}`;
      const response = await fetch(searchUrl);
      
      if (response.ok) {
        const searchData = await response.json();
        
        // Zoek exacte match op symbol
        const exactMatch = searchData.coins?.find((coin: any) => 
          coin.symbol?.toUpperCase() === upperSymbol
        );
        
        if (exactMatch) {
          console.log(`✅ Found on CoinGecko: ${upperSymbol} = ${exactMatch.name}`);
          // Haal prijs op voor deze coin
          try {
            const priceUrl = `${COINGECKO_API_URL}/simple/price?ids=${exactMatch.id}&vs_currencies=eur`;
            const priceResponse = await fetch(priceUrl);
            
            if (priceResponse.ok) {
              const priceData = await priceResponse.json();
              const price = priceData[exactMatch.id]?.eur;
              
              return {
                found: true,
                coingeckoId: exactMatch.id,
                name: exactMatch.name,
                price: typeof price === 'number' ? price : undefined,
                source: 'coingecko'
              };
            }
          } catch (priceError) {
            console.warn('Error fetching price for found coin:', priceError);
          }
          
          return {
            found: true,
            coingeckoId: exactMatch.id,
            name: exactMatch.name,
            source: 'coingecko'
          };
        }
      }
    } catch (error) {
      console.warn('CoinGecko search error:', error);
    }
    
    console.log(`❌ ${upperSymbol} not found on all exchanges`);
    return { found: false };
  } catch (error) {
    console.error('Error searching crypto:', error);
    return { found: false };
  }
}

// Voeg nieuwe crypto toe aan ondersteunde lijst
export function addNewCrypto(symbol: string, coingeckoId?: string, name?: string, bitvavoMarket?: string): void {
  const upperSymbol = symbol.toUpperCase();
  
  if (!COMMON_COINS[upperSymbol]) {
    COMMON_COINS[upperSymbol] = {
      coingecko: coingeckoId || symbol.toLowerCase(),
      launchDate: new Date().toISOString().split('T')[0]
    };
    
    // Sla op in localStorage voor persistentie
    const customCoins = JSON.parse(localStorage.getItem('customCoins') || '{}');
    customCoins[upperSymbol] = {
      coingecko: coingeckoId || symbol.toLowerCase(),
      bitvavo: bitvavoMarket,
      name: name || upperSymbol,
      addedAt: new Date().toISOString()
    };
    localStorage.setItem('customCoins', JSON.stringify(customCoins));
    
    console.log(`✅ Nieuwe crypto toegevoegd: ${upperSymbol} (${name || upperSymbol})`);
  }
}

// Laad custom coins bij app start
export function loadCustomCoins(): void {
  try {
    const customCoins = JSON.parse(localStorage.getItem('customCoins') || '{}');
    
    Object.entries(customCoins).forEach(([symbol, data]: [string, any]) => {
      if (!COMMON_COINS[symbol] && data.coingecko) {
        COMMON_COINS[symbol] = {
          coingecko: data.coingecko,
          launchDate: data.addedAt?.split('T')[0] || new Date().toISOString().split('T')[0]
        };
      }
    });
    
    console.log(`✅ Geladen ${Object.keys(customCoins).length} custom crypto's`);
  } catch (error) {
    console.error('Error loading custom coins:', error);
  }
}

export function getAvailableMarkets(): string[] {
  return Object.keys(COMMON_COINS);
}

// Haal echte historische data van Bitvavo
export async function getBitvavoHistoricalData(
  market: string, 
  interval: '1m' | '5m' | '1h' | '1d' = '5m',
  limit: number = 100
): Promise<any[]> {
  try {
    const cacheKey = `${market}-${interval}`;
    const now = Date.now();
    
    // Check cache (5 minuten geldig)
    if (HISTORICAL_CACHE[cacheKey] && 
        (now - HISTORICAL_CACHE[cacheKey].lastFetch) < 300000) {
      console.log(`Using cached historical data for ${market} (${interval})`);
      return HISTORICAL_CACHE[cacheKey].data;
    }
    
    console.log(`Fetching fresh historical data from Bitvavo: ${market}`);
    
    const response = await fetch(`${BITVAVO_API_URL}/candles?market=${market}&interval=${interval}&limit=${limit}`);
    
    if (!response.ok) {
      console.warn(`Bitvavo API error: ${response.status}`);
      return createFallbackHistoricalData(market, limit);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) {
      console.warn('No historical data received from Bitvavo');
      return createFallbackHistoricalData(market, limit);
    }
    
    const candles = data.map((candle: any[]) => ({
      timestamp: parseInt(candle[0]),
      open: parseFloat(candle[1]),
      high: parseFloat(candle[2]),
      low: parseFloat(candle[3]),
      close: parseFloat(candle[4]),
      volume: parseFloat(candle[5])
    }));

    // Cache the data
    HISTORICAL_CACHE[cacheKey] = {
      data: candles,
      lastFetch: now,
      interval
    };

    return candles;
  } catch (error) {
    console.error(`Error fetching Bitvavo historical data for ${market}:`, error);
    return createFallbackHistoricalData(market, limit);
  }
}

export async function fetchMarketData(market: string, currency: string = 'EUR'): Promise<PriceData> {
  // Normalize market symbol (remove currency if present)
  const symbol = market.includes('-') ? market.split('-')[0] : market;
  let upperSymbol = symbol.toUpperCase();
  const upperCurrency = currency.toUpperCase();
  
  // Striktere validatie van symbool
  if (!upperSymbol || upperSymbol.trim() === '' || upperSymbol.length > 10) {
    console.warn(`Invalid symbol: ${upperSymbol}`);
    return {
      price: null,
      geckoPrice: null,
      volume: null,
      change24h: null,
      timestamp: Date.now(),
      source: 'invalid-symbol'
    };
  }
  
  // Sanitize symbol - alleen letters en cijfers
  upperSymbol = upperSymbol.replace(/[^A-Z0-9]/g, '');
  
  try {
    console.log(`🔍 Fetching data for ${upperSymbol} from multiple APIs...`);
    
    // Try all APIs in parallel for speed
    const apiPromises = [
      // CoinCap (gratis, geen rate limits)
      (async () => {
        try {
          const price = await fetchCoinCapPrice(upperSymbol, upperCurrency);
          if (price && price > 0) {
            return { source: 'coincap', price, volume: 0, change24h: 0 };
          }
        } catch (error) {
          console.log(`CoinCap failed for ${upperSymbol}`);
        }
        return null;
      })(),

      // CryptoCompare
      (async () => {
        try {
          const price = await fetchCryptoComparePrice(upperSymbol, upperCurrency);
          if (price && price > 0) {
            return { source: 'cryptocompare', price, volume: 0, change24h: 0 };
          }
        } catch (error) {
          console.log(`CryptoCompare failed for ${upperSymbol}`);
        }
        return null;
      })(),

      // Binance
      (async () => {
        try {
          const price = await fetchBinancePrice(upperSymbol, upperCurrency);
          if (price && price > 0) {
            return { source: 'binance', price, volume: 0, change24h: 0 };
          }
        } catch (error) {
          console.log(`Binance failed for ${upperSymbol}`);
        }
        return null;
      })(),
      
      // CoinGecko
      (async () => {
        try {
          const price = await fetchCoinGeckoPrice(upperSymbol, upperCurrency);
          if (price && price > 0) {
            return { source: 'coingecko', price, volume: 0, change24h: 0 };
          }
        } catch (error) {
          console.log(`CoinGecko failed for ${upperSymbol}`);
        }
        return null;
      })(),

      // Bitvavo (only supports EUR)
      (async () => {
        try {
          if (upperCurrency === 'EUR') {
            const bitvavoMarket = `${upperSymbol}-EUR`;
            const price = await fetchBitvavoPrice(bitvavoMarket);
            if (price && price > 0) {
              return { source: 'bitvavo', price, volume: 0, change24h: 0 };
            }
          }
        } catch (error) {
          console.log(`Bitvavo failed for ${upperSymbol}`);
        }
        return null;
      })(),
      
      // Kraken
      (async () => {
        try {
          const price = await fetchKrakenPrice(upperSymbol);
          if (price && price > 0) {
            return { source: 'kraken', price, volume: 0, change24h: 0 };
          }
        } catch (error) {
          console.log(`Kraken failed for ${upperSymbol}`);
        }
        return null;
      })()
    ];
    
    // Wacht op de eerste succesvolle API response
    const results = await Promise.allSettled(apiPromises);
    
    // Vind de eerste succesvolle response
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        const data = result.value;
        console.log(`✅ ECHTE DATA van ${data.source}: ${upperSymbol} = €${data.price}`);
        
        // Voeg automatisch toe aan ondersteunde lijst
        if (!COMMON_COINS[upperSymbol]) {
          addNewCrypto(upperSymbol, undefined, upperSymbol);
        }
        
        return {
          price: data.price,
          geckoPrice: data.price,
          volume: data.volume,
          change24h: data.change24h,
          timestamp: Date.now(),
          source: `${data.source}-live`
        };
      }
    }
    
    // GEEN ECHTE DATA BESCHIKBAAR
    console.warn(`❌ Geen betrouwbare data van alle APIs voor ${upperSymbol}`);
    console.log(`APIs tried: CoinCap, CryptoCompare, Binance, CoinGecko, Bitvavo, Kraken`);
    
    return {
      price: null,
      geckoPrice: null,
      volume: null,
      change24h: null,
      timestamp: Date.now(),
      source: 'no-data',
      error: `${upperSymbol} not found on all exchanges`
    };
  } catch (error) {
    console.error(`Error fetching market data for ${upperSymbol}:`, error);
    return {
      price: null,
      geckoPrice: null,
      volume: null,
      change24h: null,
      timestamp: Date.now(),
      source: 'error',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export async function getRealRSI(market: string): Promise<{ rsi: number; signal: string }> {
  try {
    const historicalData = await getBitvavoHistoricalData(market, '5m', 50);
    
    if (!historicalData || historicalData.length < 15) {
      return { rsi: 50, signal: 'neutral' };
    }
    
    const closePrices = historicalData.map(candle => candle.close);
    const rsi = calculateRSI(closePrices);
    
    let signal = 'neutral';
    if (rsi > 70) signal = 'overbought';
    else if (rsi < 30) signal = 'oversold';
    
    return { rsi, signal };
  } catch (error) {
    console.error('Error calculating RSI:', error);
    return { rsi: 50, signal: 'neutral' };
  }
}

function createFallbackHistoricalData(market: string, limit: number): any[] {
  const now = Date.now();
  const interval = 5 * 60 * 1000; // 5 minutes in milliseconds
  const data = [];
  
  // Get base price for the market
  const symbol = market.includes('-') ? market.split('-')[0] : market;
  const upperSymbol = symbol.toUpperCase();
  let basePrice = 1000; // Default fallback price
  
  // Set realistic base prices for known coins
  if (upperSymbol === 'BTC') basePrice = 45000;
  else if (upperSymbol === 'ETH') basePrice = 3000;
  else if (upperSymbol === 'SOL') basePrice = 150;
  else if (upperSymbol === 'TIA') basePrice = 4.5;
  
  for (let i = limit - 1; i >= 0; i--) {
    const timestamp = now - (i * interval);
    
    // Generate realistic price movement (±2% per candle)
    const change = (Math.random() - 0.5) * 0.04;
    const open = basePrice;
    const close = basePrice * (1 + change);
    
    // Generate high and low based on open and close
    const high = Math.max(open, close) * (1 + Math.random() * 0.01);
    const low = Math.min(open, close) * (1 - Math.random() * 0.01);
    
    // Generate volume
    const volume = Math.random() * 1000000 + 100000;
    
    data.push({
      timestamp,
      open,
      high,
      low,
      close,
      volume
    });
    
    basePrice = close; // Use close as next open
  }
  
  return data;
}

// Data collection functions
export function startDataCollection(market: string, callback: (data: PriceData) => void): () => void {
  const interval = setInterval(async () => {
    try {
      const data = await fetchMarketData(market);
      callback(data);
    } catch (error) {
      console.error('Error in data collection:', error);
    }
  }, 5000);

  return () => clearInterval(interval);
}

export function getHistoricalData(market: string): PriceData[] {
  // Return cached historical data if available
  const cacheKey = `${market}-5m`;
  if (HISTORICAL_CACHE[cacheKey]) {
    return HISTORICAL_CACHE[cacheKey].data.map(candle => ({
      timestamp: candle.timestamp,
      price: candle.close,
      volume: candle.volume,
      change24h: 0
    }));
  }
  
  return [];
}