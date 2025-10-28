interface MarketData {
  name: string;
  symbol: string;
  current_price: number;
  market_cap: number;
  volume_24h: number;
  price_change_24h: number;
  price_change_7d: number;
  price_change_30d: number;
  last_updated: string;
  data_source: string;
}

interface PriceCache {
  data: MarketData;
  timestamp: number;
}

class RealTimePriceFetcher {
  private cache: Map<string, PriceCache> = new Map();
  private readonly CACHE_TTL = 60000;
  private readonly REQUEST_TIMEOUT = 8000;
  private readonly MAX_RETRIES = 2;

  async fetchMarketData(coinId: string, retryCount = 0): Promise<MarketData | null> {
    const cached = this.getCachedData(coinId);
    if (cached) {
      console.log(`Using cached data for ${coinId}`);
      return cached;
    }

    const sources = [
      () => this.fetchFromCoinGecko(coinId),
      () => this.fetchFromCoinGeckoSimple(coinId),
      () => this.fetchFromFallbackAPI(coinId)
    ];

    for (const fetchFn of sources) {
      try {
        const data = await this.fetchWithTimeout(fetchFn(), this.REQUEST_TIMEOUT);
        if (data && this.validateMarketData(data)) {
          this.setCachedData(coinId, data);
          return data;
        }
      } catch (error) {
        console.warn(`Failed to fetch from source:`, error);
        continue;
      }
    }

    if (retryCount < this.MAX_RETRIES) {
      await this.sleep(1000 * (retryCount + 1));
      return this.fetchMarketData(coinId, retryCount + 1);
    }

    console.error(`All API sources failed for ${coinId}`);
    return null;
  }

  private async fetchFromCoinGecko(coinId: string): Promise<MarketData | null> {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${coinId}?localization=false&tickers=false&community_data=false&developer_data=false&sparkline=false`,
      {
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API returned ${response.status}`);
    }

    const data = await response.json();

    if (!data.market_data?.current_price?.usd) {
      throw new Error('Invalid data structure from CoinGecko');
    }

    return {
      name: data.name,
      symbol: data.symbol,
      current_price: data.market_data.current_price.usd,
      market_cap: data.market_data.market_cap?.usd || 0,
      volume_24h: data.market_data.total_volume?.usd || 0,
      price_change_24h: data.market_data.price_change_percentage_24h || 0,
      price_change_7d: data.market_data.price_change_percentage_7d || 0,
      price_change_30d: data.market_data.price_change_percentage_30d || 0,
      last_updated: new Date().toISOString(),
      data_source: 'CoinGecko'
    };
  }

  private async fetchFromCoinGeckoSimple(coinId: string): Promise<MarketData | null> {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`,
      {
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    if (!response.ok) {
      throw new Error(`CoinGecko Simple API returned ${response.status}`);
    }

    const data = await response.json();

    if (!data[coinId]?.usd) {
      throw new Error('Invalid data from CoinGecko Simple API');
    }

    const coinData = data[coinId];

    return {
      name: this.getCoinName(coinId),
      symbol: this.getCoinSymbol(coinId),
      current_price: coinData.usd,
      market_cap: coinData.usd_market_cap || 0,
      volume_24h: coinData.usd_24h_vol || 0,
      price_change_24h: coinData.usd_24h_change || 0,
      price_change_7d: 0,
      price_change_30d: 0,
      last_updated: new Date().toISOString(),
      data_source: 'CoinGecko Simple'
    };
  }

  private async fetchFromFallbackAPI(coinId: string): Promise<MarketData | null> {
    const response = await fetch(
      `https://api.coincap.io/v2/assets/${this.convertCoinIdToCoinCap(coinId)}`
    );

    if (!response.ok) {
      throw new Error(`CoinCap API returned ${response.status}`);
    }

    const result = await response.json();
    const data = result.data;

    if (!data?.priceUsd) {
      throw new Error('Invalid data from CoinCap');
    }

    return {
      name: data.name,
      symbol: data.symbol.toLowerCase(),
      current_price: parseFloat(data.priceUsd),
      market_cap: parseFloat(data.marketCapUsd || '0'),
      volume_24h: parseFloat(data.volumeUsd24Hr || '0'),
      price_change_24h: parseFloat(data.changePercent24Hr || '0'),
      price_change_7d: 0,
      price_change_30d: 0,
      last_updated: new Date().toISOString(),
      data_source: 'CoinCap'
    };
  }

  private convertCoinIdToCoinCap(coinId: string): string {
    const mapping: Record<string, string> = {
      'bitcoin': 'bitcoin',
      'ethereum': 'ethereum',
      'solana': 'solana',
      'cardano': 'cardano',
      'polkadot': 'polkadot',
      'avalanche-2': 'avalanche',
      'chainlink': 'chainlink',
      'matic-network': 'polygon',
      'near': 'near-protocol',
      'cosmos': 'cosmos',
      'gala': 'gala',
      'apecoin': 'apecoin'
    };

    return mapping[coinId] || coinId;
  }

  private getCoinName(coinId: string): string {
    const names: Record<string, string> = {
      'bitcoin': 'Bitcoin',
      'ethereum': 'Ethereum',
      'solana': 'Solana',
      'cardano': 'Cardano',
      'polkadot': 'Polkadot',
      'avalanche-2': 'Avalanche',
      'chainlink': 'Chainlink',
      'matic-network': 'Polygon',
      'near': 'NEAR Protocol',
      'cosmos': 'Cosmos',
      'gala': 'Gala',
      'apecoin': 'ApeCoin'
    };

    return names[coinId] || coinId.charAt(0).toUpperCase() + coinId.slice(1);
  }

  private getCoinSymbol(coinId: string): string {
    const symbols: Record<string, string> = {
      'bitcoin': 'btc',
      'ethereum': 'eth',
      'solana': 'sol',
      'cardano': 'ada',
      'polkadot': 'dot',
      'avalanche-2': 'avax',
      'chainlink': 'link',
      'matic-network': 'matic',
      'near': 'near',
      'cosmos': 'atom',
      'gala': 'gala',
      'apecoin': 'ape'
    };

    return symbols[coinId] || coinId;
  }

  private validateMarketData(data: MarketData): boolean {
    if (!data || typeof data.current_price !== 'number') {
      return false;
    }

    if (data.current_price <= 0 || data.current_price > 10000000) {
      return false;
    }

    if (isNaN(data.current_price) || !isFinite(data.current_price)) {
      return false;
    }

    return true;
  }

  private getCachedData(coinId: string): MarketData | null {
    const cached = this.cache.get(coinId);
    if (!cached) return null;

    const age = Date.now() - cached.timestamp;
    if (age > this.CACHE_TTL) {
      this.cache.delete(coinId);
      return null;
    }

    return cached.data;
  }

  private setCachedData(coinId: string, data: MarketData): void {
    this.cache.set(coinId, {
      data,
      timestamp: Date.now()
    });
  }

  private async fetchWithTimeout<T>(promise: Promise<T>, timeout: number): Promise<T> {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), timeout);
    });

    return Promise.race([promise, timeoutPromise]);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheStats(): { size: number; coins: string[] } {
    return {
      size: this.cache.size,
      coins: Array.from(this.cache.keys())
    };
  }
}

export const realTimePriceFetcher = new RealTimePriceFetcher();
