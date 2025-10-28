import { supabase } from './supabase';

interface Tweet {
  id: string;
  text: string;
  author: {
    username: string;
    name: string;
    verified: boolean;
    followers: number;
  };
  metrics: {
    likes: number;
    retweets: number;
    replies: number;
    views?: number;
  };
  created_at: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

interface TwitterSearchResult {
  tweets: Tweet[];
  sentiment: {
    overall: 'positive' | 'negative' | 'neutral';
    score: number;
    distribution: {
      positive: number;
      negative: number;
      neutral: number;
    };
  };
  trending: {
    hashtags: string[];
    mentions: number;
    engagement: number;
  };
  influencers: Array<{
    username: string;
    tweet: string;
    followers: number;
    engagement: number;
  }>;
}

export class TwitterService {
  private bearerToken: string;
  private baseUrl = 'https://api.twitter.com/2';

  constructor() {
    this.bearerToken = import.meta.env.VITE_TWITTER_BEARER_TOKEN || '';
  }

  async searchCryptoTweets(
    symbol: string,
    options: {
      maxResults?: number;
      includeInfluencers?: boolean;
      minFollowers?: number;
    } = {}
  ): Promise<TwitterSearchResult> {
    const {
      maxResults = 100,
      includeInfluencers = true,
      minFollowers = 1000,
    } = options;

    console.log(`🐦 Searching Twitter for ${symbol} tweets...`);

    const cachedData = await this.getCachedData(symbol);
    if (cachedData) {
      console.log(`✅ Using cached Twitter data for ${symbol}`);
      return cachedData;
    }

    try {
      if (!this.bearerToken) {
        console.warn('⚠️ Twitter API token not configured, using mock data');
        return this.getMockTwitterData(symbol);
      }

      const query = this.buildSearchQuery(symbol);
      const tweets = await this.fetchTweets(query, maxResults);

      const sentiment = this.analyzeSentiment(tweets);
      const trending = this.analyzeTrending(tweets, symbol);
      const influencers = includeInfluencers
        ? this.extractInfluencerOpinions(tweets, minFollowers)
        : [];

      const result = {
        tweets,
        sentiment,
        trending,
        influencers,
      };

      await this.cacheData(symbol, result);

      console.log(`✅ Found ${tweets.length} tweets for ${symbol}`);
      console.log(`📊 Sentiment: ${sentiment.overall} (${sentiment.score.toFixed(2)})`);
      console.log(`🔥 Trending: ${trending.mentions} mentions, ${trending.hashtags.length} hashtags`);

      return result;
    } catch (error) {
      console.error('❌ Twitter API error:', error);
      return this.getMockTwitterData(symbol);
    }
  }

  private async getCachedData(symbol: string): Promise<TwitterSearchResult | null> {
    try {
      const { data: sentimentData } = await supabase
        .from('twitter_sentiment_summary')
        .select('*')
        .eq('symbol', symbol.toLowerCase())
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!sentimentData) return null;

      const { data: tweetsData } = await supabase
        .from('twitter_tweets')
        .select('*')
        .eq('symbol', symbol.toLowerCase())
        .gt('expires_at', new Date().toISOString())
        .order('cached_at', { ascending: false })
        .limit(100);

      if (!tweetsData || tweetsData.length === 0) return null;

      const tweets: Tweet[] = tweetsData.map(t => ({
        id: t.id,
        text: t.text,
        author: {
          username: t.author_username,
          name: t.author_name,
          verified: t.author_verified,
          followers: t.author_followers,
        },
        metrics: {
          likes: t.likes,
          retweets: t.retweets,
          replies: t.replies,
          views: t.views,
        },
        created_at: t.created_at,
        sentiment: t.sentiment as 'positive' | 'negative' | 'neutral',
      }));

      return {
        tweets,
        sentiment: {
          overall: sentimentData.overall_sentiment as 'positive' | 'negative' | 'neutral',
          score: Number(sentimentData.sentiment_score),
          distribution: {
            positive: Number(sentimentData.positive_pct),
            negative: Number(sentimentData.negative_pct),
            neutral: Number(sentimentData.neutral_pct),
          },
        },
        trending: {
          hashtags: sentimentData.trending_hashtags || [],
          mentions: sentimentData.total_mentions,
          engagement: sentimentData.total_engagement,
        },
        influencers: (sentimentData.top_influencers as any[]) || [],
      };
    } catch (error) {
      console.error('Error fetching cached Twitter data:', error);
      return null;
    }
  }

