import { NewsItem } from '@/types';

const NEWS_SOURCES = {
  'CoinDesk': 'https://www.coindesk.com',
  'Cointelegraph': 'https://cointelegraph.com',
  'CryptoNieuws': 'https://www.cryptonieuws.nl',
  'Bitcoin Magazine': 'https://bitcoinmagazine.com',
  'Reuters Crypto': 'https://www.reuters.com/markets/currencies/crypto',
  'Bloomberg Crypto': 'https://www.bloomberg.com/crypto',
  'The Block': 'https://www.theblock.co',
  'Decrypt': 'https://decrypt.co',
  'BeInCrypto': 'https://beincrypto.com',
  'CoinTelegraph NL': 'https://nl.cointelegraph.com'
};

export async function fetchCryptoNews(symbol: string): Promise<NewsItem[]> {
  try {
    // Simulate news fetching with more diverse and detailed mock data
    const mockNews: NewsItem[] = [
      {
        title: `${symbol} Adoptie Versnelt: Institutionele Investeerders Verhogen Posities`,
        description: 'Grote financiële instellingen tonen toenemende interesse in cryptocurrency investeringen, met focus op lange termijn strategieën',
        source: 'CoinDesk',
        url: NEWS_SOURCES['CoinDesk'],
        publishedAt: new Date().toISOString(),
        sentiment: 'positive'
      },
      {
        title: `Technische Analyse: ${symbol} Vormt Bullish Patroon op Dagelijkse Timeframe`,
        description: 'Meerdere technische indicatoren wijzen op mogelijk opwaarts momentum in de komende handelssessies',
        source: 'CryptoNieuws',
        url: NEWS_SOURCES['CryptoNieuws'],
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        sentiment: 'positive'
      },
      {
        title: 'Nieuwe EU Crypto Regulering: Impact op Markt Stabiliteit',
        description: 'Europese toezichthouders introduceren nieuwe richtlijnen voor cryptocurrency handel en bewaring',
        source: 'Reuters Crypto',
        url: NEWS_SOURCES['Reuters Crypto'],
        publishedAt: new Date(Date.now() - 7200000).toISOString(),
        sentiment: 'neutral'
      },
      {
        title: `${symbol} Netwerk Activiteit Bereikt Nieuw Hoogtepunt`,
        description: 'On-chain metrics tonen verhoogde gebruikersactiviteit en transactievolumes',
        source: 'The Block',
        url: NEWS_SOURCES['The Block'],
        publishedAt: new Date(Date.now() - 10800000).toISOString(),
        sentiment: 'positive'
      },
      {
        title: 'Volatiliteit in Crypto Markten Neemt Toe',
        description: 'Handelaren bereiden zich voor op mogelijke prijsschommelingen door macro-economische factoren',
        source: 'Bloomberg Crypto',
        url: NEWS_SOURCES['Bloomberg Crypto'],
        publishedAt: new Date(Date.now() - 14400000).toISOString(),
        sentiment: 'neutral'
      },
      {
        title: `Ontwikkelaarsactiviteit rond ${symbol} Stijgt Significant`,
        description: 'Nieuwe technische verbeteringen en protocol upgrades in ontwikkeling',
        source: 'Decrypt',
        url: NEWS_SOURCES['Decrypt'],
        publishedAt: new Date(Date.now() - 18000000).toISOString(),
        sentiment: 'positive'
      }
    ];

    // Sort news by date, most recent first
    return mockNews.sort((a, b) => 
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  } catch (error) {
    console.error('Error fetching news:', error);
    return [];
  }
}

export function analyzeSentiment(news: NewsItem[]): string {
  if (news.length === 0) return 'Neutraal';

  const sentimentScores = {
    positive: 2,
    neutral: 0,
    negative: -2
  };

  const weightedSentiment = news.reduce((acc, item, index) => {
    // Give more weight to recent news
    const recencyWeight = 1 - (index / news.length) * 0.5;
    // Give more weight to certain sources
    const sourceWeight = item.source === 'Reuters Crypto' || 
                        item.source === 'Bloomberg Crypto' ? 1.5 : 1;
    
    return acc + (sentimentScores[item.sentiment] * recencyWeight * sourceWeight);
  }, 0);

  const averageSentiment = weightedSentiment / news.length;

  if (averageSentiment > 0.5) return 'Zeer Positief';
  if (averageSentiment > 0) return 'Positief';
  if (averageSentiment < -0.5) return 'Zeer Negatief';
  if (averageSentiment < 0) return 'Negatief';
  return 'Neutraal';
}

export function formatNewsSource(source: string, url: string): string {
  return `[${source}](${url})`;
}

export function categorizeNews(news: NewsItem[]): {
  trending: NewsItem[];
  technical: NewsItem[];
  regulatory: NewsItem[];
  development: NewsItem[];
} {
  return {
    trending: news.filter(item => 
      item.title.toLowerCase().includes('trend') || 
      item.title.toLowerCase().includes('adoptie') ||
      item.title.toLowerCase().includes('volume')
    ),
    technical: news.filter(item =>
      item.title.toLowerCase().includes('technisch') ||
      item.title.toLowerCase().includes('analyse') ||
      item.title.toLowerCase().includes('patroon')
    ),
    regulatory: news.filter(item =>
      item.title.toLowerCase().includes('regulering') ||
      item.title.toLowerCase().includes('wetgeving') ||
      item.title.toLowerCase().includes('toezichthouder')
    ),
    development: news.filter(item =>
      item.title.toLowerCase().includes('ontwikkel') ||
      item.title.toLowerCase().includes('upgrade') ||
      item.title.toLowerCase().includes('protocol')
    )
  };
}