import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Target, TrendingUp, TrendingDown, AlertTriangle, Calculator, DollarSign } from 'lucide-react';
import { calculateRSI, calculateBollingerBands } from '../lib/technical-analysis';
import type { PriceData } from '../types';

interface EntryExitAnalysisProps {
  priceData: PriceData[];
  currentPrice: number;
  symbol: string;
}

interface EntryExitLevels {
  strongBuy: number;
  buy: number;
  hold: number;
  sell: number;
  strongSell: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
}

interface Signal {
  action: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
  confidence: number;
  reasoning: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export function EntryExitAnalysis({ priceData, currentPrice, symbol }: EntryExitAnalysisProps) {
  const [levels, setLevels] = useState<EntryExitLevels | null>(null);
  const [currentSignal, setCurrentSignal] = useState<Signal | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (priceData.length >= 3 && currentPrice > 0) {
      calculateEntryExitLevels();
    }
  }, [priceData, currentPrice]);

  const calculateEntryExitLevels = () => {
    setIsAnalyzing(true);
    
    try {
      const prices = priceData
        .map(d => d.price || d.geckoPrice || d.averagePrice)
        .filter((p): p is number => p !== null && !isNaN(p) && p > 0);

      if (prices.length < 3) {
        setIsAnalyzing(false);
        return;
      }

      const rsi = calculateRSI(prices);
      const bb = calculateBollingerBands(prices);
      
      // Calculate support and resistance levels
      const recentPrices = prices.slice(-20);
      const sortedPrices = [...recentPrices].sort((a, b) => a - b);
      
      const support1 = sortedPrices[Math.floor(sortedPrices.length * 0.25)];
      const support2 = sortedPrices[Math.floor(sortedPrices.length * 0.1)];
      const resistance1 = sortedPrices[Math.floor(sortedPrices.length * 0.75)];
      const resistance2 = sortedPrices[Math.floor(sortedPrices.length * 0.9)];

      // Calculate entry/exit levels based on technical analysis
      const newLevels: EntryExitLevels = {
        strongBuy: Math.min(support2, bb.lower * 0.98),
        buy: Math.min(support1, bb.lower * 1.01),
        hold: currentPrice,
        sell: Math.max(resistance1, bb.upper * 0.99),
        strongSell: Math.max(resistance2, bb.upper * 1.02),
        stopLoss: currentPrice * 0.92, // 8% stop loss
        takeProfit1: currentPrice * 1.05, // 5% profit
        takeProfit2: currentPrice * 1.08, // 8% profit
        takeProfit3: currentPrice * 1.12  // 12% profit
      };

      setLevels(newLevels);

      // Generate current signal
      const signal = generateTradingSignal(currentPrice, rsi, bb, newLevels);
      setCurrentSignal(signal);

    } catch (error) {
      console.error('Error calculating entry/exit levels:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateTradingSignal = (
    price: number, 
    rsi: number, 
    bb: { upper: number; lower: number; middle: number },
    levels: EntryExitLevels
  ): Signal => {
    const reasoning: string[] = [];
    let action: Signal['action'] = 'HOLD';
    let confidence = 50;
    let riskLevel: Signal['riskLevel'] = 'MEDIUM';

    // RSI Analysis
    if (rsi <= 30) {
      reasoning.push(`RSI (${rsi.toFixed(1)}) toont oversold conditie`);
      confidence += 20;
      action = price <= levels.strongBuy ? 'STRONG_BUY' : 'BUY';
      riskLevel = 'LOW';
    } else if (rsi >= 70) {
      reasoning.push(`RSI (${rsi.toFixed(1)}) toont overbought conditie`);
      confidence += 15;
      action = price >= levels.strongSell ? 'STRONG_SELL' : 'SELL';
      riskLevel = 'HIGH';
    } else {
      reasoning.push(`RSI (${rsi.toFixed(1)}) in neutrale zone`);
    }

    // Bollinger Bands Analysis
    if (price <= bb.lower) {
      reasoning.push('Prijs onder Bollinger Band - mogelijk koopkans');
      if (action === 'HOLD') action = 'BUY';
      confidence += 15;
    } else if (price >= bb.upper) {
      reasoning.push('Prijs boven Bollinger Band - mogelijk verkoopkans');
      if (action === 'HOLD') action = 'SELL';
      confidence += 15;
    } else {
      reasoning.push('Prijs binnen Bollinger Bands - normale range');
    }

    // Price Level Analysis
    if (price <= levels.strongBuy) {
      reasoning.push('Prijs op sterke koopniveau');
      action = 'STRONG_BUY';
      confidence += 25;
      riskLevel = 'LOW';
    } else if (price <= levels.buy) {
      reasoning.push('Prijs op koopniveau');
      if (action === 'HOLD') action = 'BUY';
      confidence += 15;
    } else if (price >= levels.strongSell) {
      reasoning.push('Prijs op sterke verkoopniveau');
      action = 'STRONG_SELL';
      confidence += 25;
      riskLevel = 'HIGH';
    } else if (price >= levels.sell) {
      reasoning.push('Prijs op verkoopniveau');
      if (action === 'HOLD') action = 'SELL';
      confidence += 15;
    }

    // Volume consideration (simplified)
    const recentVolatility = Math.abs(rsi - 50) / 50;
    if (recentVolatility > 0.4) {
      reasoning.push('Hoge volatiliteit gedetecteerd');
      riskLevel = 'HIGH';
    }

    // Ensure minimum reasoning
    if (reasoning.length < 3) {
      reasoning.push('Marktomstandigheden zijn stabiel');
      reasoning.push('Wacht op duidelijkere signalen');
    }

    return {
      action,
      confidence: Math.min(95, Math.max(30, confidence)),
      reasoning,
      riskLevel
    };
  };

  const formatPrice = (price: number): string => {
    if (price >= 1000) {
      return `€${price.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (price >= 1) {
      return `€${price.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
    } else {
      return `€${price.toLocaleString('nl-NL', { minimumFractionDigits: 6, maximumFractionDigits: 8 })}`;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'STRONG_BUY': return 'bg-green-600 text-white';
      case 'BUY': return 'bg-green-500 text-white';
      case 'HOLD': return 'bg-yellow-500 text-white';
      case 'SELL': return 'bg-red-500 text-white';
      case 'STRONG_SELL': return 'bg-red-600 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'LOW': return 'text-green-600';
      case 'MEDIUM': return 'text-yellow-600';
      case 'HIGH': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (!levels || !currentSignal) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            In- en Uitstapmomenten
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="text-center py-8">
            {isAnalyzing ? (
              <div className="space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500">Analyseren van in- en uitstapmomenten...</p>
              </div>
            ) : (
              <p className="text-gray-500">
                Wachten op voldoende marktdata... ({priceData.length}/5 datapunten)
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-blue-600" />
          In- en Uitstapmomenten voor {symbol}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Signal */}
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Huidige Aanbeveling
            </h4>
            <div className="flex items-center gap-2">
              <Badge className={getActionColor(currentSignal.action)}>
                {currentSignal.action.replace('_', ' ')}
              </Badge>
              <span className="text-sm font-medium">
                {currentSignal.confidence}% vertrouwen
              </span>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Risico niveau:</span>
              <span className={`font-medium ${getRiskColor(currentSignal.riskLevel)}`}>
                {currentSignal.riskLevel}
              </span>
            </div>
            
            <div className="mt-3">
              <h5 className="font-medium mb-2">Redenen:</h5>
              <ul className="space-y-1">
                {currentSignal.reasoning.map((reason, index) => (
                  <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Entry Levels */}
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-green-600">
            <TrendingUp className="h-4 w-4" />
            Instapniveaus (Koop Zones)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className={`p-3 rounded-lg border-2 ${
              currentPrice <= levels.strongBuy ? 'border-green-600 bg-green-50 dark:bg-green-900/20' : 'border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-green-700 dark:text-green-400">Sterke Koop</span>
                <span className="font-bold">{formatPrice(levels.strongBuy)}</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Uitstekende instapkans - hoog potentieel
              </p>
            </div>
            
            <div className={`p-3 rounded-lg border-2 ${
              currentPrice <= levels.buy && currentPrice > levels.strongBuy ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-green-600 dark:text-green-400">Koop</span>
                <span className="font-bold">{formatPrice(levels.buy)}</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Goede instapkans - gemiddeld potentieel
              </p>
            </div>
          </div>
        </div>

        {/* Exit Levels */}
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-red-600">
            <TrendingDown className="h-4 w-4" />
            Uitstapniveaus (Verkoop Zones)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className={`p-3 rounded-lg border-2 ${
              currentPrice >= levels.sell && currentPrice < levels.strongSell ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-red-600 dark:text-red-400">Verkoop</span>
                <span className="font-bold">{formatPrice(levels.sell)}</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Overweeg winstneming
              </p>
            </div>
            
            <div className={`p-3 rounded-lg border-2 ${
              currentPrice >= levels.strongSell ? 'border-red-600 bg-red-50 dark:bg-red-900/20' : 'border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-red-700 dark:text-red-400">Sterke Verkoop</span>
                <span className="font-bold">{formatPrice(levels.strongSell)}</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Definitief winstneming - hoog risico
              </p>
            </div>
          </div>
        </div>

        {/* Risk Management */}
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-orange-600">
            <AlertTriangle className="h-4 w-4" />
            Risicomanagement
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <div className="flex items-center justify-between">
                <span className="font-medium text-red-700 dark:text-red-400">Stop Loss</span>
                <span className="font-bold text-red-700 dark:text-red-400">{formatPrice(levels.stopLoss)}</span>
              </div>
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                Maximaal verlies: {(((levels.stopLoss - currentPrice) / currentPrice) * 100).toFixed(1)}%
              </p>
            </div>
            
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between">
                <span className="font-medium text-blue-700 dark:text-blue-400">Huidige Positie</span>
                <span className="font-bold">{formatPrice(currentPrice)}</span>
              </div>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                Afstand tot stop: {(((currentPrice - levels.stopLoss) / currentPrice) * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        {/* Take Profit Levels */}
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-green-600">
            <DollarSign className="h-4 w-4" />
            Take Profit Niveaus
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="text-center">
                <div className="font-medium text-green-700 dark:text-green-400">TP1 (5%)</div>
                <div className="font-bold">{formatPrice(levels.takeProfit1)}</div>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">Conservatief</div>
              </div>
            </div>
            
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="text-center">
                <div className="font-medium text-green-700 dark:text-green-400">TP2 (8%)</div>
                <div className="font-bold">{formatPrice(levels.takeProfit2)}</div>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">Gemiddeld</div>
              </div>
            </div>
            
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="text-center">
                <div className="font-medium text-green-700 dark:text-green-400">TP3 (12%)</div>
                <div className="font-bold">{formatPrice(levels.takeProfit3)}</div>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">Agressief</div>
              </div>
            </div>
          </div>
        </div>

        {/* Risk/Reward Ratio */}
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h4 className="font-semibold mb-2 flex items-center gap-2">
            <Calculator className="h-4 w-4 text-blue-600" />
            Risk/Reward Analyse
          </h4>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-medium">TP1 R/R</div>
              <div className="font-bold text-blue-600">
                1:{(((levels.takeProfit1 - currentPrice) / (currentPrice - levels.stopLoss))).toFixed(1)}
              </div>
            </div>
            <div className="text-center">
              <div className="font-medium">TP2 R/R</div>
              <div className="font-bold text-blue-600">
                1:{(((levels.takeProfit2 - currentPrice) / (currentPrice - levels.stopLoss))).toFixed(1)}
              </div>
            </div>
            <div className="text-center">
              <div className="font-medium">TP3 R/R</div>
              <div className="font-bold text-blue-600">
                1:{(((levels.takeProfit3 - currentPrice) / (currentPrice - levels.stopLoss))).toFixed(1)}
              </div>
            </div>
          </div>
        </div>

        {/* Refresh Button */}
        <Button
          onClick={calculateEntryExitLevels}
          disabled={isAnalyzing || priceData.length < 5}
          className="w-full"
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Herberekenen...
            </>
          ) : (
            <>
              <Calculator className="h-4 w-4 mr-2" />
              Herbereken Niveaus
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}