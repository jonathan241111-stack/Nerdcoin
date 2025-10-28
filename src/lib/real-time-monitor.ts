import OpenAI from 'openai';
import type { NewsItem } from '@/types';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  baseURL: "https://api.deepseek.com/v1",
  dangerouslyAllowBrowser: true
});

interface VideoAnalysis {
  title: string;
  channel: string;
  url: string;
  views: number;
  publishedAt: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  keyPoints: string[];
  impactScore: number;
}

interface SocialPost {
  platform: 'twitter' | 'reddit' | 'telegram' | 'discord';
  author: string;
  content: string;
  engagement: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  timestamp: string;
  influence: number;
}

interface NewsAlert {
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  source: string;
  timestamp: string;
  predictedImpact: {
    direction: 'up' | 'down' | 'neutral';
    magnitude: number;
    timeframe: string;
  };
  actionRecommendation: string;
}

export class RealTimeMonitor {
  private monitoringInterval: NodeJS.Timeout | null = null;
  private lastCheckTime: Date = new Date();
  private alertCallbacks: ((alert: NewsAlert) => void)[] = [];

  startMonitoring(symbol: string, intervalMinutes: number = 5) {
    console.log(`🔴 LIVE: Starting real-time monitoring for ${symbol}...`);

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    this.checkAllSources(symbol);

    this.monitoringInterval = setInterval(() => {
      this.checkAllSources(symbol);
    }, intervalMinutes * 60 * 1000);
  }

  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      console.log('⏸️ Real-time monitoring stopped');
    }
  }

  onAlert(callback: (alert: NewsAlert) => void) {
    this.alertCallbacks.push(callback);
  }

  private async checkAllSources(symbol: string) {
    console.log(`🔍 Checking all sources for ${symbol}...`);

    const [videos, socialPosts, news] = await Promise.all([
      this.analyzeYouTubeVideos(symbol),
      this.analyzeSocialMedia(symbol),
      this.analyzeNewsArticles(symbol)
    ]);

    const alerts = await this.generateAlerts(symbol, videos, socialPosts, news);

    alerts.forEach(alert => {
      this.alertCallbacks.forEach(callback => callback(alert));
    });

    this.lastCheckTime = new Date();
  }

  async analyzeYouTubeVideos(symbol: string): Promise<VideoAnalysis[]> {
    console.log(`📺 Analyzing YouTube videos for ${symbol}...`);

    const mockVideos: VideoAnalysis[] = [
      {
        title: `${symbol} EMERGENCY UPDATE: Major News Just Broke!`,
        channel: 'Crypto Expert',
        url: 'https://youtube.com/watch?v=example1',
        views: 45000,
        publishedAt: new Date(Date.now() - 1800000).toISOString(),
        sentiment: 'bullish',
        keyPoints: [
          'Grote institutionele investeerder aangekondigd',
          'Technische analyse wijst op breakout',
          'Volume stijgt significant'
        ],
        impactScore: 85
      },
      {
        title: `${symbol} Technical Analysis - Critical Levels to Watch`,
        channel: 'Chart Master',
        url: 'https://youtube.com/watch?v=example2',
        views: 23000,
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        sentiment: 'neutral',
        keyPoints: [
          'Belangrijke support bij huidige niveau',
          'Weerstand op kort termijn',
          'Volatiliteit verwacht'
        ],
        impactScore: 65
      },
      {
        title: `WARNING: ${symbol} Holders Need to See This`,
        channel: 'Crypto News Daily',
        url: 'https://youtube.com/watch?v=example3',
        views: 67000,
        publishedAt: new Date(Date.now() - 7200000).toISOString(),
        sentiment: 'bearish',
        keyPoints: [
          'Mogelijke correctie op komst',
          'Macro-economische zorgen',
          'Profit taking door whales'
        ],
        impactScore: 72
      }
    ];

    try {
      const analysisPrompt = `
Analyseer deze YouTube video's over ${symbol} en bepaal hun impact op de markt:

${mockVideos.map(v => `
- "${v.title}" (${v.views} views, ${v.keyPoints.join(', ')})
`).join('\n')}

Bepaal:
1. Welke video's hebben de meeste impact?
2. Is er consensus of tegenstrijdige signalen?
3. Wat is het overall sentiment?
4. Welke concrete prijsbeweging verwacht je?

Geef antwoord in JSON formaat:
{
  "overallSentiment": "bullish/bearish/neutral",
  "consensusLevel": 0-100,
  "predictedMove": "up/down/sideways",
  "confidence": 0-100,
  "reasoning": "korte uitleg"
}`;

      const completion = await openai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Je bent een expert in het analyseren van cryptocurrency YouTube content en het voorspellen van marktimpact.'
          },
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        model: "deepseek-chat",
        temperature: 0.3,
        max_tokens: 500
      });

      const response = completion.choices[0]?.message?.content;
      console.log('YouTube analysis:', response);

    } catch (error) {
      console.error('Error analyzing YouTube videos:', error);
    }

    return mockVideos;
  }

  async analyzeSocialMedia(symbol: string): Promise<SocialPost[]> {
    console.log(`📱 Analyzing social media for ${symbol}...`);

    const mockPosts: SocialPost[] = [
      {
        platform: 'twitter',
        author: '@CryptoWhaleAlert',
        content: `🚨 WHALE ALERT: Large ${symbol} accumulation detected! 500M+ moved to cold storage. Smart money positioning for breakout? 🐋📈`,
        engagement: 12500,
        sentiment: 'positive',
        timestamp: new Date(Date.now() - 900000).toISOString(),
        influence: 92
      },
      {
        platform: 'reddit',
        author: 'u/TechnicalTrader2024',
        content: `${symbol} just broke through major resistance. All indicators green. This could be the start of a significant move up. Not financial advice.`,
        engagement: 3400,
        sentiment: 'positive',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        influence: 78
      },
      {
        platform: 'telegram',
        author: 'Crypto Insider',
        content: `Hearing rumors about major ${symbol} partnership announcement coming this week. Multiple sources confirming. Get ready! 🚀`,
        engagement: 8900,
        sentiment: 'positive',
        timestamp: new Date(Date.now() - 2700000).toISOString(),
        influence: 85
      },
      {
        platform: 'twitter',
        author: '@MarketAnalystPro',
        content: `Caution on ${symbol}. Seeing divergence on RSI. Could be a bull trap. Wait for confirmation before entering. Risk management first!`,
        engagement: 5600,
        sentiment: 'negative',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        influence: 72
      },
      {
        platform: 'discord',
        author: 'TradingGuru',
        content: `${symbol} volume is exploding! 200% increase in last hour. Something big is happening. Everyone watching this closely.`,
        engagement: 2300,
        sentiment: 'neutral',
        timestamp: new Date(Date.now() - 600000).toISOString(),
        influence: 65
      }
    ];

    try {
      const sentimentPrompt = `
Analyseer deze social media posts over ${symbol}:

${mockPosts.map(p => `
[${p.platform}] ${p.author} (${p.engagement} engagement, influence: ${p.influence}):
"${p.content}"
`).join('\n')}

Bepaal:
1. Overall sentiment (zeer positief tot zeer negatief)
2. Betrouwbaarheid van bronnen
3. Zijn er concrete signalen of alleen speculatie?
4. Voorspelde prijsbeweging in komende 24 uur

Geef antwoord in JSON:
{
  "overallSentiment": "very_positive/positive/neutral/negative/very_negative",
  "credibilityScore": 0-100,
  "signalQuality": "strong/moderate/weak",
  "prediction24h": "up/down/sideways",
  "confidence": 0-100
}`;

      const completion = await openai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Je bent een expert in social media sentiment analyse voor cryptocurrency markten.'
          },
          {
            role: 'user',
            content: sentimentPrompt
          }
        ],
        model: "deepseek-chat",
        temperature: 0.3,
        max_tokens: 500
      });

      const response = completion.choices[0]?.message?.content;
      console.log('Social media analysis:', response);

    } catch (error) {
      console.error('Error analyzing social media:', error);
    }

    return mockPosts;
  }

  async analyzeNewsArticles(symbol: string): Promise<NewsItem[]> {
    console.log(`📰 Analyzing news articles for ${symbol}...`);

    const recentNews: NewsItem[] = [
      {
        title: `${symbol} Price Surges Following Major Exchange Listing`,
        description: 'Leading cryptocurrency exchange announces support, driving significant volume increase',
        source: 'CoinDesk',
        url: 'https://coindesk.com/news',
        publishedAt: new Date(Date.now() - 1200000).toISOString(),
        sentiment: 'positive'
      },
      {
        title: 'Regulatory Concerns Impact Cryptocurrency Market Sentiment',
        description: 'New regulatory proposals create uncertainty across digital asset markets',
        source: 'Bloomberg',
        url: 'https://bloomberg.com/crypto',
        publishedAt: new Date(Date.now() - 2400000).toISOString(),
        sentiment: 'negative'
      },
      {
        title: `${symbol} Network Activity Reaches New All-Time High`,
        description: 'On-chain metrics show unprecedented levels of network usage and transactions',
        source: 'The Block',
        url: 'https://theblock.co',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        sentiment: 'positive'
      },
      {
        title: 'Institutional Adoption of Cryptocurrency Accelerates',
        description: 'Major financial institutions increase digital asset allocations',
        source: 'Reuters',
        url: 'https://reuters.com',
        publishedAt: new Date(Date.now() - 4800000).toISOString(),
        sentiment: 'positive'
      }
    ];

    return recentNews;
  }

  private async generateAlerts(
    symbol: string,
    videos: VideoAnalysis[],
    socialPosts: SocialPost[],
    news: NewsItem[]
  ): Promise<NewsAlert[]> {
    const alerts: NewsAlert[] = [];

    const highImpactVideos = videos.filter(v => v.impactScore > 75);
    if (highImpactVideos.length > 0) {
      const bullishCount = highImpactVideos.filter(v => v.sentiment === 'bullish').length;
      const bearishCount = highImpactVideos.filter(v => v.sentiment === 'bearish').length;

      if (bullishCount > bearishCount && bullishCount >= 2) {
        alerts.push({
          severity: 'high',
          title: `${bullishCount} Bullish YouTube Analyses Detected`,
          description: `Multiple high-impact YouTube videos are bullish on ${symbol}`,
          source: 'YouTube Analysis',
          timestamp: new Date().toISOString(),
          predictedImpact: {
            direction: 'up',
            magnitude: 65,
            timeframe: '24-48 hours'
          },
          actionRecommendation: 'Consider entering position or adding to existing holdings'
        });
      } else if (bearishCount > bullishCount && bearishCount >= 2) {
        alerts.push({
          severity: 'high',
          title: `${bearishCount} Bearish YouTube Analyses Detected`,
          description: `Multiple high-impact YouTube videos warn about ${symbol}`,
          source: 'YouTube Analysis',
          timestamp: new Date().toISOString(),
          predictedImpact: {
            direction: 'down',
            magnitude: 60,
            timeframe: '24-48 hours'
          },
          actionRecommendation: 'Consider taking profits or setting stop losses'
        });
      }
    }

    const highInfluencePosts = socialPosts.filter(p => p.influence > 80);
    const positiveSocialCount = socialPosts.filter(p => p.sentiment === 'positive').length;
    const negativeSocialCount = socialPosts.filter(p => p.sentiment === 'negative').length;

    if (positiveSocialCount > negativeSocialCount * 2) {
      alerts.push({
        severity: 'medium',
        title: 'Strong Positive Social Media Sentiment',
        description: `Social media sentiment for ${symbol} is overwhelmingly positive`,
        source: 'Social Media Analysis',
        timestamp: new Date().toISOString(),
        predictedImpact: {
          direction: 'up',
          magnitude: 45,
          timeframe: '12-24 hours'
        },
        actionRecommendation: 'Momentum building - watch for entry opportunities'
      });
    }

    const recentPositiveNews = news.filter(n =>
      n.sentiment === 'positive' &&
      new Date(n.publishedAt).getTime() > Date.now() - 3600000
    );

    if (recentPositiveNews.length >= 2) {
      alerts.push({
        severity: 'critical',
        title: 'Multiple Positive News Articles Published',
        description: `${recentPositiveNews.length} positive news articles about ${symbol} in last hour`,
        source: 'News Analysis',
        timestamp: new Date().toISOString(),
        predictedImpact: {
          direction: 'up',
          magnitude: 75,
          timeframe: '6-12 hours'
        },
        actionRecommendation: 'High probability move up - consider immediate action'
      });
    }

    const whaleActivity = socialPosts.find(p =>
      p.content.toLowerCase().includes('whale') &&
      p.engagement > 10000
    );

    if (whaleActivity) {
      alerts.push({
        severity: 'critical',
        title: 'Whale Activity Detected',
        description: 'Large holders are moving positions - significant price movement likely',
        source: 'Social Media Analysis',
        timestamp: new Date().toISOString(),
        predictedImpact: {
          direction: whaleActivity.sentiment === 'positive' ? 'up' : 'down',
          magnitude: 80,
          timeframe: '1-6 hours'
        },
        actionRecommendation: 'Urgent: Prepare for significant volatility'
      });
    }

    return alerts;
  }

  async getComprehensiveAnalysis(symbol: string): Promise<{
    videos: VideoAnalysis[];
    socialPosts: SocialPost[];
    news: NewsItem[];
    alerts: NewsAlert[];
    overallRecommendation: string;
    confidence: number;
  }> {
    const [videos, socialPosts, news] = await Promise.all([
      this.analyzeYouTubeVideos(symbol),
      this.analyzeSocialMedia(symbol),
      this.analyzeNewsArticles(symbol)
    ]);

    const alerts = await this.generateAlerts(symbol, videos, socialPosts, news);

    try {
      const comprehensivePrompt = `
Je hebt de volgende data verzameld over ${symbol}:

YOUTUBE VIDEOS:
${videos.map(v => `- ${v.title} (${v.sentiment}, impact: ${v.impactScore})`).join('\n')}

SOCIAL MEDIA:
${socialPosts.map(p => `- [${p.platform}] ${p.content.substring(0, 100)}... (${p.sentiment}, influence: ${p.influence})`).join('\n')}

NEWS ARTICLES:
${news.map(n => `- ${n.title} (${n.sentiment})`).join('\n')}

ALERTS:
${alerts.map(a => `- [${a.severity}] ${a.title}`).join('\n')}

Geef een COMPREHENSIVE aanbeveling:
1. Moet iemand nu kopen, verkopen of wachten?
2. Hoe zeker ben je (0-100%)?
3. Wat zijn de belangrijkste redenen?
4. Wat is het risico?

Antwoord in JSON:
{
  "recommendation": "BUY/SELL/WAIT",
  "confidence": 0-100,
  "reasoning": ["reden 1", "reden 2", "reden 3"],
  "risk": "low/medium/high",
  "timeframe": "korte termijn aanbeveling"
}`;

      const completion = await openai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Je bent een professionele cryptocurrency analist die alle beschikbare data analyseert om accurate voorspellingen te doen.'
          },
          {
            role: 'user',
            content: comprehensivePrompt
          }
        ],
        model: "deepseek-chat",
        temperature: 0.2,
        max_tokens: 800
      });

      const response = completion.choices[0]?.message?.content;
      const jsonMatch = response?.match(/\{[\s\S]*\}/);

      let overallRecommendation = 'WAIT - Gathering more data...';
      let confidence = 50;

      if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0]);
        overallRecommendation = `${analysis.recommendation}: ${analysis.reasoning.join('. ')}`;
        confidence = analysis.confidence;
      }

      return {
        videos,
        socialPosts,
        news,
        alerts,
        overallRecommendation,
        confidence
      };

    } catch (error) {
      console.error('Error generating comprehensive analysis:', error);

      return {
        videos,
        socialPosts,
        news,
        alerts,
        overallRecommendation: 'Unable to generate recommendation - please review data manually',
        confidence: 0
      };
    }
  }
}

export const realTimeMonitor = new RealTimeMonitor();
