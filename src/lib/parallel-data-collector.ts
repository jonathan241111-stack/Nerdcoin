import { MassiveNewsSource, ALL_SOURCES } from './massive-news-sources';
import { multiAPIAggregator } from './multi-api-aggregator';
import { supabase } from './supabase';
import { backOff } from 'exponential-backoff';

interface CollectionResult {
  source: MassiveNewsSource;
  success: boolean;
  itemsCollected: number;
  error?: string;
  duration: number;
}

interface WorkerPool {
  maxWorkers: number;
  activeWorkers: number;
  queue: Array<() => Promise<void>>;
}

interface ProcessedNewsItem {
  title: string;
  description: string;
  url: string;
  published_at: string;
  source: string;
  image_url?: string;
  crypto_symbol?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  impact_score: number;
  category: string;
  keywords: string[];
}

export class ParallelDataCollector {
  private workerPool: WorkerPool;
  private results: CollectionResult[] = [];
  private isCollecting = false;
  private collectionStartTime: number = 0;
  private circuitBreakers: Map<string, { failures: number; lastFailure: number; isOpen: boolean }> = new Map();

  constructor(maxWorkers: number = 50) {
    this.workerPool = {
      maxWorkers,
      activeWorkers: 0,
      queue: []
    };
  }

  async collectFromAllSources(options: {
    priority?: number;
    categories?: string[];
    languages?: string[];
    limit?: number;
    batchSize?: number;
  } = {}): Promise<CollectionResult[]> {
    if (this.isCollecting) {
      console.warn('⚠️ Collection already in progress');
      return this.results;
    }

    this.isCollecting = true;
    this.collectionStartTime = Date.now();
    this.results = [];

    console.log(`🚀 Starting parallel data collection from ${ALL_SOURCES.length} sources...`);
    console.log(`⚙️  Worker pool size: ${this.workerPool.maxWorkers}`);

    // Filter sources based on options
    let sources = this.filterSources(options);

    // Limit number of sources if specified
    if (options.limit) {
      sources = sources.slice(0, options.limit);
    }

    console.log(`📊 Selected ${sources.length} sources for collection`);

    // Group sources by priority
    const priorityGroups = this.groupByPriority(sources);

    // Collect from high priority sources first
    for (const [priority, groupSources] of priorityGroups.entries()) {
      console.log(`\n🔥 Processing priority ${priority} (${groupSources.length} sources)`);

      await this.collectFromSourcesBatch(groupSources, options.batchSize || 20);
    }

    // Also fetch from multi-API aggregator
    await this.collectFromAPIs();

    const duration = Date.now() - this.collectionStartTime;
    this.isCollecting = false;

    this.printCollectionSummary(duration);

    return this.results;
  }

  private filterSources(options: {
    priority?: number;
    categories?: string[];
    languages?: string[];
  }): MassiveNewsSource[] {
    return ALL_SOURCES.filter(source => {
      // Filter by priority
      if (options.priority && source.priority < options.priority) {
        return false;
      }

      // Filter by categories
      if (options.categories && options.categories.length > 0) {
        if (!options.categories.includes(source.category)) {
          return false;
        }
      }

      // Filter by languages
      if (options.languages && options.languages.length > 0) {
        if (!options.languages.includes(source.language)) {
          return false;
        }
      }

      return true;
    });
  }

  private groupByPriority(sources: MassiveNewsSource[]): Map<number, MassiveNewsSource[]> {
    const groups = new Map<number, MassiveNewsSource[]>();

    sources.forEach(source => {
      if (!groups.has(source.priority)) {
        groups.set(source.priority, []);
      }
      groups.get(source.priority)!.push(source);
    });

    // Sort by priority (highest first)
    return new Map([...groups.entries()].sort((a, b) => b[0] - a[0]));
  }

  private async collectFromSourcesBatch(sources: MassiveNewsSource[], batchSize: number): Promise<void> {
    // Process sources in batches to avoid overwhelming the system
    for (let i = 0; i < sources.length; i += batchSize) {
      const batch = sources.slice(i, i + batchSize);

      console.log(`  📦 Processing batch ${Math.floor(i / batchSize) + 1} (${batch.length} sources)`);

      const promises = batch.map(source => this.collectFromSource(source));
      await Promise.allSettled(promises);

      // Small delay between batches to avoid rate limiting
      if (i + batchSize < sources.length) {
        await this.delay(500);
      }
    }
  }

