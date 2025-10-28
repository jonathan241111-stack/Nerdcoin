import { backOff } from 'exponential-backoff';

interface APIConfig {
  name: string;
  baseUrl: string;
  apiKey?: string;
  rateLimit: number;
  retries: number;
  timeout: number;
}

interface NewsItem {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
  imageUrl?: string;
  cryptoSymbol?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  category?: string;
}

export class MultiAPIAggregator {
  private apis: Map<string, APIConfig> = new Map();
  private requestCounts: Map<string, number> = new Map();
  private lastResetTime: Map<string, number> = new Map();

  constructor() {
    this.initializeAPIs();
  }

  private initializeAPIs() {
    // CoinGecko API (FREE - No key required, 10-50 calls/minute)
    this.apis.set('coingecko', {
      name: 'CoinGecko',
      baseUrl: 'https://api.coingecko.com/api/v3',
      rateLimit: 50,
      retries: 3,
      timeout: 10000
    });

    // CoinMarketCap API (FREE tier - 333 calls/day)
    this.apis.set('coinmarketcap', {
      name: 'CoinMarketCap',
      baseUrl: 'https://pro-api.coinmarketcap.com/v1',
      apiKey: import.meta.env.VITE_COINMARKETCAP_API_KEY || 'demo',
      rateLimit: 30,
      retries: 3,
      timeout: 10000
    });

    // CryptoCompare API (FREE tier - 100,000 calls/month)
    this.apis.set('cryptocompare', {
      name: 'CryptoCompare',
      baseUrl: 'https://min-api.cryptocompare.com/data',
      apiKey: import.meta.env.VITE_CRYPTOCOMPARE_API_KEY || 'demo',
      rateLimit: 50,
      retries: 3,
      timeout: 10000
    });

    // CryptoPanic API (FREE tier - 1000 calls/day)
    this.apis.set('cryptopanic', {
      name: 'CryptoPanic',
      baseUrl: 'https://cryptopanic.com/api/v1',
      apiKey: import.meta.env.VITE_CRYPTOPANIC_API_KEY || 'demo',
      rateLimit: 40,
      retries: 3,
      timeout: 10000
    });

    // Crypto News API (FREE trial)
    this.apis.set('cryptonewsapi', {
      name: 'Crypto News API',
      baseUrl: 'https://cryptonews-api.com/api/v1',
      apiKey: import.meta.env.VITE_CRYPTONEWS_API_KEY || 'demo',
      rateLimit: 20,
      retries: 3,
      timeout: 10000
    });

    // CoinCap API (FREE - No key required)
    this.apis.set('coincap', {
      name: 'CoinCap',
      baseUrl: 'https://api.coincap.io/v2',
      rateLimit: 200,
      retries: 3,
      timeout: 10000
    });

    // Nomics API (FREE tier)
    this.apis.set('nomics', {
      name: 'Nomics',
      baseUrl: 'https://api.nomics.com/v1',
      apiKey: import.meta.env.VITE_NOMICS_API_KEY || 'demo',
      rateLimit: 10,
      retries: 3,
      timeout: 10000
    });

    // CoinDesk API (FREE)
    this.apis.set('coindesk', {
      name: 'CoinDesk',
      baseUrl: 'https://api.coindesk.com/v1',
      rateLimit: 30,
      retries: 3,
      timeout: 10000
    });

    // Binance API (FREE - High rate limits)
    this.apis.set('binance', {
      name: 'Binance',
      baseUrl: 'https://api.binance.com/api/v3',
      rateLimit: 1200,
      retries: 3,
      timeout: 10000
    });

    // Kraken API (FREE)
    this.apis.set('kraken', {
      name: 'Kraken',
      baseUrl: 'https://api.kraken.com/0/public',
      rateLimit: 15,
      retries: 3,
      timeout: 10000
    });

    // Coinbase API (FREE tier)
    this.apis.set('coinbase', {
      name: 'Coinbase',
      baseUrl: 'https://api.coinbase.com/v2',
      rateLimit: 10,
      retries: 3,
      timeout: 10000
    });

    // LunarCrush API (FREE tier - Social sentiment)
    this.apis.set('lunarcrush', {
      name: 'LunarCrush',
      baseUrl: 'https://api.lunarcrush.com/v2',
      apiKey: import.meta.env.VITE_LUNARCRUSH_API_KEY || 'demo',
      rateLimit: 20,
      retries: 3,
      timeout: 10000
    });

    // Alternative.me API (FREE - Fear & Greed Index)
    this.apis.set('alternative', {
      name: 'Alternative.me',
      baseUrl: 'https://api.alternative.me',
      rateLimit: 10,
      retries: 3,
      timeout: 10000
    });

    // RSS2JSON (FREE tier - RSS to JSON conversion)
    this.apis.set('rss2json', {
      name: 'RSS2JSON',
      baseUrl: 'https://api.rss2json.com/v1',
      apiKey: import.meta.env.VITE_RSS2JSON_API_KEY || 'demo',
      rateLimit: 10,
      retries: 3,
      timeout: 15000
    });
  }

