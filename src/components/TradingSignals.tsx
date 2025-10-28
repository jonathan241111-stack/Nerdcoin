import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown, Target, AlertTriangle, DollarSign, Activity, RefreshCw, Zap } from 'lucide-react';
import { calculateRSI, calculateBollingerBands } from '../lib/technical-analysis';
import type { PriceData } from '../types';

interface TradingSignalsProps {
  priceData: PriceData[];
  currentPrice: number;
  symbol: string;
}

interface TradingSignal {
  action: 'KOOP' | 'VERKOOP' | 'WACHT';
  price: number;
  reason: string;
  confidence: number;
  urgency: 'HOOG' | 'GEMIDDELD' | 'LAAG';
  timeframe: string;
}

interface TradingPlan {
  currentAction: TradingSignal;
  buySignals: TradingSignal[];
  sellSignals: TradingSignal[];
  stopLoss: number;
  takeProfit: number[];
  riskLevel: 'LAAG' | 'GEMIDDELD' | 'HOOG';
  marketCondition: string;
}

export function TradingSignals({ priceData, currentPrice, symbol }: TradingSignalsProps) {
  const [tradingPlan, setTradingPlan] = useState<TradingPlan | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [autoUpdate, setAutoUpdate] = useState(true);

  useEffect(() => {
    // Alleen genereren als we echte, betrouwbare data hebben
    if (priceData.length >= 5 && currentPrice > 0 && hasValidRealData()) {
      generateTradingSignals();
    }
  }, [priceData, currentPrice]);

  useEffect(() => {
    if (!autoUpdate) return;

    const interval = setInterval(() => {
      if (priceData.length >= 5 && currentPrice > 0 && hasValidRealData()) {
        generateTradingSignals();
      }
    }, 10000); // Update elke 10 seconden voor stabiliteit

    return () => clearInterval(interval);
  }, [priceData, currentPrice, autoUpdate]);

  // Controleer of we echte, betrouwbare data hebben
  const hasValidRealData = (): boolean => {
    if (priceData.length < 5) return false;
    
    // Controleer of de laatste 5 datapunten echte data hebben
    const recentData = priceData.slice(-5);
    return recentData.every(d => 
      (d.source === 'live-api' || d.source === 'recent-cache') &&
      (d.price !== null || d.geckoPrice !== null) &&
      d.source !== 'no-data' &&
      d.source !== 'error'
    );
  };

  const generateTradingSignals = async () => {
    // Extra validatie voor betrouwbare data
    if (!hasValidRealData()) {
      console.log('⚠️ Onvoldoende betrouwbare data voor trading signalen');
      return;
    }
    
    setIsAnalyzing(true);
    
    try {
      const prices = priceData
        .map(d => d.price || d.geckoPrice || d.averagePrice)
        .filter((p): p is number => p !== null && !isNaN(p) && p > 0);

      if (prices.length < 5) {
        setIsAnalyzing(false);
        console.log('⚠️ Onvoldoende prijsdata voor betrouwbare signalen');
        return;
      }

      // Extra validatie: controleer of prijzen realistisch zijn
      const priceVariation = Math.max(...prices) / Math.min(...prices);
      if (priceVariation > 2) {
        console.log('⚠️ Prijsdata lijkt onbetrouwbaar (te veel variatie)');
        setIsAnalyzing(false);
        return;
      }

      const rsi = calculateRSI(prices);
      const bb = calculateBollingerBands(prices);
      
      // Bereken support en resistance levels
      const recentPrices = prices.slice(-20);
      const sortedPrices = [...recentPrices].sort((a, b) => a - b);
      
      const support1 = sortedPrices[Math.floor(sortedPrices.length * 0.2)];
      const support2 = sortedPrices[Math.floor(sortedPrices.length * 0.1)];
      const resistance1 = sortedPrices[Math.floor(sortedPrices.length * 0.8)];
      const resistance2 = sortedPrices[Math.floor(sortedPrices.length * 0.9)];

      // Bereken trend
      const priceChange = ((currentPrice - prices[0]) / prices[0]) * 100;
      const isUptrend = priceChange > 2;
      const isDowntrend = priceChange < -2;

      // Genereer concrete koop signalen
      const buySignals: TradingSignal[] = [];
      
      // RSI oversold koop signaal
      if (rsi < 35) {
        buySignals.push({
          action: 'KOOP',
          price: currentPrice * 0.995, // Koop 0.5% onder huidige prijs
          reason: `RSI is oversold (${rsi.toFixed(1)}) - sterke koopkans`,
          confidence: 85,
          urgency: 'HOOG',
          timeframe: 'Nu tot 1 uur'
        });
      }

      // Support level koop signaal
      buySignals.push({
        action: 'KOOP',
        price: support1,
        reason: `Sterke support niveau - historisch goede koopkans`,
        confidence: 75,
        urgency: 'GEMIDDELD',
        timeframe: 'Als prijs daalt naar dit niveau'
      });

      // Bollinger Band koop signaal
      if (currentPrice > bb.lower * 1.01) {
        buySignals.push({
          action: 'KOOP',
          price: bb.lower,
          reason: `Bollinger Band onderkant - technische koopkans`,
          confidence: 70,
          urgency: 'GEMIDDELD',
          timeframe: 'Als prijs test dit niveau'
        });
      }

      // Breakout koop signaal
      if (!isUptrend) {
        buySignals.push({
          action: 'KOOP',
          price: resistance1 * 1.005, // Koop 0.5% boven resistance voor breakout
          reason: `Breakout boven weerstand - momentum koop`,
          confidence: 80,
          urgency: 'HOOG',
          timeframe: 'Bij doorbraak van weerstand'
        });
      }

      // Genereer concrete verkoop signalen
      const sellSignals: TradingSignal[] = [];

      // RSI overbought verkoop signaal
      if (rsi > 65) {
        sellSignals.push({
          action: 'VERKOOP',
          price: currentPrice * 1.005, // Verkoop 0.5% boven huidige prijs
          reason: `RSI is overbought (${rsi.toFixed(1)}) - winstneming tijd`,
          confidence: 85,
          urgency: 'HOOG',
          timeframe: 'Nu tot 1 uur'
        });
      }

      // Resistance level verkoop signaal
      sellSignals.push({
        action: 'VERKOOP',
        price: resistance1,
        reason: `Sterke weerstand niveau - neem winst`,
        confidence: 75,
        urgency: 'GEMIDDELD',
        timeframe: 'Als prijs stijgt naar dit niveau'
      });

      // Bollinger Band verkoop signaal
      if (currentPrice < bb.upper * 0.99) {
        sellSignals.push({
          action: 'VERKOOP',
          price: bb.upper,
          reason: `Bollinger Band bovenkant - technische verkoop`,
          confidence: 70,
          urgency: 'GEMIDDELD',
          timeframe: 'Als prijs test dit niveau'
        });
      }

      // Stop loss verkoop signaal
      sellSignals.push({
        action: 'VERKOOP',
        price: currentPrice * 0.92, // 8% stop loss
        reason: `Stop loss niveau - beperk verliezen`,
        confidence: 95,
        urgency: 'HOOG',
        timeframe: 'DIRECT bij dit niveau'
      });

      // Bepaal huidige actie
      let currentAction: TradingSignal;
      
      if (rsi < 30) {
        currentAction = {
          action: 'KOOP',
          price: currentPrice,
          reason: `EXTREME OVERSOLD - koop nu!`,
          confidence: 90,
          urgency: 'HOOG',
          timeframe: 'NU'
        };
      } else if (rsi > 70) {
        currentAction = {
          action: 'VERKOOP',
          price: currentPrice,
          reason: `EXTREME OVERBOUGHT - verkoop nu!`,
          confidence: 90,
          urgency: 'HOOG',
          timeframe: 'NU'
        };
      } else if (currentPrice <= support1 * 1.02) {
        currentAction = {
          action: 'KOOP',
          price: currentPrice,
          reason: `Prijs nabij support - goede koopkans`,
          confidence: 75,
          urgency: 'GEMIDDELD',
          timeframe: 'Binnen 24 uur'
        };
      } else if (currentPrice >= resistance1 * 0.98) {
        currentAction = {
          action: 'VERKOOP',
          price: currentPrice,
          reason: `Prijs nabij weerstand - neem winst`,
          confidence: 75,
          urgency: 'GEMIDDELD',
          timeframe: 'Binnen 24 uur'
        };
      } else {
        currentAction = {
          action: 'WACHT',
          price: currentPrice,
          reason: `Prijs in neutrale zone - wacht op betere kans`,
          confidence: 60,
          urgency: 'LAAG',
          timeframe: 'Tot duidelijker signaal'
        };
      }

      // Bepaal risico niveau
      let riskLevel: 'LAAG' | 'GEMIDDELD' | 'HOOG' = 'GEMIDDELD';
      if (rsi > 80 || rsi < 20) riskLevel = 'HOOG';
      else if (rsi > 60 || rsi < 40) riskLevel = 'GEMIDDELD';
      else riskLevel = 'LAAG';

      // Bepaal marktconditie
      let marketCondition = 'Neutrale markt';
      if (isUptrend && rsi < 70) marketCondition = 'Bullish markt - koopkansen';
      else if (isDowntrend && rsi > 30) marketCondition = 'Bearish markt - voorzichtigheid';
      else if (rsi > 70) marketCondition = 'Overbought markt - winstneming';
      else if (rsi < 30) marketCondition = 'Oversold markt - koopkansen';

      const plan: TradingPlan = {
        currentAction,
        buySignals: buySignals.sort((a, b) => b.confidence - a.confidence),
        sellSignals: sellSignals.sort((a, b) => b.confidence - a.confidence),
        stopLoss: currentPrice * 0.92,
        takeProfit: [
          currentPrice * 1.05, // 5%
          currentPrice * 1.08, // 8%
          currentPrice * 1.12  // 12%
        ],
        riskLevel,
        marketCondition
      };

      setTradingPlan(plan);
      setLastUpdate(new Date().toLocaleTimeString());

    } catch (error) {
      console.error('Error generating trading signals:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatPrice = (price: number): string => {
    if (price >= 1000) {
      return `€${price.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (price >= 1) {
      return `€${price.toFixed(4)}`;
    } else if (price >= 0.01) {
      return `€${price.toFixed(6)}`;
    } else {
      return `€${price.toFixed(8)}`;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'KOOP': return 'bg-green-600 text-white';
      case 'VERKOOP': return 'bg-red-600 text-white';
      case 'WACHT': return 'bg-yellow-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'HOOG': return 'text-red-600 font-bold';
      case 'GEMIDDELD': return 'text-yellow-600 font-medium';
      case 'LAAG': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  if (!tradingPlan) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Trading Signalen voor {symbol}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="text-center py-8">
            {isAnalyzing ? (
              <div className="space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500">Genereren van trading signalen...</p>
              </div>
            ) : !hasValidRealData() ? (
              <div className="space-y-2">
                <AlertTriangle className="h-8 w-8 text-orange-400 mx-auto" />
                <p className="text-orange-600 font-medium">Wachten op betrouwbare marktdata ({priceData.length}/10)</p>
                <p className="text-sm text-gray-500">
                  Minimaal 10 datapunten van echte APIs nodig voor betrouwbare signalen ({priceData.length}/10)
                </p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                  <div 
                    className="bg-orange-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${Math.min(100, (priceData.length / 10) * 100)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400">
                  Nog {Math.max(0, 10 - priceData.length)} datapunten nodig • Alleen echte prijzen, geen schattingen
                </p>
                <p className="text-xs text-blue-600">
                  {priceData.length < 5 ? `⏳ ${5 - priceData.length} meer voor basis signalen` :
                   priceData.length < 10 ? `⏳ ${10 - priceData.length} meer voor volledige analyse` :
                   '✅ Klaar voor trading signalen!'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <Activity className="h-8 w-8 text-gray-400 mx-auto" />
                <p className="text-gray-500">
                  Wachten op voldoende betrouwbare data... ({priceData.length}/10 datapunten)
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-2 border-blue-500">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            🎯 Trading Signalen voor {symbol}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setAutoUpdate(!autoUpdate)}
              variant="outline"
              size="sm"
              className={autoUpdate ? 'bg-green-50 border-green-500' : ''}
            >
              <Zap className={`h-4 w-4 ${autoUpdate ? 'text-green-600' : 'text-gray-400'}`} />
              Auto
            </Button>
            <Button
              onClick={generateTradingSignals}
              variant="outline"
              size="sm"
              disabled={isAnalyzing}
            >
              <RefreshCw className={`h-4 w-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
        <p className="text-sm text-gray-600">
          Laatste update: {lastUpdate} • {tradingPlan.marketCondition}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Huidige Actie */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Target className="h-5 w-5" />
              🚨 HUIDIGE ACTIE
            </h3>
            <Badge className={getActionColor(tradingPlan.currentAction.action)}>
              {tradingPlan.currentAction.action}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="text-2xl font-bold">
              {tradingPlan.currentAction.action} bij {formatPrice(tradingPlan.currentAction.price)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {tradingPlan.currentAction.reason}
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span>Vertrouwen: <strong>{tradingPlan.currentAction.confidence}%</strong></span>
              <span className={getUrgencyColor(tradingPlan.currentAction.urgency)}>
                Urgentie: {tradingPlan.currentAction.urgency}
              </span>
              <span>Tijdsframe: <strong>{tradingPlan.currentAction.timeframe}</strong></span>
            </div>
          </div>
        </div>

        {/* Koop Signalen */}
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-green-600">
            <TrendingUp className="h-5 w-5" />
            💰 KOOP ALS PRIJS IS:
          </h3>
          <div className="space-y-3">
            {tradingPlan.buySignals.map((signal, index) => (
              <div 
                key={index}
                className={`p-3 rounded-lg border-2 ${
                  currentPrice <= signal.price * 1.01 
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-lg font-bold text-green-700 dark:text-green-400">
                    KOOP bij {formatPrice(signal.price)}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {signal.confidence}%
                    </Badge>
                    <span className={`text-xs ${getUrgencyColor(signal.urgency)}`}>
                      {signal.urgency}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{signal.reason}</p>
                <p className="text-xs text-gray-500 mt-1">Tijdsframe: {signal.timeframe}</p>
                {currentPrice <= signal.price * 1.01 && (
                  <div className="mt-2 p-2 bg-green-100 dark:bg-green-900/30 rounded text-xs text-green-700 dark:text-green-400 font-bold">
                    🚨 ACTIEF SIGNAAL - Prijs is nabij dit niveau!
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Verkoop Signalen */}
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-red-600">
            <TrendingDown className="h-5 w-5" />
            💸 VERKOOP ALS PRIJS IS:
          </h3>
          <div className="space-y-3">
            {tradingPlan.sellSignals.map((signal, index) => (
              <div 
                key={index}
                className={`p-3 rounded-lg border-2 ${
                  currentPrice >= signal.price * 0.99 
                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20' 
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-lg font-bold text-red-700 dark:text-red-400">
                    VERKOOP bij {formatPrice(signal.price)}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {signal.confidence}%
                    </Badge>
                    <span className={`text-xs ${getUrgencyColor(signal.urgency)}`}>
                      {signal.urgency}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{signal.reason}</p>
                <p className="text-xs text-gray-500 mt-1">Tijdsframe: {signal.timeframe}</p>
                {currentPrice >= signal.price * 0.99 && (
                  <div className="mt-2 p-2 bg-red-100 dark:bg-red-900/30 rounded text-xs text-red-700 dark:text-red-400 font-bold">
                    🚨 ACTIEF SIGNAAL - Prijs is nabij dit niveau!
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Risk Management */}
        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-orange-600">
            <AlertTriangle className="h-5 w-5" />
            🛡️ RISICOMANAGEMENT
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-red-700 dark:text-red-400 mb-2">Stop Loss:</h4>
              <div className="text-xl font-bold text-red-700 dark:text-red-400">
                VERKOOP bij {formatPrice(tradingPlan.stopLoss)}
              </div>
              <p className="text-sm text-red-600 dark:text-red-400">
                Maximaal verlies: {(((tradingPlan.stopLoss - currentPrice) / currentPrice) * 100).toFixed(1)}%
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-green-700 dark:text-green-400 mb-2">Take Profit:</h4>
              <div className="space-y-1">
                {tradingPlan.takeProfit.map((tp, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>TP{index + 1}:</span>
                    <span className="font-bold text-green-700 dark:text-green-400">
                      {formatPrice(tp)} (+{(((tp - currentPrice) / currentPrice) * 100).toFixed(1)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm">Risico Niveau:</span>
            <Badge className={
              tradingPlan.riskLevel === 'LAAG' ? 'bg-green-500' :
              tradingPlan.riskLevel === 'GEMIDDELD' ? 'bg-yellow-500' :
              'bg-red-500'
            }>
              {tradingPlan.riskLevel}
            </Badge>
          </div>
        </div>

        {/* Quick Action Summary */}
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <h3 className="font-semibold mb-2">📋 SAMENVATTING ACTIES:</h3>
          <div className="space-y-1 text-sm font-mono">
            <div className="text-green-600 dark:text-green-400">
              🟢 KOOP: {tradingPlan.buySignals.length} signalen tussen {formatPrice(Math.min(...tradingPlan.buySignals.map(s => s.price)))} - {formatPrice(Math.max(...tradingPlan.buySignals.map(s => s.price)))}
            </div>
            <div className="text-red-600 dark:text-red-400">
              🔴 VERKOOP: {tradingPlan.sellSignals.length} signalen tussen {formatPrice(Math.min(...tradingPlan.sellSignals.map(s => s.price)))} - {formatPrice(Math.max(...tradingPlan.sellSignals.map(s => s.price)))}
            </div>
            <div className="text-blue-600 dark:text-blue-400">
              🎯 HUIDIGE PRIJS: {formatPrice(currentPrice)}
            </div>
            <div className="text-orange-600 dark:text-orange-400">
              🛡️ STOP LOSS: {formatPrice(tradingPlan.stopLoss)} (-8%)
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <p className="text-xs text-yellow-700 dark:text-yellow-400">
            ⚠️ Deze signalen zijn gebaseerd op technische analyse en zijn geen financieel advies. 
            Gebruik altijd je eigen onderzoek en riskeer nooit meer dan je kunt missen.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}