  private async cacheData(symbol: string, result: TwitterSearchResult): Promise<void> {
    try {
      const tweetInserts = result.tweets.map(tweet => ({
        id: tweet.id,
        symbol: symbol.toLowerCase(),
        text: tweet.text,
        author_username: tweet.author.username,
        author_name: tweet.author.name,
        author_verified: tweet.author.verified,
        author_followers: tweet.author.followers,
        likes: tweet.metrics.likes,
        retweets: tweet.metrics.retweets,
        replies: tweet.metrics.replies,
        views: tweet.metrics.views,
        sentiment: tweet.sentiment || 'neutral',
        created_at: tweet.created_at,
      }));

      await supabase.from('twitter_tweets').insert(tweetInserts);

      await supabase.from('twitter_sentiment_summary').insert({
        symbol: symbol.toLowerCase(),
        overall_sentiment: result.sentiment.overall,
        sentiment_score: result.sentiment.score,
        positive_pct: result.sentiment.distribution.positive,
        negative_pct: result.sentiment.distribution.negative,
        neutral_pct: result.sentiment.distribution.neutral,
        total_mentions: result.trending.mentions,
        total_engagement: result.trending.engagement,
        trending_hashtags: result.trending.hashtags,
        top_influencers: result.influencers,
      });

      console.log(`💾 Cached Twitter data for ${symbol}`);
    } catch (error) {
      console.error('Error caching Twitter data:', error);
    }
  }

  private buildSearchQuery(symbol: string): string {
    const symbolVariations = [
      `$${symbol.toUpperCase()}`,
      symbol.toLowerCase(),
      symbol.toUpperCase(),
    ];

    const cryptoKeywords = [
      'crypto',
      'cryptocurrency',
      'blockchain',
      'trading',
      'price',
      'bullish',
      'bearish',
      'analysis',
    ];

    const queries = symbolVariations.map((sym) => `(${sym})`);
    return `${queries.join(' OR ')} (${cryptoKeywords.join(' OR ')}) -is:retweet lang:en`;
  }

