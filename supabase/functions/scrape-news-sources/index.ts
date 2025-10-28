import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ScrapeRequest {
  sourceId: string;
  sourceUrl: string;
  selectors?: {
    title?: string;
    description?: string;
    link?: string;
    date?: string;
    image?: string;
  };
}

interface ScrapedItem {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  image?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get request body
    const requestData: ScrapeRequest = await req.json();
    const { sourceId, sourceUrl, selectors } = requestData;

    console.log(`🕷️  Scraping: ${sourceUrl}`);

    // Fetch the webpage
    const response = await fetch(sourceUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; CryptoNewsBot/1.0)",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch ${sourceUrl}: ${response.status}`);
    }

    const html = await response.text();

    // Parse HTML and extract news items
    const items = parseHTML(html, selectors || getDefaultSelectors(sourceUrl));

    console.log(`✅ Scraped ${items.length} items from ${sourceUrl}`);

    // Store items in database
    const processedItems = items.map(item => ({
      title: item.title,
      description: item.description,
      url: item.url,
      published_at: item.publishedAt,
      source: sourceId,
      source_id: sourceId,
      image_url: item.image,
      crypto_symbol: detectCryptoSymbol(item.title + ' ' + item.description),
      sentiment: 'neutral',
      impact_score: 50,
      category: 'news',
      keywords: [],
      created_at: new Date().toISOString(),
    }));

    // Insert into database
    const { data, error } = await supabase
      .from("crypto_news")
      .upsert(processedItems, {
        onConflict: "url",
        ignoreDuplicates: true,
      });

    if (error) {
      console.error("Error storing scraped items:", error);
      throw error;
    }

    return new Response(
      JSON.stringify({
        success: true,
        itemsScraped: items.length,
        itemsStored: processedItems.length,
        sourceId,
        timestamp: new Date().toISOString(),
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Scraping error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});

function parseHTML(html: string, selectors: any): ScrapedItem[] {
  const items: ScrapedItem[] = [];

  try {
    // Simple regex-based HTML parsing for common patterns
    // In production, use a proper HTML parser like cheerio

    // Extract article blocks (common patterns)
    const articlePatterns = [
      /<article[^>]*>(.*?)<\/article>/gs,
      /<div[^>]*class="[^"]*news[^"]*"[^>]*>(.*?)<\/div>/gs,
      /<div[^>]*class="[^"]*post[^"]*"[^>]*>(.*?)<\/div>/gs,
      /<div[^>]*class="[^"]*item[^"]*"[^>]*>(.*?)<\/div>/gs,
    ];

    let matches: RegExpMatchArray | null = null;

    for (const pattern of articlePatterns) {
      matches = html.match(pattern);
      if (matches && matches.length > 0) {
        break;
      }
    }

    if (!matches) {
      // Fallback: extract all links with crypto-related keywords
      return extractCryptoLinks(html);
    }

    for (const articleHtml of matches.slice(0, 20)) {
      const item = extractItemFromArticle(articleHtml, selectors);
      if (item) {
        items.push(item);
      }
    }
  } catch (error) {
    console.error("HTML parsing error:", error);
  }

  return items;
}

function extractItemFromArticle(articleHtml: string, selectors: any): ScrapedItem | null {
  try {
    // Extract title
    const titleMatch = articleHtml.match(/<h[123][^>]*>(.*?)<\/h[123]>/i);
    let title = titleMatch ? stripHTML(titleMatch[1]) : '';

    if (!title) {
      const titleAltMatch = articleHtml.match(/<a[^>]*title="([^"]+)"/i);
      title = titleAltMatch ? titleAltMatch[1] : '';
    }

    if (!title) return null;

    // Extract URL
    const urlMatch = articleHtml.match(/<a[^>]*href="([^"]+)"/i);
    let url = urlMatch ? urlMatch[1] : '';

    // Make URL absolute
    if (url && !url.startsWith('http')) {
      url = ''; // Skip relative URLs for now
    }

    if (!url) return null;

    // Extract description
    const descMatch = articleHtml.match(/<p[^>]*>(.*?)<\/p>/i);
    const description = descMatch ? stripHTML(descMatch[1]) : title;

    // Extract image
    const imgMatch = articleHtml.match(/<img[^>]*src="([^"]+)"/i);
    const image = imgMatch ? imgMatch[1] : undefined;

    // Extract date
    const dateMatch = articleHtml.match(/<time[^>]*datetime="([^"]+)"/i);
    let publishedAt = dateMatch ? dateMatch[1] : new Date().toISOString();

    // Alternative date formats
    if (!dateMatch) {
      const dateAltMatch = articleHtml.match(/\d{4}-\d{2}-\d{2}/);
      publishedAt = dateAltMatch ? new Date(dateAltMatch[0]).toISOString() : new Date().toISOString();
    }

    return {
      title,
      description,
      url,
      publishedAt,
      image,
    };
  } catch (error) {
    console.error("Item extraction error:", error);
    return null;
  }
}

function extractCryptoLinks(html: string): ScrapedItem[] {
  const items: ScrapedItem[] = [];
  const cryptoKeywords = ['bitcoin', 'ethereum', 'crypto', 'blockchain', 'btc', 'eth', 'defi', 'nft'];

  // Extract all links
  const linkPattern = /<a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi;
  const matches = html.matchAll(linkPattern);

  for (const match of matches) {
    const url = match[1];
    const linkText = stripHTML(match[2]);

    // Check if link contains crypto keywords
    const lowerText = linkText.toLowerCase();
    const hasCryptoKeyword = cryptoKeywords.some(keyword => lowerText.includes(keyword));

    if (hasCryptoKeyword && url.startsWith('http')) {
      items.push({
        title: linkText,
        description: linkText,
        url: url,
        publishedAt: new Date().toISOString(),
      });

      if (items.length >= 10) break;
    }
  }

  return items;
}

function stripHTML(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function getDefaultSelectors(url: string): any {
  // Return default selectors based on URL
  if (url.includes('coingecko.com')) {
    return {
      title: 'h2.tw-text-gray-900',
      description: 'p.tw-text-gray-500',
      link: 'a.tw-flex',
      date: 'time',
    };
  } else if (url.includes('coinmarketcap.com')) {
    return {
      title: 'h3',
      description: 'p',
      link: 'a',
      date: 'time',
    };
  }

  // Generic selectors
  return {
    title: 'h2, h3',
    description: 'p',
    link: 'a',
    date: 'time',
  };
}

function detectCryptoSymbol(text: string): string {
  const lowerText = text.toLowerCase();

  const cryptoMap: Record<string, string> = {
    'bitcoin': 'BTC',
    'btc': 'BTC',
    'ethereum': 'ETH',
    'eth': 'ETH',
    'solana': 'SOL',
    'sol': 'SOL',
    'ripple': 'XRP',
    'xrp': 'XRP',
    'cardano': 'ADA',
    'ada': 'ADA',
  };

  for (const [keyword, symbol] of Object.entries(cryptoMap)) {
    if (lowerText.includes(keyword)) {
      return symbol;
    }
  }

  return 'BTC';
}