  private async checkRateLimit(apiName: string): Promise<boolean> {
    const config = this.apis.get(apiName);
    if (!config) return false;

    const now = Date.now();
    const lastReset = this.lastResetTime.get(apiName) || 0;
    const count = this.requestCounts.get(apiName) || 0;

    // Reset counter every minute
    if (now - lastReset > 60000) {
      this.requestCounts.set(apiName, 0);
      this.lastResetTime.set(apiName, now);
      return true;
    }

    // Check if we've exceeded rate limit
    if (count >= config.rateLimit) {
      console.warn(`⚠️ Rate limit reached for ${config.name}. Waiting...`);
      return false;
    }

    return true;
  }

  private incrementRequestCount(apiName: string) {
    const count = this.requestCounts.get(apiName) || 0;
    this.requestCounts.set(apiName, count + 1);
  }

  private async fetchWithRetry(
    url: string,
    apiName: string,
    options: RequestInit = {}
  ): Promise<Response> {
    const config = this.apis.get(apiName);
    if (!config) throw new Error(`API ${apiName} not configured`);

    // Check rate limit
    if (!(await this.checkRateLimit(apiName))) {
      throw new Error(`Rate limit exceeded for ${apiName}`);
    }

    // Increment request count
    this.incrementRequestCount(apiName);

    // Use exponential backoff for retries
    return backOff(
      async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), config.timeout);

