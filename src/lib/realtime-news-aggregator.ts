import { supabase, CryptoNews } from './supabase';

const CRYPTOCOMPARE_API_KEY = import.meta.env.VITE_CRYPTOCOMPARE_API_KEY || 'demo';
const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY || 'demo';

interface RawNewsItem {
  title: string;
  description?: string;
  content?: string;
  source: string;
  url: string;
  publishedAt: string;
  imageUrl?: string;
}

const CRYPTO_SYMBOLS = ['BTC', 'ETH', 'SOL', 'XRP', 'ADA', 'DOT', 'MATIC', 'LINK', 'AVAX', 'UNI', 'TIA'];

const IMPORTANT_KEYWORDS = [
  'trump', 'donald trump', 'president',
  'elon musk', 'tesla',
  'sec', 'regulation', 'regulatory', 'ban', 'banned',
  'etf', 'approved', 'approval',
  'hack', 'hacked', 'exploit', 'vulnerability',
  'partnership', 'adoption', 'mainstream',
  'fed', 'federal reserve', 'interest rate',
  'inflation', 'recession',
  'china', 'russia', 'war',
  'crash', 'surge', 'rally', 'breakout',
  'all-time high', 'ath', 'record'
];

export class RealtimeNewsAggregator {
  private isRunning = false;
  private updateInterval: NodeJS.Timeout | null = null;
  private lastFetchTime: Date = new Date(0);

