// Simplified and bulletproof technical analysis functions

export function calculateRSI(prices: number[], period: number = 14): number {
  try {
    // Strict input validation
    if (!Array.isArray(prices) || prices.length < period) {
      return 50; // Return neutral RSI instead of NaN
    }
    
    // Filter only valid positive numbers
    const validPrices = prices.filter(p => 
      typeof p === 'number' && 
      !isNaN(p) && 
      isFinite(p) && 
      p > 0
    );
    
    if (validPrices.length < period) {
      return 50; // Return neutral RSI
    }

    // Extra validatie: controleer of prijzen realistisch zijn
    const priceRange = Math.max(...validPrices) / Math.min(...validPrices);
    if (priceRange > 3) {
      console.warn('RSI: Prijsdata lijkt onbetrouwbaar, gebruik voorzichtigheid');
      return 50;
    }
    
    const changes = [];
    for (let i = 1; i < validPrices.length; i++) {
      const change = validPrices[i] - validPrices[i - 1];
      if (isFinite(change)) {
        changes.push(change);
      }
    }
    
    const actualPeriod = Math.min(period, changes.length);
    if (changes.length < actualPeriod) {
      return 50;
    }
    
    const gains = changes.map(change => Math.max(0, change));
    const losses = changes.map(change => Math.max(0, -change));

    const recentGains = gains.slice(-actualPeriod);
    const recentLosses = losses.slice(-actualPeriod);
    
    const avgGain = recentGains.reduce((a, b) => a + b, 0) / actualPeriod;
    const avgLoss = recentLosses.reduce((a, b) => a + b, 0) / actualPeriod;
    
    if (!isFinite(avgGain) || !isFinite(avgLoss)) {
      return 50;
    }

    if (avgLoss === 0) {
      return avgGain > 0 ? 100 : 50;
    }
    
    const rs = avgGain / avgLoss;
    if (!isFinite(rs) || rs < 0) {
      return 50;
    }
    
    const rsi = 100 - (100 / (1 + rs));
    
    // Ensure RSI is between 0 and 100
    if (isFinite(rsi) && rsi >= 0 && rsi <= 100) {
      return Math.round(rsi * 10) / 10; // Round to 1 decimal
    }
    
    return 50; // Safe fallback
  } catch (error) {
    console.error('RSI calculation error:', error);
    return 50; // Safe fallback
  }
}

export function calculateMACD(prices: number[]): { 
  macd: number; 
  signal: number; 
  histogram: number; 
} {
  try {
    if (!Array.isArray(prices) || prices.length < 26) {
      return { macd: 0, signal: 0, histogram: 0 };
    }
    
    const validPrices = prices.filter(p => 
      typeof p === 'number' && !isNaN(p) && isFinite(p) && p > 0
    );
    
    if (validPrices.length < 26) {
      return { macd: 0, signal: 0, histogram: 0 };
    }

    const ema12 = calculateSimpleEMA(validPrices, 12);
    const ema26 = calculateSimpleEMA(validPrices, 26);
    
    if (!isFinite(ema12) || !isFinite(ema26)) {
      return { macd: 0, signal: 0, histogram: 0 };
    }
    
    const macd = ema12 - ema26;
    const signal = macd * 0.9; // Simplified signal calculation
    const histogram = macd - signal;
    
    return {
      macd: isFinite(macd) ? macd : 0,
      signal: isFinite(signal) ? signal : 0,
      histogram: isFinite(histogram) ? histogram : 0
    };
  } catch (error) {
    console.error('MACD calculation error:', error);
    return { macd: 0, signal: 0, histogram: 0 };
  }
}

export function calculateBollingerBands(prices: number[], period: number = 20, stdDev: number = 2): {
  upper: number;
  middle: number;
  lower: number;
} {
  try {
    if (!Array.isArray(prices) || prices.length < period) {
      const defaultPrice = prices && prices.length > 0 ? prices[prices.length - 1] : 1000;
      return {
        upper: defaultPrice * 1.02,
        middle: defaultPrice,
        lower: defaultPrice * 0.98
      };
    }
    
    const validPrices = prices.filter(p => 
      typeof p === 'number' && !isNaN(p) && isFinite(p) && p > 0
    ).slice(-period);
    
    if (validPrices.length < period) {
      const defaultPrice = validPrices.length > 0 ? validPrices[validPrices.length - 1] : 1000;
      return {
        upper: defaultPrice * 1.02,
        middle: defaultPrice,
        lower: defaultPrice * 0.98
      };
    }
    
    const sma = validPrices.reduce((a, b) => a + b, 0) / validPrices.length;
    const squared = validPrices.map(p => Math.pow(p - sma, 2));
    const variance = squared.reduce((a, b) => a + b, 0) / validPrices.length;
    const std = Math.sqrt(variance);

    if (!isFinite(sma) || !isFinite(std)) {
      const defaultPrice = validPrices[validPrices.length - 1];
      return {
        upper: defaultPrice * 1.02,
        middle: defaultPrice,
        lower: defaultPrice * 0.98
      };
    }

    return {
      upper: sma + (stdDev * std),
      middle: sma,
      lower: sma - (stdDev * std)
    };
  } catch (error) {
    console.error('Bollinger Bands calculation error:', error);
    const defaultPrice = Array.isArray(prices) && prices.length > 0 ? prices[prices.length - 1] : 1000;
    return {
      upper: defaultPrice * 1.02,
      middle: defaultPrice,
      lower: defaultPrice * 0.98
    };
  }
}