        try {
          const response = await fetch(url, {
            ...options,
            signal: controller.signal
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          return response;
        } catch (error) {
          clearTimeout(timeoutId);
          throw error;
        }
      },
      {
        numOfAttempts: config.retries,
        startingDelay: 1000,
        timeMultiple: 2,
        maxDelay: 10000
      }
    );
  }

  // ===== COINGECKO API =====
  async fetchCoinGeckoNews(limit: number = 20): Promise<NewsItem[]> {
    try {
      // CoinGecko doesn't have a news endpoint, but we can get status updates
      const response = await this.fetchWithRetry(
        `${this.apis.get('coingecko')?.baseUrl}/status_updates?per_page=${limit}`,
        'coingecko'
      );

      const data = await response.json();

      return data.status_updates?.map((item: any) => ({
        title: item.description || 'CoinGecko Update',
        description: item.description,
        url: item.project?.website || 'https://coingecko.com',
        publishedAt: item.created_at,
        source: 'CoinGecko',
        imageUrl: item.project?.image?.large,
        cryptoSymbol: item.project?.symbol?.toUpperCase()
      })) || [];
    } catch (error) {
      console.error('CoinGecko fetch error:', error);
      return [];
    }
  }

  // ===== CRYPTOCOMPARE API =====
  async fetchCryptoCompareNews(limit: number = 50): Promise<NewsItem[]> {
    try {
      const config = this.apis.get('cryptocompare');
      const url = `${config?.baseUrl}/v2/news/?lang=EN&api_key=${config?.apiKey}`;

      const response = await this.fetchWithRetry(url, 'cryptocompare');
      const data = await response.json();

      if (!data.Data) return [];

      return data.Data.slice(0, limit).map((item: any) => ({
        title: item.title,
        description: item.body?.substring(0, 300),
        url: item.url || item.guid,
        publishedAt: new Date(item.published_on * 1000).toISOString(),
        source: item.source_info?.name || item.source || 'CryptoCompare',
        imageUrl: item.imageurl,
        category: item.categories
      }));
    } catch (error) {
      console.error('CryptoCompare fetch error:', error);
      return [];
    }
  }

  // ===== CRYPTOPANIC API =====
  async fetchCryptoPanicNews(currencies?: string[], limit: number = 50): Promise<NewsItem[]> {
    try {
      const config = this.apis.get('cryptopanic');
      let url = `${config?.baseUrl}/posts/?auth_token=${config?.apiKey}&public=true`;

      if (currencies && currencies.length > 0) {
        url += `&currencies=${currencies.join(',')}`;
      }

      const response = await this.fetchWithRetry(url, 'cryptopanic');
      const data = await response.json();

      if (!data.results) return [];

      return data.results.slice(0, limit).map((item: any) => ({
        title: item.title,
        description: item.title,
        url: item.url,
        publishedAt: item.published_at,
        source: item.source?.title || 'CryptoPanic',
        cryptoSymbol: item.currencies?.[0]?.code,
        sentiment: this.determineSentiment(item.votes)
      }));
    } catch (error) {
      console.error('CryptoPanic fetch error:', error);
      return [];
    }
  }

  // ===== CRYPTO NEWS API =====
  async fetchCryptoNewsAPI(tickers?: string[], limit: number = 50): Promise<NewsItem[]> {
    try {
      const config = this.apis.get('cryptonewsapi');
      let url = `${config?.baseUrl}/news?token=${config?.apiKey}&items=${limit}`;

      if (tickers && tickers.length > 0) {
        url += `&tickers=${tickers.join(',')}`;
      }

      const response = await this.fetchWithRetry(url, 'cryptonewsapi');
      const data = await response.json();

      if (!data.data) return [];

      return data.data.map((item: any) => ({
        title: item.title,
        description: item.text,
        url: item.news_url,
        publishedAt: item.date,
        source: item.source_name || 'Crypto News',
        imageUrl: item.image_url,
        sentiment: item.sentiment,
        cryptoSymbol: item.tickers?.[0]
      }));
    } catch (error) {
      console.error('Crypto News API fetch error:', error);
      return [];
    }
  }

  // ===== LUNARCRUSH API =====
  async fetchLunarCrushSocialData(symbol: string): Promise<any> {
    try {
      const config = this.apis.get('lunarcrush');
      const url = `${config?.baseUrl}?data=assets&key=${config?.apiKey}&symbol=${symbol}`;

      const response = await this.fetchWithRetry(url, 'lunarcrush');
      const data = await response.json();

      return data.data?.[0] || null;
    } catch (error) {
      console.error('LunarCrush fetch error:', error);
      return null;
    }
  }

  // ===== ALTERNATIVE.ME (Fear & Greed Index) =====
  async fetchFearGreedIndex(): Promise<any> {
    try {
      const config = this.apis.get('alternative');
      const url = `${config?.baseUrl}/fng/?limit=30`;

      const response = await this.fetchWithRetry(url, 'alternative');
      const data = await response.json();

      return data.data || [];
    } catch (error) {
      console.error('Alternative.me fetch error:', error);
      return [];
    }
  }

  // ===== RSS2JSON (RSS Feed Converter) =====
  async fetchRSSFeed(rssUrl: string, count: number = 20): Promise<NewsItem[]> {
    try {
      const config = this.apis.get('rss2json');
      const url = `${config?.baseUrl}/api.json?rss_url=${encodeURIComponent(rssUrl)}&api_key=${config?.apiKey}&count=${count}`;

      const response = await this.fetchWithRetry(url, 'rss2json');
      const data = await response.json();

      if (!data.items) return [];

      return data.items.map((item: any) => ({
        title: item.title,
        description: item.description || item.content || '',
        url: item.link,
        publishedAt: item.pubDate,
        source: data.feed?.title || 'RSS Feed',
        imageUrl: item.thumbnail || item.enclosure?.link
      }));
    } catch (error) {
      console.error('RSS2JSON fetch error:', error);
      return [];
    }
  }

  // ===== COINBASE API =====
  async fetchCoinbasePrices(currencies: string[]): Promise<Record<string, number>> {
    try {
      const prices: Record<string, number> = {};
      const config = this.apis.get('coinbase');

      for (const currency of currencies) {
        try {
          const url = `${config?.baseUrl}/prices/${currency}-USD/spot`;
          const response = await this.fetchWithRetry(url, 'coinbase');
          const data = await response.json();

          if (data.data?.amount) {
            prices[currency] = parseFloat(data.data.amount);
          }
        } catch (error) {
          console.warn(`Failed to fetch ${currency} price from Coinbase`);
        }
      }

      return prices;
    } catch (error) {
      console.error('Coinbase fetch error:', error);
      return {};
    }
  }

  // ===== BINANCE API =====
  async fetchBinancePrices(symbols: string[]): Promise<Record<string, number>> {
    try {
      const prices: Record<string, number> = {};
      const config = this.apis.get('binance');

      // Batch request for all prices
      const url = `${config?.baseUrl}/ticker/price`;
      const response = await this.fetchWithRetry(url, 'binance');
      const data = await response.json();

      symbols.forEach(symbol => {
        const ticker = data.find((item: any) =>
          item.symbol === `${symbol}USDT` || item.symbol === `${symbol}USD`
        );
        if (ticker) {
          prices[symbol] = parseFloat(ticker.price);
        }
      });

      return prices;
    } catch (error) {
      console.error('Binance fetch error:', error);
      return {};
    }
  }

  // ===== AGGREGATED NEWS FETCHER =====
  async fetchAllNews(limit: number = 100): Promise<NewsItem[]> {
    console.log('🔄 Fetching news from all API sources...');

    const promises = [
      this.fetchCryptoCompareNews(limit),
      this.fetchCryptoPanicNews(undefined, limit),
      this.fetchCryptoNewsAPI(undefined, limit),
      this.fetchCoinGeckoNews(20)
    ];

    const results = await Promise.allSettled(promises);

    let allNews: NewsItem[] = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        allNews = allNews.concat(result.value);
        console.log(`✅ API ${index + 1}: Fetched ${result.value.length} items`);
      } else {
        console.error(`❌ API ${index + 1} failed:`, result.reason);
      }
    });

    // Remove duplicates
    const unique = this.deduplicateNews(allNews);

    console.log(`📊 Total news items: ${unique.length} (from ${allNews.length} fetched)`);

    return unique.slice(0, limit);
  }

  private deduplicateNews(news: NewsItem[]): NewsItem[] {
    const seen = new Set<string>();
    return news.filter(item => {
      const key = `${item.title.toLowerCase().slice(0, 50)}-${item.source}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private determineSentiment(votes: any): 'positive' | 'negative' | 'neutral' {
    if (!votes) return 'neutral';

    const positive = votes.positive || 0;
    const negative = votes.negative || 0;
    const total = positive + negative;

    if (total === 0) return 'neutral';

    const ratio = positive / total;
    if (ratio > 0.6) return 'positive';
    if (ratio < 0.4) return 'negative';
    return 'neutral';
  }

  // Get API statistics
  getAPIStats(): Record<string, any> {
    const stats: Record<string, any> = {};

    this.apis.forEach((config, name) => {
      stats[name] = {
        name: config.name,
        requestCount: this.requestCounts.get(name) || 0,
        rateLimit: config.rateLimit,
        utilization: ((this.requestCounts.get(name) || 0) / config.rateLimit * 100).toFixed(2) + '%'
      };
    });

    return stats;
  }

  // Reset rate limits (for testing)
  resetRateLimits() {
    this.requestCounts.clear();
    this.lastResetTime.clear();
  }
}

export const multiAPIAggregator = new MultiAPIAggregator();