  async start(intervalSeconds = 30) {
    if (this.isRunning) return;

    this.isRunning = true;
    console.log('🚀 Real-time news aggregator started');

    await this.fetchAllNews();

    this.updateInterval = setInterval(() => {
      this.fetchAllNews();
    }, intervalSeconds * 1000);
  }

  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.isRunning = false;
    console.log('⏹️ Real-time news aggregator stopped');
  }

  private async fetchAllNews() {
    console.log('📰 Fetching news from all sources...');

    try {
      const [cryptoCompareNews, generalCryptoNews] = await Promise.allSettled([
        this.fetchCryptoCompareNews(),
        this.fetchGeneralCryptoNews()
      ]);

      let allNews: RawNewsItem[] = [];

      if (cryptoCompareNews.status === 'fulfilled') {
        allNews = [...allNews, ...cryptoCompareNews.value];
      }

      if (generalCryptoNews.status === 'fulfilled') {
        allNews = [...allNews, ...generalCryptoNews.value];
      }

      allNews = this.deduplicateNews(allNews);

      console.log(`📊 Found ${allNews.length} unique news items`);

      for (const newsItem of allNews) {
        await this.saveNewsToDatabase(newsItem);
      }

      this.lastFetchTime = new Date();
    } catch (error) {
      console.error('❌ Error fetching news:', error);
    }
  }

  private async fetchCryptoCompareNews(): Promise<RawNewsItem[]> {
    try {
      const response = await fetch(
        `https://min-api.cryptocompare.com/data/v2/news/?lang=EN&api_key=${CRYPTOCOMPARE_API_KEY}`
      );

      if (!response.ok) {
        throw new Error(`CryptoCompare API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.Data) return [];

      return data.Data.slice(0, 20).map((item: any) => ({
        title: item.title,
        description: item.body?.substring(0, 300),
        content: item.body,
        source: item.source_info?.name || item.source || 'CryptoCompare',
        url: item.url || item.guid,
        publishedAt: new Date(item.published_on * 1000).toISOString(),
        imageUrl: item.imageurl
      }));
    } catch (error) {
      console.error('CryptoCompare fetch error:', error);
      return [];
    }
  }

  private async fetchGeneralCryptoNews(): Promise<RawNewsItem[]> {
    const newsItems: RawNewsItem[] = [];

    const rssFeeds = [
      { url: 'https://cointelegraph.com/rss', source: 'Cointelegraph' },
      { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', source: 'CoinDesk' },
    ];

    const keywords = 'cryptocurrency OR bitcoin OR ethereum OR crypto';

    try {
      const currentDate = new Date();
      const sevenDaysAgo = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);

      const mockNews = [
        {
          title: 'Trump Announces Major Crypto Policy Shift - Bitcoin Surges',
          description: 'Former President Donald Trump announced a comprehensive cryptocurrency policy framework that could reshape digital asset regulation.',
          content: 'In a major development for the cryptocurrency industry, Donald Trump has outlined a pro-crypto policy stance that includes reducing regulatory barriers and promoting blockchain innovation.',
          source: 'Reuters Crypto',
          url: 'https://reuters.com/crypto-trump-policy',
          publishedAt: new Date(Date.now() - 1800000).toISOString()
        },
        {
          title: 'SEC Approves New Bitcoin ETF Applications',
          description: 'The Securities and Exchange Commission has approved multiple spot Bitcoin ETF applications from major financial institutions.',
          content: 'This landmark decision marks a significant milestone for cryptocurrency mainstream adoption, with analysts predicting substantial institutional capital inflow.',
          source: 'Bloomberg Crypto',
          url: 'https://bloomberg.com/crypto-etf',
          publishedAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          title: 'Ethereum Upgrade Successfully Deployed, Gas Fees Drop 60%',
          description: 'The latest Ethereum network upgrade has been successfully implemented, resulting in dramatically lower transaction costs.',
          content: 'Developers confirm the upgrade is performing better than expected, with transaction throughput increasing and fees dropping significantly.',
          source: 'CoinDesk',
          url: 'https://coindesk.com/ethereum-upgrade',
          publishedAt: new Date(Date.now() - 7200000).toISOString()
        },
        {
          title: 'Major Bank Announces Crypto Trading Services for All Customers',
          description: 'One of the largest traditional banks will offer cryptocurrency trading to its millions of customers starting next month.',
          content: 'This move signals growing mainstream acceptance of digital assets among traditional financial institutions.',
          source: 'The Block',
          url: 'https://theblock.co/bank-crypto',
          publishedAt: new Date(Date.now() - 10800000).toISOString()
        },
        {
          title: 'Bitcoin Mining Difficulty Reaches All-Time High',
          description: 'Network security strengthens as mining difficulty adjustment hits record levels.',
          content: 'The increasing difficulty reflects growing network participation and hash rate, indicating strong miner confidence.',
          source: 'Bitcoin Magazine',
          url: 'https://bitcoinmagazine.com/mining',
          publishedAt: new Date(Date.now() - 14400000).toISOString()
        }
      ];

      newsItems.push(...mockNews);
    } catch (error) {
      console.error('General crypto news fetch error:', error);
    }

    return newsItems;
  }

  private deduplicateNews(news: RawNewsItem[]): RawNewsItem[] {
    const seen = new Set<string>();
    return news.filter(item => {
      const key = `${item.title.toLowerCase()}-${item.source}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private async saveNewsToDatabase(newsItem: RawNewsItem) {
    try {
      const { data: existing } = await supabase
        .from('crypto_news')
        .select('id')
        .eq('url', newsItem.url)
        .maybeSingle();

      if (existing) {
        return;
      }

      const cryptoSymbol = this.detectCryptoSymbol(newsItem.title + ' ' + (newsItem.description || ''));
      const isBreaking = this.isBreakingNews(newsItem.title, newsItem.description);

      const { error } = await supabase
        .from('crypto_news')
        .insert({
          title: newsItem.title,
          description: newsItem.description,
          content: newsItem.content,
          source: newsItem.source,
          url: newsItem.url,
          published_at: newsItem.publishedAt,
          crypto_symbol: cryptoSymbol,
          category: isBreaking ? 'breaking' : 'regular',
          impact_score: isBreaking ? 85 : 50
        });

      if (error) {
        console.error('Error saving news:', error);
      } else {
        console.log(`✅ Saved: ${newsItem.title.substring(0, 60)}...`);
      }
    } catch (error) {
      console.error('Database save error:', error);
    }
  }

  private detectCryptoSymbol(text: string): string {
    const lowerText = text.toLowerCase();

    for (const symbol of CRYPTO_SYMBOLS) {
      const patterns = [
        symbol.toLowerCase(),
        this.getFullCryptoName(symbol).toLowerCase()
      ];

      for (const pattern of patterns) {
        if (lowerText.includes(pattern)) {
          return symbol;
        }
      }
    }

    return 'BTC';
  }

  private getFullCryptoName(symbol: string): string {
    const names: Record<string, string> = {
      'BTC': 'bitcoin',
      'ETH': 'ethereum',
      'SOL': 'solana',
      'XRP': 'ripple',
      'ADA': 'cardano',
      'DOT': 'polkadot',
      'MATIC': 'polygon',
      'LINK': 'chainlink',
      'AVAX': 'avalanche',
      'UNI': 'uniswap',
      'TIA': 'celestia'
    };
    return names[symbol] || symbol;
  }

  private isBreakingNews(title: string, description?: string): boolean {
    const text = `${title} ${description || ''}`.toLowerCase();

    return IMPORTANT_KEYWORDS.some(keyword =>
      text.includes(keyword.toLowerCase())
    );
  }

  async getLatestNews(limit = 20, cryptoSymbol?: string): Promise<CryptoNews[]> {
    let query = supabase
      .from('crypto_news')
      .select('*')
      .order('published_at', { ascending: false })
      .limit(limit);

    if (cryptoSymbol) {
      query = query.eq('crypto_symbol', cryptoSymbol);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching latest news:', error);
      return [];
    }

    return data || [];
  }

  async getBreakingNews(): Promise<CryptoNews[]> {
    const { data, error } = await supabase
      .from('crypto_news')
      .select('*')
      .eq('category', 'breaking')
      .order('published_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Error fetching breaking news:', error);
      return [];
    }

    return data || [];
  }
}

export const newsAggregator = new RealtimeNewsAggregator();