function calculateSimpleEMA(prices: number[], period: number): number {
  try {
    if (!Array.isArray(prices) || prices.length === 0 || period <= 0) {
      return 0;
    }
    
    const validPrices = prices.filter(p => 
      typeof p === 'number' && !isNaN(p) && isFinite(p) && p > 0
    );
    
    if (validPrices.length === 0) {
      return 0;
    }
    
    // Simple average for EMA approximation
    const recentPrices = validPrices.slice(-Math.min(period, validPrices.length));
    const sum = recentPrices.reduce((a, b) => a + b, 0);
    const avg = sum / recentPrices.length;
    
    return isFinite(avg) ? avg : 0;
  } catch (error) {
    console.error('EMA calculation error:', error);
    return 0;
  }
}

export function getRSIWarningLevel(rsi: number): {
  level: 'extreme' | 'high' | 'moderate' | 'normal' | 'low';
  message: string;
  color: string;
} {
  try {
    if (!isFinite(rsi) || isNaN(rsi)) {
      return {
        level: 'normal',
        message: '⚠️ RSI kan niet berekend worden',
        color: 'text-gray-600 dark:text-gray-400'
      };
    }

    if (rsi >= 80) {
      return {
        level: 'extreme',
        message: '⚠️ EXTREME OVERBOUGHT - Hoog risico op prijsdaling!', 
        color: 'text-red-600 dark:text-red-400'
      };
    } else if (rsi >= 70) {
      return {
        level: 'high',
        message: '⚠️ OVERBOUGHT - Overweeg winstneming',
        color: 'text-orange-500 dark:text-orange-400'
      };
    } else if (rsi <= 20) {
      return {
        level: 'extreme',
        message: '🔥 EXTREME OVERSOLD - Mogelijk koopmoment!',
        color: 'text-green-600 dark:text-green-400'
      };
    } else if (rsi <= 30) {
      return {
        level: 'low',
        message: '💡 OVERSOLD - Overweeg instapmoment',
        color: 'text-emerald-500 dark:text-emerald-400'
      };
    } else if (rsi > 60) {
      return {
        level: 'moderate',
        message: '📈 Bullish momentum',
        color: 'text-blue-500 dark:text-blue-400'
      };
    } else if (rsi < 40) {
      return {
        level: 'moderate',
        message: '📉 Bearish momentum',
        color: 'text-purple-500 dark:text-purple-400'
      };
    }
    
    return {
      level: 'normal',
      message: '✅ Neutrale zone',
      color: 'text-gray-600 dark:text-gray-400'
    };
  } catch (error) {
    console.error('RSI warning level error:', error);
    return {
      level: 'normal',
      message: '⚠️ Fout bij RSI analyse',
      color: 'text-gray-600 dark:text-gray-400'
    };
  }
}

export function getTrendStrength(prices: number[]): {
  strength: 'strong' | 'moderate' | 'weak';
  direction: 'up' | 'down' | 'sideways';
  message: string;
} {
  try {
    const validPrices = prices.filter(p => 
      typeof p === 'number' && !isNaN(p) && isFinite(p) && p > 0
    );
    
    if (validPrices.length < 2) {
      return { 
        strength: 'weak', 
        direction: 'sideways', 
        message: 'Onvoldoende data voor trendanalyse' 
      };
    }

    const lastPrice = validPrices[validPrices.length - 1];
    const firstPrice = validPrices[0];
    const totalChange = ((lastPrice - firstPrice) / firstPrice) * 100;

    if (!isFinite(totalChange)) {
      return { 
        strength: 'weak', 
        direction: 'sideways', 
        message: 'Kan trend niet berekenen' 
      };
    }

    if (Math.abs(totalChange) > 5) {
      return {
        strength: 'strong',
        direction: totalChange > 0 ? 'up' : 'down',
        message: totalChange > 0 ? '🚀 Sterke uptrend' : '⚡ Sterke downtrend'
      };
    } else if (Math.abs(totalChange) > 1) {
      return {
        strength: 'moderate',
        direction: totalChange > 0 ? 'up' : 'down',
        message: totalChange > 0 ? '📈 Gematigde uptrend' : '📉 Gematigde downtrend'
      };
    }
    
    return {
      strength: 'weak',
      direction: 'sideways',
      message: '↔️ Zijwaartse beweging'
    };
  } catch (error) {
    console.error('Trend strength calculation error:', error);
    return { 
      strength: 'weak', 
      direction: 'sideways', 
      message: 'Fout bij trendanalyse' 
    };
  }
}