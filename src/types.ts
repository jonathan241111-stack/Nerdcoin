export interface PriceData {
  timestamp: string | number;
  price: number | null;
  geckoPrice?: number | null;
  binancePrice?: number | null;
  krakenPrice?: number | null;
  averagePrice?: number | null;
  volume?: number;
  change24h?: number;
}

export interface BitvavoMarket {
  market: string;
  status: string;
}

export interface EntryExit {
  entry: number | null;
  exit: number | null;
  expectedProfit: number;
  profitPercentage: number;
}

export interface Strategy {
  id: string;
  name: string;
  icon: string;
}

export interface AIAnalysis {
  prediction: string;
  confidence: number;
  reasoning: string;
  tradingAdvice: string;
  riskLevel: 'low' | 'medium' | 'high';
  shortTermOutlook: string;
  longTermOutlook: string;
  keyFactors: string[];
}

export interface NewsItem {
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

export interface UserPoints {
  total: number;
  history: PointTransaction[];
}

export interface PointTransaction {
  id: string;
  amount: number;
  type: 'earn' | 'spend' | 'purchase';
  description: string;
  timestamp: string;
}

export interface PointProduct {
  id: string;
  name: string;
  points: number;
  description: string;
  icon: string;
}