  private async fetchTweets(query: string, maxResults: number): Promise<Tweet[]> {
    const params = new URLSearchParams({
      query,
      max_results: Math.min(maxResults, 100).toString(),
      'tweet.fields': 'created_at,public_metrics,author_id',
      'user.fields': 'username,name,verified,public_metrics',
      expansions: 'author_id',
    });

    const response = await fetch(`${this.baseUrl}/tweets/search/recent?${params}`, {
      headers: {
        Authorization: `Bearer ${this.bearerToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return this.transformTwitterResponse(data);
  }

  private transformTwitterResponse(data: any): Tweet[] {
    const tweets: Tweet[] = [];
    const users = new Map(data.includes?.users?.map((u: any) => [u.id, u]) || []);

    for (const tweet of data.data || []) {
      const author = users.get(tweet.author_id);
      if (!author) continue;

      tweets.push({
        id: tweet.id,
        text: tweet.text,
        author: {
          username: author.username,
          name: author.name,
          verified: author.verified || false,
          followers: author.public_metrics?.followers_count || 0,
        },
        metrics: {
          likes: tweet.public_metrics?.like_count || 0,
          retweets: tweet.public_metrics?.retweet_count || 0,
          replies: tweet.public_metrics?.reply_count || 0,
          views: tweet.public_metrics?.impression_count,
        },
        created_at: tweet.created_at,
      });
    }

    return tweets;
  }

  private analyzeSentiment(tweets: Tweet[]): TwitterSearchResult['sentiment'] {
    const sentimentKeywords = {
      positive: [
        'bullish', 'moon', 'rocket', 'gains', 'profit', 'buy', 'long',
        'breakout', 'pump', 'win', 'success', 'great', 'excellent',
        'amazing', 'strong', 'growth', 'up', 'rise', 'surge', 'rally'
      ],
      negative: [
        'bearish', 'dump', 'crash', 'loss', 'sell', 'short', 'down',
        'fall', 'drop', 'weak', 'bad', 'terrible', 'scam', 'rug',
        'panic', 'fear', 'warning', 'risk', 'decline'
      ],
    };

    let positive = 0;
    let negative = 0;
    let neutral = 0;

    for (const tweet of tweets) {
      const text = tweet.text.toLowerCase();
      let score = 0;

      for (const word of sentimentKeywords.positive) {
        if (text.includes(word)) score++;
      }
      for (const word of sentimentKeywords.negative) {
        if (text.includes(word)) score--;
      }

      if (score > 0) {
        positive++;
        tweet.sentiment = 'positive';
      } else if (score < 0) {
        negative++;
        tweet.sentiment = 'negative';
      } else {
        neutral++;
        tweet.sentiment = 'neutral';
      }
    }

    const total = tweets.length || 1;
    const overallScore = (positive - negative) / total;

    return {
      overall: overallScore > 0.2 ? 'positive' : overallScore < -0.2 ? 'negative' : 'neutral',
      score: overallScore,
      distribution: {
        positive: (positive / total) * 100,
        negative: (negative / total) * 100,
        neutral: (neutral / total) * 100,
      },
    };
  }

  private analyzeTrending(tweets: Tweet[], symbol: string): TwitterSearchResult['trending'] {
    const hashtags = new Map<string, number>();
    let totalEngagement = 0;

    for (const tweet of tweets) {
      const tweetHashtags = tweet.text.match(/#\w+/g) || [];
      for (const tag of tweetHashtags) {
        hashtags.set(tag, (hashtags.get(tag) || 0) + 1);
      }

      totalEngagement +=
        tweet.metrics.likes +
        tweet.metrics.retweets * 2 +
        tweet.metrics.replies;
    }

    const topHashtags = Array.from(hashtags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);

    return {
      hashtags: topHashtags,
      mentions: tweets.length,
      engagement: totalEngagement,
    };
  }

  private extractInfluencerOpinions(
    tweets: Tweet[],
    minFollowers: number
  ): TwitterSearchResult['influencers'] {
    return tweets
      .filter((tweet) => tweet.author.followers >= minFollowers)
      .sort((a, b) => b.author.followers - a.author.followers)
      .slice(0, 10)
      .map((tweet) => ({
        username: tweet.author.username,
        tweet: tweet.text,
        followers: tweet.author.followers,
        engagement:
          tweet.metrics.likes + tweet.metrics.retweets * 2 + tweet.metrics.replies,
      }));
  }

  private getMockTwitterData(symbol: string): TwitterSearchResult {
    console.log(`📝 Using mock Twitter data for ${symbol}`);

    const mockTweets: Tweet[] = [
      {
        id: '1',
        text: `Just analyzed ${symbol} charts - seeing strong bullish signals across multiple timeframes. Volume confirmation looking excellent! 📈🚀 #crypto #${symbol}`,
        author: {
          username: 'CryptoAnalystPro',
          name: 'Crypto Analyst',
          verified: true,
          followers: 125000,
        },
        metrics: { likes: 456, retweets: 89, replies: 34 },
        created_at: new Date().toISOString(),
        sentiment: 'positive',
      },
      {
        id: '2',
        text: `${symbol} fundamentals are getting stronger every month. Network activity up 40%, developer commits increasing. Long-term outlook very positive! 💎`,
        author: {
          username: 'BlockchainExpert',
          name: 'Blockchain Expert',
          verified: true,
          followers: 89000,
        },
        metrics: { likes: 289, retweets: 67, replies: 23 },
        created_at: new Date(Date.now() - 1800000).toISOString(),
        sentiment: 'positive',
      },
      {
        id: '3',
        text: `Whale alert! Large ${symbol} accumulation detected on-chain. Smart money is positioning for the next move. Following the whales! 🐋`,
        author: {
          username: 'WhaleWatcher',
          name: 'Whale Watcher',
          verified: false,
          followers: 45000,
        },
        metrics: { likes: 167, retweets: 45, replies: 12 },
        created_at: new Date(Date.now() - 3600000).toISOString(),
        sentiment: 'positive',
      },
      {
        id: '4',
        text: `${symbol} breaking out of consolidation pattern. Key resistance at current levels. Watch for volume confirmation before entering. #trading`,
        author: {
          username: 'TradingGuru',
          name: 'Trading Guru',
          verified: true,
          followers: 156000,
        },
        metrics: { likes: 234, retweets: 56, replies: 18 },
        created_at: new Date(Date.now() - 5400000).toISOString(),
        sentiment: 'neutral',
      },
      {
        id: '5',
        text: `Institutional interest in ${symbol} continues to grow. Several major funds have announced allocations. This is huge for long-term adoption! 🚀`,
        author: {
          username: 'InstitutionalCrypto',
          name: 'Institutional Crypto',
          verified: true,
          followers: 203000,
        },
        metrics: { likes: 512, retweets: 134, replies: 45 },
        created_at: new Date(Date.now() - 7200000).toISOString(),
        sentiment: 'positive',
      },
    ];

    return {
      tweets: mockTweets,
      sentiment: {
        overall: 'positive',
        score: 0.65,
        distribution: {
          positive: 75,
          negative: 5,
          neutral: 20,
        },
      },
      trending: {
        hashtags: [`#${symbol}`, '#crypto', '#trading', '#blockchain', '#bullish'],
        mentions: mockTweets.length,
        engagement: 2456,
      },
      influencers: mockTweets
        .filter((t) => t.author.followers >= 1000)
        .map((t) => ({
          username: t.author.username,
          tweet: t.text,
          followers: t.author.followers,
          engagement: t.metrics.likes + t.metrics.retweets * 2 + t.metrics.replies,
        })),
    };
  }

  async getTrendingCryptoTopics(limit: number = 10): Promise<string[]> {
    console.log('🔥 Fetching trending crypto topics from Twitter...');

    try {
      if (!this.bearerToken) {
        return this.getMockTrendingTopics();
      }

      const query = '(crypto OR cryptocurrency OR blockchain OR bitcoin OR ethereum) -is:retweet';
      const tweets = await this.fetchTweets(query, 100);

      const hashtags = new Map<string, number>();
      for (const tweet of tweets) {
        const tweetHashtags = tweet.text.match(/#\w+/g) || [];
        for (const tag of tweetHashtags) {
          hashtags.set(tag.toLowerCase(), (hashtags.get(tag.toLowerCase()) || 0) + 1);
        }
      }

      return Array.from(hashtags.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([tag]) => tag);
    } catch (error) {
      console.error('❌ Error fetching trending topics:', error);
      return this.getMockTrendingTopics();
    }
  }

  private getMockTrendingTopics(): string[] {
    return [
      '#Bitcoin',
      '#Ethereum',
      '#Crypto',
      '#Blockchain',
      '#DeFi',
      '#NFT',
      '#Web3',
      '#Altcoins',
      '#CryptoTrading',
      '#HODL',
    ];
  }
}

export const twitterService = new TwitterService();
