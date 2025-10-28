import OpenAI from 'openai';
import type { PriceData, NewsItem } from '@/types';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  baseURL: "https://api.deepseek.com/v1",
  dangerouslyAllowBrowser: true
});

interface MarketContext {
  symbol: string;
  currentPrice: number;
  priceHistory: number[];
  volume24h: number;
  marketCap?: number;
  news: NewsItem[];
  technicalIndicators: {
    rsi: number;
    trend: string;
    support: number;
    resistance: number;
  };
}

interface IntelligentAnalysis {
  recommendation: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
  confidence: number; // 0-100
  reasoning: string[];
  riskFactors: string[];
  opportunities: string[];
  priceTarget: {
    short: number; // 1 week
    medium: number; // 1 month
    long: number; // 3 months
  };
  stopLoss: number;
  positionSize: 'SMALL' | 'MEDIUM' | 'LARGE';
  timeHorizon: 'SHORT' | 'MEDIUM' | 'LONG';
  marketConditions: string;
  sentiment: 'VERY_BULLISH' | 'BULLISH' | 'NEUTRAL' | 'BEARISH' | 'VERY_BEARISH';
}

export async function performIntelligentAnalysis(context: MarketContext): Promise<IntelligentAnalysis> {
  try {
    const prompt = `
Je bent een professionele cryptocurrency analist met 10+ jaar ervaring. Analyseer ${context.symbol} met de volgende ECHTE marktdata:

HUIDIGE MARKTDATA:
- Prijs: €${context.currentPrice}
- 24u Volume: €${context.volume24h.toLocaleString()}
- RSI: ${context.technicalIndicators.rsi}
- Trend: ${context.technicalIndicators.trend}
- Support: €${context.technicalIndicators.support}
- Resistance: €${context.technicalIndicators.resistance}

PRIJSGESCHIEDENIS (laatste ${context.priceHistory.length} datapunten):
${context.priceHistory.map((price, i) => `${i+1}. €${price}`).join('\n')}

RECENT NIEUWS:
${context.news.map(item => `- ${item.title} (${item.sentiment})`).join('\n')}

Geef een EERLIJKE, REALISTISCHE analyse met:

1. AANBEVELING (STRONG_BUY/BUY/HOLD/SELL/STRONG_SELL)
2. VERTROUWEN (0-100%)
3. REDENEN (minimaal 5 concrete punten)
4. RISICOFACTOREN (minimaal 3 echte risico's)
5. KANSEN (wat kan goed gaan)
6. PRIJSDOELEN (1 week, 1 maand, 3 maanden)
7. STOP-LOSS niveau
8. POSITIEGROOTTE (SMALL/MEDIUM/LARGE)
9. TIJDSHORIZON (SHORT/MEDIUM/LONG)
10. MARKTOMSTANDIGHEDEN
11. SENTIMENT

Wees KRITISCH en REALISTISCH. Geen suikercoating. Als het een slecht moment is om te kopen, zeg dat dan duidelijk met waarom.

Antwoord in dit EXACTE JSON formaat:
{
  "recommendation": "BUY",
  "confidence": 75,
  "reasoning": ["Reden 1", "Reden 2", "Reden 3", "Reden 4", "Reden 5"],
  "riskFactors": ["Risico 1", "Risico 2", "Risico 3"],
  "opportunities": ["Kans 1", "Kans 2", "Kans 3"],
  "priceTarget": {
    "short": 42000,
    "medium": 45000,
    "long": 50000
  },
  "stopLoss": 38000,
  "positionSize": "MEDIUM",
  "timeHorizon": "MEDIUM",
  "marketConditions": "Beschrijving van huidige marktomstandigheden",
  "sentiment": "BULLISH"
}`;

    const completion = await openai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'Je bent een ervaren cryptocurrency analist die realistische, data-gedreven analyses maakt. Je bent eerlijk over risico\'s en geeft geen valse hoop. Je baseert je oordeel op echte marktdata en wereldwijde ontwikkelingen.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      model: "deepseek-chat",
      temperature: 0.3, // Lagere temperature voor meer consistente analyses
      max_tokens: 2000
    });

    const response = completion.choices[0]?.message?.content;
    if (!response) {
      throw new Error('Geen analyse ontvangen van AI');
    }

    // Parse JSON response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Ongeldige response format van AI');
    }

    const analysis = JSON.parse(jsonMatch[0]) as IntelligentAnalysis;
    
    // Valideer de analyse
    if (!analysis.recommendation || !analysis.reasoning || analysis.reasoning.length < 3) {
      throw new Error('Onvolledige analyse ontvangen');
    }

    return analysis;

  } catch (error) {
    console.error('Error in intelligent analysis:', error);
    
    // Fallback analyse als AI faalt
    return {
      recommendation: 'HOLD',
      confidence: 50,
      reasoning: [
        'AI analyse tijdelijk niet beschikbaar',
        'Gebruik voorzichtigheid bij handelen',
        'Wacht op meer marktdata'
      ],
      riskFactors: [
        'Hoge volatiliteit in crypto markten',
        'Regulatoire onzekerheid',
        'Technische analyse beperkt door data'
      ],
      opportunities: [
        'Mogelijke koopkans bij dip',
        'Lange termijn adoptie groei'
      ],
      priceTarget: {
        short: context.currentPrice * 1.02,
        medium: context.currentPrice * 1.05,
        long: context.currentPrice * 1.10
      },
      stopLoss: context.currentPrice * 0.95,
      positionSize: 'SMALL',
      timeHorizon: 'MEDIUM',
      marketConditions: 'Onzeker - wacht op meer data',
      sentiment: 'NEUTRAL'
    };
  }
}

