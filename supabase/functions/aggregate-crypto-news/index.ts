import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const NEWS_SOURCES = [
  { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', priority: 10 },
  { name: 'Cointelegraph', url: 'https://cointelegraph.com/rss', priority: 10 },
  { name: 'CoinOtag', url: 'https://en.coinotag.com/feed/', priority: 9 },
  { name: 'The Block', url: 'https://www.theblock.co/rss.xml', priority: 10 },
  { name: 'Decrypt', url: 'https://decrypt.co/feed', priority: 9 },
  { name: 'Bitcoin Magazine', url: 'https://bitcoinmagazine.com/.rss/full/', priority: 8 },
  { name: 'CryptoSlate', url: 'https://cryptoslate.com/feed/', priority: 8 },
  { name: 'NewsBTC', url: 'https://www.newsbtc.com/feed/', priority: 7 },
  { name: 'CryptoPotato', url: 'https://cryptopotato.com/feed/', priority: 7 },
];

const CRYPTO_MAP: { [key: string]: string } = {
  'bitcoin': 'BTC', 'btc': 'BTC',
  'ethereum': 'ETH', 'eth': 'ETH',
  'ripple': 'XRP', 'xrp': 'XRP',
  'cardano': 'ADA', 'ada': 'ADA',
  'solana': 'SOL', 'sol': 'SOL',
  'polkadot': 'DOT', 'dot': 'DOT',
  'dogecoin': 'DOGE', 'doge': 'DOGE',
  'shiba': 'SHIB', 'avalanche': 'AVAX',
  'polygon': 'MATIC', 'chainlink': 'LINK',
  'litecoin': 'LTC', 'stellar': 'XLM',
  'tia': 'TIA', 'celestia': 'TIA',
};

const SENTIMENT_KEYWORDS = {
  positive: ['surge', 'soar', 'rally', 'gain', 'rise', 'bull', 'growth', 'breakthrough', 'all-time high', 'ath'],
  negative: ['crash', 'plunge', 'fall', 'drop', 'bear', 'decline', 'hack', 'scam', 'banned', 'collapse'],
};

const IMPACT_KEYWORDS = {
  high: ['breaking', 'major', 'sec', 'etf', 'banned', 'approved', 'trillion', 'billion'],
  medium: ['important', 'partnership', 'adoption', 'launch', 'upgrade', 'million'],
};

function extractCryptoSymbol(text: string): string | null {
  const lowerText = text.toLowerCase();
  for (const [keyword, symbol] of Object.entries(CRYPTO_MAP)) {
    if (lowerText.includes(keyword)) return symbol;
  }
  return 'BTC';
}

function analyzeSentiment(text: string): 'positive' | 'negative' | 'neutral' {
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

function calculateImpactScore(text: string): number {
  const lowerText = text.toLowerCase();
  let score = 50;
  
  IMPACT_KEYWORDS.high.forEach(keyword => {
    if (lowerText.includes(keyword)) score += 15;
  });
  
  IMPACT_KEYWORDS.medium.forEach(keyword => {
    if (lowerText.includes(keyword)) score += 5;
  });
  
  if (lowerText.includes('breaking')) score += 30;
  
  return Math.max(0, Math.min(100, score));
}

function determineCategory(impactScore: number, title: string): 'breaking' | 'important' | 'normal' {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('breaking') || impactScore >= 85) return 'breaking';
  if (impactScore >= 70) return 'important';
  return 'normal';
}

function extractXMLTag(xml: string, tag: string): string {
  const regex = new RegExp(`<${tag}>(.*?)<\/${tag}>`, 'i');
  const match = xml.match(regex);
  return match ? match[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim() : '';
}

async function fetchRSS(source: { name: string; url: string }): Promise<any[]> {
  try {
    const response = await fetch(source.url);
    const xml = await response.text();
    
    const items: any[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    const matches = xml.matchAll(itemRegex);
    
    for (const match of matches) {
      const itemXml = match[1];
      const title = extractXMLTag(itemXml, 'title');
      const description = extractXMLTag(itemXml, 'description');
      const link = extractXMLTag(itemXml, 'link');
      const pubDate = extractXMLTag(itemXml, 'pubDate');
      
      if (title && link) {
        const text = title + ' ' + description;
        const cryptoSymbol = extractCryptoSymbol(text);
        
        if (cryptoSymbol) {
          const sentiment = analyzeSentiment(text);
          const impactScore = calculateImpactScore(text);
          const category = determineCategory(impactScore, title);
          
          items.push({
            title,
            description,
            url: link,
            published_at: pubDate || new Date().toISOString(),
            source: source.name,
            crypto_symbol: cryptoSymbol,
            sentiment,
            impact_score: impactScore,
            category,
            created_at: new Date().toISOString(),
          });
        }
      }
    }
    
    return items;
  } catch (error) {
    console.error(`Error fetching ${source.name}:`, error);
    return [];
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    console.log('🚀 Starting news aggregation from', NEWS_SOURCES.length, 'sources...');
    
    // Fetch from all sources in parallel
    const promises = NEWS_SOURCES.map(source => fetchRSS(source));
    const results = await Promise.allSettled(promises);
    
    const allNews: any[] = [];
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        allNews.push(...result.value);
        console.log(`✅ ${NEWS_SOURCES[index].name}: ${result.value.length} items`);
      } else {
        console.error(`❌ ${NEWS_SOURCES[index].name}:`, result.reason);
      }
    });
    
    // Sort by impact and recency
    allNews.sort((a, b) => {
      const impactDiff = b.impact_score - a.impact_score;
      if (Math.abs(impactDiff) > 10) return impactDiff;
      return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
    });
    
    // Remove duplicates
    const seen = new Set<string>();
    const uniqueNews = allNews.filter(item => {
      const fingerprint = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 50);
      if (seen.has(fingerprint)) return false;
      seen.add(fingerprint);
      return true;
    });
    
    console.log(`✅ Aggregated ${uniqueNews.length} unique news items`);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        count: uniqueNews.length,
        news: uniqueNews.slice(0, 100) // Return top 100
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    console.error('Error in news aggregation:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});