import { calculateRSI, calculateMACD, calculateBollingerBands } from './technical-analysis';

export async function analyzeMarket(
  currentPrice: number,
  historicalPrices: number[],
  newsHeadlines: string[] = []
): Promise<{
  trend: 'up' | 'down' | 'sideways';
  strength: 'strong' | 'moderate' | 'weak';
  volatility: 'high' | 'medium' | 'low';
  confidence: number;
  prediction: string;
  sentiment: string;
  support: number;
  resistance: number;
  momentum: 'increasing' | 'decreasing' | 'stable';
  volume: 'high' | 'medium' | 'low';
  marketPhase: 'accumulation' | 'markup' | 'distribution' | 'markdown';
  rsiValue: number;
  macdSignal: 'buy' | 'sell' | 'neutral';
  buySignal: 'buy' | 'sell' | 'hold';
  buySignalStrength: number;
}> {
  try {
    if (!currentPrice || isNaN(currentPrice) || historicalPrices.length === 0) {
      throw new Error('Onvoldoende data voor analyse');
    }

    const prices = [...historicalPrices, currentPrice].filter(p => p !== null && p !== undefined && !isNaN(p));
    
    if (prices.length < 2) {
      throw new Error('Onvoldoende prijsdata voor analyse');
    }

    // Calculate technical indicators
    const rsi = calculateRSI(prices);
    const macd = calculateMACD(prices);
    const bb = calculateBollingerBands(prices);

    // Determine trend
    const priceChange = ((prices[prices.length - 1] - prices[0]) / prices[0]) * 100;
    let trend: 'up' | 'down' | 'sideways';
    let strength: 'strong' | 'moderate' | 'weak';
    let confidence = 0.5;

    if (Math.abs(priceChange) < 1) {
      trend = 'sideways';
      strength = 'weak';
    } else if (priceChange > 0) {
      trend = 'up';
      strength = Math.abs(priceChange) > 5 ? 'strong' : 'moderate';
    } else {
      trend = 'down';
      strength = Math.abs(priceChange) > 5 ? 'strong' : 'moderate';
    }

    // Calculate volatility
    const volatility = calculateVolatility(prices);
    const volatilityLevel = volatility > 5 ? 'high' : volatility > 2 ? 'medium' : 'low';

    // Analyze momentum
    const momentum = prices[prices.length - 1] > prices[prices.length - 2] ? 'increasing' : 'decreasing';

    // Determine market phase
    const marketPhase = determineMarketPhase(rsi, momentum);

    // Generate prediction
    const prediction = generatePrediction(trend, strength, rsi, macd, volatilityLevel);

    // Analyze sentiment
    const sentiment = analyzeSentiment(newsHeadlines);

    // Calculate support and resistance
    const { support, resistance } = calculateSupportResistance(prices);

    // Generate buy/sell signal
    const { signal, strength: signalStrength } = generateTradingSignal(
      trend,
      rsi,
      macd,
      bb,
      volatilityLevel,
      marketPhase,
      sentiment
    );

    return {
      trend,
      strength,
      volatility: volatilityLevel,
      confidence,
      prediction,
      sentiment,
      support,
      resistance,
      momentum,
      volume: volatilityLevel === 'high' ? 'high' : 'medium',
      marketPhase,
      rsiValue: rsi,
      macdSignal: macd.histogram > 0 ? 'buy' : macd.histogram < 0 ? 'sell' : 'neutral',
      buySignal: signal,
      buySignalStrength: signalStrength
    };
  } catch (error) {
    console.error('Error in market analysis:', error);
    throw new Error('Fout bij het analyseren van de markt');
  }
}

function calculateVolatility(prices: number[]): number {
  const returns = prices.slice(1).map((price, i) => (price - prices[i]) / prices[i] * 100);
  return Math.sqrt(returns.reduce((sum, ret) => sum + ret * ret, 0) / returns.length);
}

function determineMarketPhase(
  rsi: number,
  momentum: string
): 'accumulation' | 'markup' | 'distribution' | 'markdown' {
  if (rsi < 30) return 'accumulation';
  if (rsi > 70) return 'distribution';
  return momentum === 'increasing' ? 'markup' : 'markdown';
}

function generatePrediction(
  trend: string,
  strength: string,
  rsi: number,
  macd: { histogram: number },
  volatility: string
): string {
  const predictions = [];

  if (trend === 'up' && strength === 'strong') {
    predictions.push('Sterke opwaartse trend gedetecteerd');
  } else if (trend === 'down' && strength === 'strong') {
    predictions.push('Sterke neerwaartse trend gedetecteerd');
  } else {
    predictions.push('Zijwaartse beweging of zwakke trend');
  }

  if (rsi > 70) {
    predictions.push('Overbought conditie, correctie mogelijk');
  } else if (rsi < 30) {
    predictions.push('Oversold conditie, herstel mogelijk');
  }

  if (macd.histogram > 0) {
    predictions.push('Positieve MACD divergentie');
  } else {
    predictions.push('Negatieve MACD divergentie');
  }

  if (volatility === 'high') {
    predictions.push('Hoge volatiliteit, wees voorzichtig');
  }

  return predictions.join('\n');
}

function analyzeSentiment(headlines: string[]): string {
  const positiveWords = ['stijging', 'groei', 'bullish', 'positief', 'winst'];
  const negativeWords = ['daling', 'verlies', 'bearish', 'negatief', 'crash'];

  let sentiment = 0;
  headlines.forEach(headline => {
    const lowerHeadline = headline.toLowerCase();
    positiveWords.forEach(word => {
      if (lowerHeadline.includes(word)) sentiment++;
    });
    negativeWords.forEach(word => {
      if (lowerHeadline.includes(word)) sentiment--;
    });
  });

  return sentiment > 0 ? 'Positief' : sentiment < 0 ? 'Negatief' : 'Neutraal';
}

function calculateSupportResistance(prices: number[]): { support: number; resistance: number } {
  const sortedPrices = [...prices].sort((a, b) => a - b);
  return {
    support: sortedPrices[Math.floor(prices.length * 0.25)],
    resistance: sortedPrices[Math.floor(prices.length * 0.75)]
  };
}

function generateTradingSignal(
  trend: string,
  rsi: number,
  macd: { histogram: number },
  bb: { upper: number; lower: number; middle: number },
  volatility: string,
  marketPhase: string,
  sentiment: string
): { signal: 'buy' | 'sell' | 'hold'; strength: number } {
  let points = 0;
  let maxPoints = 7;

  // Trend analysis
  if (trend === 'up') points++;
  if (trend === 'down') points--;

  // RSI
  if (rsi < 30) points += 2;
  if (rsi > 70) points -= 2;

  // MACD
  if (macd.histogram > 0) points++;
  if (macd.histogram < 0) points--;

  // Market phase
  if (marketPhase === 'accumulation') points++;
  if (marketPhase === 'distribution') points--;

  // Sentiment
  if (sentiment === 'Positief') points++;
  if (sentiment === 'Negatief') points--;

  // Volatility adjustment
  if (volatility === 'high') maxPoints--;

  const normalizedScore = points / maxPoints;
  const strength = Math.abs(normalizedScore);

  if (normalizedScore > 0.3) {
    return { signal: 'buy', strength };
  } else if (normalizedScore < -0.3) {
    return { signal: 'sell', strength };
  }
  return { signal: 'hold', strength };
}