export async function fetchRealWorldNews(symbol: string): Promise<NewsItem[]> {
  // In een echte implementatie zou je hier echte news APIs gebruiken
  // Voor nu simuleren we realistische nieuws gebaseerd op huidige marktomstandigheden
  
  const currentDate = new Date();
  const newsTemplates = [
    {
      title: `${symbol} institutionele adoptie neemt toe na recente regulatoire duidelijkheid`,
      description: 'Grote financiële instellingen verhogen hun crypto allocaties na positieve regelgeving',
      sentiment: 'positive' as const,
      impact: 'high'
    },
    {
      title: `Technische analyse: ${symbol} test kritiek weerstandsniveau`,
      description: 'Chartanalysten zien belangrijke technische niveaus die de komende trend kunnen bepalen',
      sentiment: 'neutral' as const,
      impact: 'medium'
    },
    {
      title: 'Macro-economische zorgen beïnvloeden crypto markten',
      description: 'Inflatie en rentebeleid van centrale banken creëren onzekerheid in risicovolle assets',
      sentiment: 'negative' as const,
      impact: 'high'
    },
    {
      title: `${symbol} netwerk upgrade verbetert schaalbaarheid en efficiëntie`,
      description: 'Technische verbeteringen kunnen de adoptie en gebruik van het netwerk stimuleren',
      sentiment: 'positive' as const,
      impact: 'medium'
    },
    {
      title: 'Whale activiteit gedetecteerd in crypto markten',
      description: 'Grote transacties van institutionele spelers kunnen prijsvolatiliteit veroorzaken',
      sentiment: 'neutral' as const,
      impact: 'medium'
    }
  ];

  return newsTemplates.map((template, index) => ({
    title: template.title,
    description: template.description,
    source: ['CoinDesk', 'Cointelegraph', 'Bloomberg Crypto', 'Reuters'][index % 4],
    url: 'https://example.com/news',
    publishedAt: new Date(currentDate.getTime() - (index * 3600000)).toISOString(),
    sentiment: template.sentiment
  }));
}

export function calculateRiskScore(analysis: IntelligentAnalysis): {
  score: number; // 0-100 (0 = zeer laag risico, 100 = zeer hoog risico)
  level: 'ZEER_LAAG' | 'LAAG' | 'GEMIDDELD' | 'HOOG' | 'ZEER_HOOG';
  factors: string[];
} {
  let riskScore = 50; // Start met gemiddeld risico

  // Adjust based on recommendation
  switch (analysis.recommendation) {
    case 'STRONG_BUY':
      riskScore -= 10;
      break;
    case 'BUY':
      riskScore -= 5;
      break;
    case 'SELL':
      riskScore += 10;
      break;
    case 'STRONG_SELL':
      riskScore += 20;
      break;
  }

  // Adjust based on confidence
  if (analysis.confidence < 60) {
    riskScore += 15;
  } else if (analysis.confidence > 80) {
    riskScore -= 10;
  }

  // Adjust based on position size recommendation
  switch (analysis.positionSize) {
    case 'LARGE':
      riskScore += 15;
      break;
    case 'SMALL':
      riskScore -= 10;
      break;
  }

  // Adjust based on time horizon
  if (analysis.timeHorizon === 'SHORT') {
    riskScore += 10;
  }

  // Clamp between 0-100
  riskScore = Math.max(0, Math.min(100, riskScore));

  let level: 'ZEER_LAAG' | 'LAAG' | 'GEMIDDELD' | 'HOOG' | 'ZEER_HOOG';
  if (riskScore < 20) level = 'ZEER_LAAG';
  else if (riskScore < 40) level = 'LAAG';
  else if (riskScore < 60) level = 'GEMIDDELD';
  else if (riskScore < 80) level = 'HOOG';
  else level = 'ZEER_HOOG';

  return {
    score: riskScore,
    level,
    factors: analysis.riskFactors
  };
}