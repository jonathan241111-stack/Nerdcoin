import { NEWS_SOURCES, CRYPTO_KEYWORDS, SENTIMENT_KEYWORDS, IMPACT_KEYWORDS, NewsSource } from './news-sources-config';
import { supabase } from './supabase';

interface RawNewsItem {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
  image?: string;
  content?: string;
}

interface ProcessedNewsItem extends RawNewsItem {
  cryptoSymbol: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  impactScore: number;
  category: 'breaking' | 'important' | 'normal';
  keywords: string[];
  aiSummary?: string;
}

class AdvancedNewsAggregator {
  private cache: Map<string, ProcessedNewsItem[]> = new Map();
  private lastFetch: Map<string, number> = new Map();
  private isAggregating = false;

  async aggregateAllNews(): Promise<ProcessedNewsItem[]> {
    if (this.isAggregating) {
      console.log('Already aggregating news, skipping...');
      return [];
    }

    this.isAggregating = true;
    const allNews: ProcessedNewsItem[] = [];

    try {
      // Fetch from all sources in parallel
      const promises = NEWS_SOURCES
        .filter(source => this.shouldFetch(source))
        .map(source => this.fetchFromSource(source));

      const results = await Promise.allSettled(promises);

      results.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value) {
          allNews.push(...result.value);
          this.lastFetch.set(NEWS_SOURCES[index].id, Date.now());
        } else if (result.status === 'rejected') {
          console.error(`Failed to fetch from ${NEWS_SOURCES[index].name}:`, result.reason);
        }
      });

      // Sort by impact score and recency
      const sortedNews = allNews.sort((a, b) => {
        const impactDiff = b.impactScore - a.impactScore;
        if (Math.abs(impactDiff) > 10) return impactDiff;
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      });

      // Remove duplicates based on title similarity
      const uniqueNews = this.removeDuplicates(sortedNews);

      // Store in Supabase
      await this.storeInDatabase(uniqueNews);

      console.log(`✅ Aggregated ${uniqueNews.length} unique news items from ${NEWS_SOURCES.length} sources`);
      return uniqueNews;

    } catch (error) {
      console.error('Error aggregating news:', error);
      return [];
    } finally {
      this.isAggregating = false;
    }
  }

  private shouldFetch(source: NewsSource): boolean {
    const lastFetchTime = this.lastFetch.get(source.id) || 0;
    const timeSinceLastFetch = Date.now() - lastFetchTime;
    return timeSinceLastFetch >= source.updateInterval * 1000;
  }

  private async fetchFromSource(source: NewsSource): Promise<ProcessedNewsItem[]> {
    try {
      switch (source.type) {
        case 'rss':
          return await this.fetchRSS(source);
        case 'api':
          return await this.fetchAPI(source);
        case 'scrape':
          return await this.fetchScrape(source);
        default:
          return [];
      }
    } catch (error) {
      console.error(`Error fetching from ${source.name}:`, error);
      return [];
    }
  }

  private async fetchRSS(source: NewsSource): Promise<ProcessedNewsItem[]> {
    try {
      // Use RSS parser via proxy to avoid CORS
      const proxyUrl = 'https://api.rss2json.com/v1/api.json';
      const response = await fetch(`${proxyUrl}?rss_url=${encodeURIComponent(source.url)}&api_key=YOUR_API_KEY&count=20`);

      if (!response.ok) {
        // Fallback: try direct fetch
        const directResponse = await fetch(source.url);
        const text = await directResponse.text();
        return this.parseRSSText(text, source);
      }

      const data = await response.json();

      if (!data.items) return [];

      return data.items.map((item: any) => {
        const processed = this.processNewsItem({
          title: item.title,
          description: item.description || item.content || '',
          url: item.link,
          publishedAt: item.pubDate,
          source: source.name,
          image: item.thumbnail || item.enclosure?.link,
          content: item.content,
        });
        return processed;
      }).filter((item): item is ProcessedNewsItem => item !== null);

    } catch (error) {
      console.error(`RSS fetch error for ${source.name}:`, error);
      return [];
    }
  }

  private parseRSSText(xml: string, source: NewsSource): ProcessedNewsItem[] {
    const items: ProcessedNewsItem[] = [];

    try {
      // Simple XML parsing for RSS
      const itemRegex = /<item>([\s\S]*?)<\/item>/g;
      const matches = xml.matchAll(itemRegex);

      for (const match of matches) {
        const itemXml = match[1];

        const title = this.extractXMLTag(itemXml, 'title');
        const description = this.extractXMLTag(itemXml, 'description');
        const link = this.extractXMLTag(itemXml, 'link');
        const pubDate = this.extractXMLTag(itemXml, 'pubDate');

        if (title && link) {
          const processed = this.processNewsItem({
            title,
            description: description || '',
            url: link,
            publishedAt: pubDate || new Date().toISOString(),
            source: source.name,
          });

          if (processed) items.push(processed);
        }
      }
    } catch (error) {
      console.error('Error parsing RSS XML:', error);
    }

    return items;
  }

  private extractXMLTag(xml: string, tag: string): string {
    const regex = new RegExp(`<${tag}>(.*?)<\/${tag}>`, 'i');
    const match = xml.match(regex);
    return match ? match[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim() : '';
  }

  private async fetchAPI(source: NewsSource): Promise<ProcessedNewsItem[]> {
    try {
      if (source.id === 'cryptocompare') {
        const response = await fetch(`${source.url}?lang=EN`);
        const data = await response.json();

        if (!data.Data) return [];

        return data.Data.map((item: any) => {
          return this.processNewsItem({
            title: item.title,
            description: item.body,
            url: item.url || item.guid,
            publishedAt: new Date(item.published_on * 1000).toISOString(),
            source: item.source,
            image: item.imageurl,
          });
        }).filter((item): item is ProcessedNewsItem => item !== null);
      }

      return [];
    } catch (error) {
      console.error(`API fetch error for ${source.name}:`, error);
      return [];
    }
  }

  private async fetchScrape(source: NewsSource): Promise<ProcessedNewsItem[]> {
    // Web scraping would need to be done server-side
    // For now, return empty array
    // This should be implemented in an Edge Function
    console.log(`Scraping ${source.name} - implement in Edge Function`);
    return [];
  }

  private processNewsItem(raw: RawNewsItem): ProcessedNewsItem | null {
    try {
      // Extract crypto symbol
      const cryptoSymbol = this.extractCryptoSymbol(raw.title + ' ' + raw.description);
      if (!cryptoSymbol) return null;

      // Analyze sentiment
      const sentiment = this.analyzeSentiment(raw.title + ' ' + raw.description);

      // Calculate impact score
      const impactScore = this.calculateImpactScore(raw.title, raw.description);

      // Determine category
      const category = this.determineCategory(impactScore, raw.title);

      // Extract keywords
      const keywords = this.extractKeywords(raw.title + ' ' + raw.description);

      return {
        ...raw,
        cryptoSymbol,
        sentiment,
        impactScore,
        category,
        keywords,
      };
    } catch (error) {
      console.error('Error processing news item:', error);
      return null;
    }
  }

  private extractCryptoSymbol(text: string): string | null {
    const lowerText = text.toLowerCase();

    // Check for specific cryptocurrencies
    const cryptoMap: { [key: string]: string } = {
      'bitcoin': 'BTC',
      'btc': 'BTC',
      'ethereum': 'ETH',
      'eth': 'ETH',
      'ripple': 'XRP',
      'xrp': 'XRP',
      'cardano': 'ADA',
      'ada': 'ADA',
      'solana': 'SOL',
      'sol': 'SOL',
      'polkadot': 'DOT',
      'dot': 'DOT',
      'dogecoin': 'DOGE',
      'doge': 'DOGE',
      'shiba': 'SHIB',
      'avalanche': 'AVAX',
      'polygon': 'MATIC',
      'chainlink': 'LINK',
      'litecoin': 'LTC',
      'stellar': 'XLM',
      'xlm': 'XLM',
      'tia': 'TIA',
      'celestia': 'TIA',
    };

    for (const [keyword, symbol] of Object.entries(cryptoMap)) {
      if (lowerText.includes(keyword)) {
        return symbol;
      }
    }

    // Default to BTC for general crypto news
    if (CRYPTO_KEYWORDS.some(keyword => lowerText.includes(keyword))) {
      return 'BTC';
    }

    return null;
  }

  private analyzeSentiment(text: string): 'positive' | 'negative' | 'neutral' {
    const lowerText = text.toLowerCase();

    let positiveScore = 0;
    let negativeScore = 0;

    SENTIMENT_KEYWORDS.positive.forEach(keyword => {
      if (lowerText.includes(keyword)) positiveScore++;
    });

    SENTIMENT_KEYWORDS.negative.forEach(keyword => {
      if (lowerText.includes(keyword)) negativeScore++;
    });

    if (positiveScore > negativeScore) return 'positive';
    if (negativeScore > positiveScore) return 'negative';
    return 'neutral';
  }

  private calculateImpactScore(title: string, description: string): number {
    const text = (title + ' ' + description).toLowerCase();
    let score = 50; // Base score

    // Check for high impact keywords
    IMPACT_KEYWORDS.high.forEach(keyword => {
      if (text.includes(keyword)) score += 15;
    });

    // Check for medium impact keywords
    IMPACT_KEYWORDS.medium.forEach(keyword => {
      if (text.includes(keyword)) score += 5;
    });

    // Penalize for low impact keywords
    IMPACT_KEYWORDS.low.forEach(keyword => {
      if (text.includes(keyword)) score -= 5;
    });

    // Breaking news gets high score
    if (text.includes('breaking')) score += 30;

    // Cap between 0 and 100
    return Math.max(0, Math.min(100, score));
  }

  private determineCategory(impactScore: number, title: string): 'breaking' | 'important' | 'normal' {
    const lowerTitle = title.toLowerCase();

    if (lowerTitle.includes('breaking') || impactScore >= 85) {
      return 'breaking';
    }

    if (impactScore >= 70) {
      return 'important';
    }

    return 'normal';
  }

  private extractKeywords(text: string): string[] {
    const lowerText = text.toLowerCase();
    const keywords: string[] = [];

    CRYPTO_KEYWORDS.forEach(keyword => {
      if (lowerText.includes(keyword)) {
        keywords.push(keyword);
      }
    });

    return [...new Set(keywords)].slice(0, 10);
  }

  private removeDuplicates(news: ProcessedNewsItem[]): ProcessedNewsItem[] {
    const seen = new Set<string>();
    const unique: ProcessedNewsItem[] = [];

    for (const item of news) {
      // Create a simple fingerprint
      const fingerprint = this.createFingerprint(item.title);

      if (!seen.has(fingerprint)) {
        seen.add(fingerprint);
        unique.push(item);
      }
    }

    return unique;
  }

  private createFingerprint(title: string): string {
    // Remove special characters and create a simple hash
    return title.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 50);
  }

  private async storeInDatabase(news: ProcessedNewsItem[]): Promise<void> {
    try {
      const newsData = news.map(item => ({
        title: item.title,
        description: item.description,
        url: item.url,
        published_at: item.publishedAt,
        source: item.source,
        image_url: item.image,
        crypto_symbol: item.cryptoSymbol,
        sentiment: item.sentiment,
        impact_score: item.impactScore,
        category: item.category,
        keywords: item.keywords,
        ai_summary: item.aiSummary,
        created_at: new Date().toISOString(),
      }));

      // Insert in batches to avoid hitting limits
      const batchSize = 50;
      for (let i = 0; i < newsData.length; i += batchSize) {
        const batch = newsData.slice(i, i + batchSize);

        const { error } = await supabase
          .from('crypto_news')
          .upsert(batch, {
            onConflict: 'url',
            ignoreDuplicates: true,
          });

        if (error) {
          console.error('Error storing news batch:', error);
        }
      }

      console.log(`✅ Stored ${newsData.length} news items in database`);
    } catch (error) {
      console.error('Error storing news in database:', error);
    }
  }

  async getLatestNews(crypto?: string, limit = 20): Promise<ProcessedNewsItem[]> {
    try {
      let query = supabase
        .from('crypto_news')
        .select('*')
        .order('published_at', { ascending: false })
        .limit(limit);

      if (crypto) {
        query = query.eq('crypto_symbol', crypto);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching news from database:', error);
        return [];
      }

      return (data || []).map(item => ({
        title: item.title,
        description: item.description,
        url: item.url,
        publishedAt: item.published_at,
        source: item.source,
        image: item.image_url,
        cryptoSymbol: item.crypto_symbol,
        sentiment: item.sentiment,
        impactScore: item.impact_score,
        category: item.category,
        keywords: item.keywords || [],
        aiSummary: item.ai_summary,
      }));
    } catch (error) {
      console.error('Error fetching latest news:', error);
      return [];
    }
  }
}

export const advancedNewsAggregator = new AdvancedNewsAggregator();