  private async collectFromSource(source: MassiveNewsSource): Promise<void> {
    // Check circuit breaker
    if (this.isCircuitBreakerOpen(source.id)) {
      console.log(`⏭️  Skipping ${source.name} (circuit breaker open)`);
      return;
    }

    const startTime = Date.now();

    try {
      await this.executeWithWorkerPool(async () => {
        const items = await this.fetchFromSource(source);

        if (items && items.length > 0) {
          await this.storeItems(items);

          this.results.push({
            source,
            success: true,
            itemsCollected: items.length,
            duration: Date.now() - startTime
          });

          this.resetCircuitBreaker(source.id);

          console.log(`  ✅ ${source.name}: ${items.length} items (${Date.now() - startTime}ms)`);
        } else {
          this.results.push({
            source,
            success: true,
            itemsCollected: 0,
            duration: Date.now() - startTime
          });
        }
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      this.results.push({
        source,
        success: false,
        itemsCollected: 0,
        error: errorMessage,
        duration: Date.now() - startTime
      });

      this.recordCircuitBreakerFailure(source.id);

      console.error(`  ❌ ${source.name}: ${errorMessage}`);
    }
  }

  private async fetchFromSource(source: MassiveNewsSource): Promise<ProcessedNewsItem[]> {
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
  }

  private async fetchRSS(source: MassiveNewsSource): Promise<ProcessedNewsItem[]> {
    try {
      // Use RSS2JSON API from multi-api-aggregator
      const items = await multiAPIAggregator.fetchRSSFeed(source.url, 20);

      return items.map(item => this.processNewsItem(item, source));
    } catch (error) {
      // Fallback: try direct XML parsing
      return await this.fetchRSSDirect(source);
    }
  }

  private async fetchRSSDirect(source: MassiveNewsSource): Promise<ProcessedNewsItem[]> {
    try {
      const response = await fetch(source.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; CryptoNewsBot/1.0)'
        },
        signal: AbortSignal.timeout(15000)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const text = await response.text();
      return this.parseRSSXML(text, source);
    } catch (error) {
      throw new Error(`Failed to fetch RSS: ${error}`);
    }
  }

  private parseRSSXML(xml: string, source: MassiveNewsSource): ProcessedNewsItem[] {
    const items: ProcessedNewsItem[] = [];

    try {
      const itemRegex = /<item>([\s\S]*?)<\/item>/g;
      const matches = xml.matchAll(itemRegex);

      for (const match of matches) {
        const itemXml = match[1];

        const title = this.extractXMLTag(itemXml, 'title');
        const description = this.extractXMLTag(itemXml, 'description');
        const link = this.extractXMLTag(itemXml, 'link');
        const pubDate = this.extractXMLTag(itemXml, 'pubDate');

        if (title && link) {
          items.push(this.processNewsItem({
            title,
            description: description || '',
            url: link,
            publishedAt: pubDate || new Date().toISOString(),
            source: source.name
          }, source));
        }

        // Limit to 20 items per source
        if (items.length >= 20) break;
      }
    } catch (error) {
      console.error('XML parsing error:', error);
    }

    return items;
  }

  private extractXMLTag(xml: string, tag: string): string {
    const regex = new RegExp(`<${tag}[^>]*>(.*?)<\/${tag}>`, 'is');
    const match = xml.match(regex);
    if (!match) return '';

    let content = match[1];
    // Remove CDATA tags
    content = content.replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1');
    // Remove HTML tags from description
    content = content.replace(/<[^>]+>/g, '');
    // Decode HTML entities
    content = content.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

    return content.trim();
  }

  private async fetchAPI(source: MassiveNewsSource): Promise<ProcessedNewsItem[]> {
    // For API sources, delegate to multi-api-aggregator
    if (source.id === 'cryptocompare') {
      const items = await multiAPIAggregator.fetchCryptoCompareNews(20);
      return items.map(item => this.processNewsItem(item, source));
    } else if (source.id === 'cryptopanic') {
      const items = await multiAPIAggregator.fetchCryptoPanicNews(undefined, 20);
      return items.map(item => this.processNewsItem(item, source));
    }

    return [];
  }

  private async fetchScrape(source: MassiveNewsSource): Promise<ProcessedNewsItem[]> {
    // Web scraping should be done via Supabase Edge Functions
    // For now, return empty array (will be implemented in edge function)
    console.log(`⏭️  Scraping ${source.name} - implement in Edge Function`);
    return [];
  }

  private processNewsItem(rawItem: any, source: MassiveNewsSource): ProcessedNewsItem {
    const text = `${rawItem.title} ${rawItem.description || ''}`.toLowerCase();

    return {
      title: rawItem.title,
      description: rawItem.description || rawItem.title,
      url: rawItem.url,
      published_at: rawItem.publishedAt || new Date().toISOString(),
      source: source.name,
      image_url: rawItem.imageUrl,
      crypto_symbol: rawItem.cryptoSymbol || this.detectCryptoSymbol(text),
      sentiment: rawItem.sentiment || this.detectSentiment(text),
      impact_score: this.calculateImpactScore(text),
      category: source.category,
      keywords: this.extractKeywords(text)
    };
  }

  private detectCryptoSymbol(text: string): string {
    const cryptoMap: Record<string, string> = {
      'bitcoin': 'BTC', 'btc': 'BTC',
      'ethereum': 'ETH', 'eth': 'ETH',
      'solana': 'SOL', 'sol': 'SOL',
      'ripple': 'XRP', 'xrp': 'XRP',
      'cardano': 'ADA', 'ada': 'ADA',
      'polkadot': 'DOT', 'dot': 'DOT',
      'polygon': 'MATIC', 'matic': 'MATIC',
      'avalanche': 'AVAX', 'avax': 'AVAX',
      'chainlink': 'LINK', 'link': 'LINK',
      'dogecoin': 'DOGE', 'doge': 'DOGE'
    };

    for (const [keyword, symbol] of Object.entries(cryptoMap)) {
      if (text.includes(keyword)) return symbol;
    }

    return 'BTC'; // Default to Bitcoin
  }

  private detectSentiment(text: string): 'positive' | 'negative' | 'neutral' {
    const positiveWords = ['surge', 'rally', 'gain', 'up', 'rise', 'bullish', 'growth', 'breakthrough'];
    const negativeWords = ['crash', 'fall', 'drop', 'down', 'bearish', 'decline', 'loss', 'hack'];

    let positiveCount = 0;
    let negativeCount = 0;

    positiveWords.forEach(word => {
      if (text.includes(word)) positiveCount++;
    });

    negativeWords.forEach(word => {
      if (text.includes(word)) negativeCount++;
    });

    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  private calculateImpactScore(text: string): number {
    let score = 50; // Base score

    const highImpact = ['breaking', 'major', 'sec', 'etf', 'regulation', 'hack', 'billion'];
    const mediumImpact = ['partnership', 'launch', 'adoption', 'upgrade', 'million'];

    highImpact.forEach(keyword => {
      if (text.includes(keyword)) score += 20;
    });

    mediumImpact.forEach(keyword => {
      if (text.includes(keyword)) score += 10;
    });

    return Math.min(100, Math.max(0, score));
  }

  private extractKeywords(text: string): string[] {
    const keywords = ['bitcoin', 'ethereum', 'crypto', 'blockchain', 'defi', 'nft', 'trading', 'market'];
    return keywords.filter(keyword => text.includes(keyword)).slice(0, 5);
  }

  private async storeItems(items: ProcessedNewsItem[]): Promise<void> {
    if (items.length === 0) return;

    try {
      // Store in batches of 50 to avoid hitting limits
      const batchSize = 50;
      for (let i = 0; i < items.length; i += batchSize) {
        const batch = items.slice(i, i + batchSize);

        const { error } = await supabase
          .from('crypto_news')
          .upsert(batch, {
            onConflict: 'url',
            ignoreDuplicates: true
          });

        if (error) {
          console.error('Error storing batch:', error);
        }
      }
    } catch (error) {
      console.error('Error storing items:', error);
    }
  }

  private async collectFromAPIs(): Promise<void> {
    console.log('\n🔌 Fetching from API aggregators...');

    try {
      const items = await multiAPIAggregator.fetchAllNews(100);

      const processedItems = items.map(item => ({
        title: item.title,
        description: item.description || item.title,
        url: item.url,
        published_at: item.publishedAt,
        source: item.source,
        image_url: item.imageUrl,
        crypto_symbol: item.cryptoSymbol || 'BTC',
        sentiment: item.sentiment || 'neutral',
        impact_score: 50,
        category: 'aggregator',
        keywords: []
      }));

      await this.storeItems(processedItems);

      console.log(`  ✅ API Aggregators: ${items.length} items collected`);
    } catch (error) {
      console.error('  ❌ API Aggregators failed:', error);
    }
  }

  private async executeWithWorkerPool(task: () => Promise<void>): Promise<void> {
    // If we have available workers, execute immediately
    if (this.workerPool.activeWorkers < this.workerPool.maxWorkers) {
      this.workerPool.activeWorkers++;

      try {
        await task();
      } finally {
        this.workerPool.activeWorkers--;

        // Process queued tasks
        if (this.workerPool.queue.length > 0) {
          const nextTask = this.workerPool.queue.shift();
          if (nextTask) {
            this.executeWithWorkerPool(nextTask);
          }
        }
      }
    } else {
      // Queue the task
      return new Promise((resolve) => {
        this.workerPool.queue.push(async () => {
          await task();
          resolve();
        });
      });
    }
  }

  // Circuit breaker pattern to avoid hammering failing sources
  private isCircuitBreakerOpen(sourceId: string): boolean {
    const breaker = this.circuitBreakers.get(sourceId);
    if (!breaker) return false;

    // Reset circuit breaker after 5 minutes
    if (Date.now() - breaker.lastFailure > 300000) {
      this.circuitBreakers.delete(sourceId);
      return false;
    }

    return breaker.isOpen;
  }

  private recordCircuitBreakerFailure(sourceId: string): void {
    const breaker = this.circuitBreakers.get(sourceId) || {
      failures: 0,
      lastFailure: Date.now(),
      isOpen: false
    };

    breaker.failures++;
    breaker.lastFailure = Date.now();

    // Open circuit breaker after 3 consecutive failures
    if (breaker.failures >= 3) {
      breaker.isOpen = true;
    }

    this.circuitBreakers.set(sourceId, breaker);
  }

  private resetCircuitBreaker(sourceId: string): void {
    this.circuitBreakers.delete(sourceId);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private printCollectionSummary(duration: number): void {
    const successful = this.results.filter(r => r.success).length;
    const failed = this.results.filter(r => !r.success).length;
    const totalItems = this.results.reduce((sum, r) => sum + r.itemsCollected, 0);

    console.log('\n' + '='.repeat(60));
    console.log('📊 COLLECTION SUMMARY');
    console.log('='.repeat(60));
    console.log(`⏱️  Total Duration: ${(duration / 1000).toFixed(2)}s`);
    console.log(`✅ Successful Sources: ${successful}`);
    console.log(`❌ Failed Sources: ${failed}`);
    console.log(`📰 Total Items Collected: ${totalItems}`);
    console.log(`⚡ Average Speed: ${(totalItems / (duration / 1000)).toFixed(2)} items/second`);
    console.log('='.repeat(60));
  }

  getResults(): CollectionResult[] {
    return this.results;
  }

  getStatistics(): any {
    return {
      totalSources: this.results.length,
      successfulSources: this.results.filter(r => r.success).length,
      failedSources: this.results.filter(r => !r.success).length,
      totalItems: this.results.reduce((sum, r) => sum + r.itemsCollected, 0),
      averageDuration: this.results.reduce((sum, r) => sum + r.duration, 0) / this.results.length,
      byCategory: this.groupResultsByCategory(),
      byLanguage: this.groupResultsByLanguage()
    };
  }

  private groupResultsByCategory(): Record<string, number> {
    const grouped: Record<string, number> = {};

    this.results.forEach(result => {
      const category = result.source.category;
      grouped[category] = (grouped[category] || 0) + result.itemsCollected;
    });

    return grouped;
  }

  private groupResultsByLanguage(): Record<string, number> {
    const grouped: Record<string, number> = {};

    this.results.forEach(result => {
      const language = result.source.language;
      grouped[language] = (grouped[language] || 0) + result.itemsCollected;
    });

    return grouped;
  }
}

export const parallelDataCollector = new ParallelDataCollector(50);
