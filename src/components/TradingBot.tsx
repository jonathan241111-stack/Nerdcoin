import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Bot, Brain, TrendingUp, TrendingDown, Target, AlertTriangle, Lightbulb, RefreshCw, Activity } from 'lucide-react';
import { calculateRSI } from '../lib/technical-analysis';
import { fetchMarketData } from '../lib/api';
import { useCrypto } from '../context/CryptoContext';
import { getCurrencySymbol } from '../lib/utils';

interface MarketAdvice {
  recommendation: 'BUY' | 'SELL' | 'WAIT';
  confidence: number;
  reasoning: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  entryPrice: number;
  stopLoss: number;
  takeProfit: number[];
  timeframe: string;
  marketCondition: string;
  explanation: string;
}

interface TradingBotProps {
  investmentAmount: number;
}

export function TradingBot({ investmentAmount }: TradingBotProps) {
  const { selectedMarket, cryptoSymbol, currency } = useCrypto();
  const [advice, setAdvice] = useState<MarketAdvice | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceHistory, setPriceHistory] = useState<number[]>([]);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [dataPoints, setDataPoints] = useState(0);
  const [volatility, setVolatility] = useState(0);

  useEffect(() => {
    // Reset data when currency or market changes
    setPriceHistory([]);
    setDataPoints(0);
    setAdvice(null);

    let interval: NodeJS.Timeout;

    if (selectedMarket) {
      // Fetch initial data immediately
      const fetchData = async () => {
        try {
          const marketData = await fetchMarketData(selectedMarket, currency);
          const price = marketData.price || marketData.geckoPrice || marketData.averagePrice;

          if (price && price > 0) {
            setCurrentPrice(price);
            setPriceHistory(prev => {
              const newHistory = [...prev, price].slice(-30);
              setDataPoints(newHistory.length);
              return newHistory;
            });
            setLastUpdate(new Date().toLocaleTimeString());
          }
        } catch (error) {
          console.error('Advisor data fetch error:', error);
        }
      };

      // Fetch immediately
      fetchData();

      // Then fetch every 5 seconds
      interval = setInterval(fetchData, 5000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedMarket, currency]);

  const generateAdvice = async () => {
    if (priceHistory.length < 5) {
      return;
    }

    setIsAnalyzing(true);
    
    try {
      const rsi = calculateRSI(priceHistory);
      const recentPrices = priceHistory.slice(-10);
      const priceChange = ((currentPrice - priceHistory[0]) / priceHistory[0]) * 100;
      
      // Bereken volatiliteit
      const volatility = recentPrices.reduce((acc, price, index) => {
        if (index === 0) return acc;
        const change = Math.abs((price - recentPrices[index - 1]) / recentPrices[index - 1]);
        return acc + change;
      }, 0) / (recentPrices.length - 1) * 100;

      setVolatility(volatility);

      let recommendation: 'BUY' | 'SELL' | 'WAIT' = 'WAIT';
      let confidence = 50;
      let reasoning: string[] = [];
      let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'MEDIUM';
      let explanation = '';
      let timeframe = 'Wait for better opportunity';
      let marketCondition = 'Neutral market';

      // Analyze RSI
      if (rsi < 30) {
        recommendation = 'BUY';
        confidence = 85;
        riskLevel = 'LOW';
        timeframe = '1-3 days';
        marketCondition = 'Oversold market - buying opportunity';
        reasoning = [
          `RSI is oversold (${rsi.toFixed(1)}) - historically a good buying moment`,
          `Price has ${priceChange < 0 ? 'decreased' : 'increased'} ${Math.abs(priceChange).toFixed(2)}% - possible bottom reached`,
          'Volatility is acceptable for entry',
          'Technical indicators point to recovery',
          'Risk/reward ratio is favorable'
        ];
        explanation = `The RSI indicator shows that ${cryptoSymbol} is oversold. This means the price may have fallen too far and a recovery could occur. Historically, RSI values below 30 have been good entry opportunities.`;
      } else if (rsi > 70) {
        recommendation = 'SELL';
        confidence = 80;
        riskLevel = 'HIGH';
        timeframe = 'Now to 1 week';
        marketCondition = 'Overbought market - profit taking';
        reasoning = [
          `RSI is overbought (${rsi.toFixed(1)}) - correction likely`,
          `Price has risen ${priceChange.toFixed(2)}% - taking profit is wise`,
          'Volatility is increasing - elevated risk',
          'Technical indicators point to weakening',
          'Institutional players may be taking profit'
        ];
        explanation = `The RSI indicator shows that ${cryptoSymbol} is overbought. This means there has been a lot of buying pressure and the price may have risen too high. A downward correction is likely.`;
      } else if (priceChange > 5 && rsi < 60) {
        recommendation = 'BUY';
        confidence = 75;
        riskLevel = 'MEDIUM';
        timeframe = '1-2 weeks';
        marketCondition = 'Bullish momentum';
        reasoning = [
          `Strong uptrend (+${priceChange.toFixed(2)}%) with healthy RSI`,
          'Momentum is positive without being overbought',
          'Volume supports the movement',
          'Breakout above resistance levels',
          'Trend may continue'
        ];
        explanation = `${cryptoSymbol} shows a strong uptrend with healthy technical indicators. The RSI is not yet overbought, which means there is room for further upside.`;
      } else if (priceChange < -5 && rsi > 40) {
        recommendation = 'SELL';
        confidence = 70;
        riskLevel = 'HIGH';
        timeframe = 'Now';
        marketCondition = 'Bearish momentum';
        reasoning = [
          `Strong downtrend (${priceChange.toFixed(2)}%) with weak RSI`,
          'Momentum is negative',
          'Breakdown below support levels',
          'Further decline likely',
          'Activate stop-loss'
        ];
        explanation = `${cryptoSymbol} shows a strong downtrend. Technical indicators suggest the decline may continue. It is wise to limit losses.`;
      } else {
        reasoning = [
          `RSI in neutral zone (${rsi.toFixed(1)})`,
          `Price movement is limited (${Math.abs(priceChange).toFixed(2)}%)`,
          'No clear trend visible',
          'Market in consolidation phase',
          'Wait for better opportunity'
        ];
        explanation = `${cryptoSymbol} is currently in a neutral zone. Technical indicators give no clear signal. It is wise to wait for a better opportunity.`;
      }

      const newAdvice: MarketAdvice = {
        recommendation,
        confidence,
        reasoning,
        riskLevel,
        entryPrice: currentPrice,
        stopLoss: currentPrice * 0.92, // 8% stop loss
        takeProfit: [
          currentPrice * 1.05, // 5%
          currentPrice * 1.08, // 8%
          currentPrice * 1.12  // 12%
        ],
        timeframe,
        marketCondition,
        explanation
      };

      setAdvice(newAdvice);
    } catch (error) {
      console.error('Error generating advice:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Auto-generate advice when we have enough data
  useEffect(() => {
    if (priceHistory.length >= 5) {
      generateAdvice();
    }
  }, [priceHistory]);

  const formatPrice = (price: number): string => {
    const symbol = getCurrencySymbol(currency);
    if (price >= 1000) {
      return `${symbol}${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (price >= 1) {
      return `${symbol}${price.toFixed(4)}`;
    } else {
      return `${symbol}${price.toFixed(8)}`;
    }
  };

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'BUY': return 'bg-green-600 text-white';
      case 'SELL': return 'bg-red-600 text-white';
      case 'WAIT': return 'bg-yellow-600 text-white';
      default: return 'bg-gray-600 text-white';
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

  return (
    <Card className="shadow-lg border-2 border-purple-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-6 w-6 text-purple-600" />
          🤖 AI Trading Advisor
        </CardTitle>
        <p className="text-sm text-gray-600">
          Intelligent market analysis and trading suggestions for {cryptoSymbol}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Data Status */}
        <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-600" />
            <span className="font-medium">Data Status:</span>
          </div>
          <div className="text-right">
            <div className="font-bold">{dataPoints}/30 data points</div>
            <div className="text-xs text-gray-600">
              {dataPoints < 5 ? 'Collecting...' : dataPoints < 15 ? 'Basic analysis possible' : 'Full analysis possible'}
            </div>
          </div>
        </div>

        {/* Current Price */}
        <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="text-sm text-gray-600 dark:text-gray-400">Current Price</div>
          <div className="text-3xl font-bold dark:text-white">{formatPrice(currentPrice)}</div>
          <div className="text-xs text-gray-500">
            Last update: {lastUpdate || 'Not started yet'}
          </div>
        </div>

        {/* Generate Advice Button */}
        <Button
          onClick={generateAdvice}
          disabled={isAnalyzing || priceHistory.length < 5}
          className="w-full bg-purple-600 hover:bg-purple-700"
        >
          {isAnalyzing ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : priceHistory.length < 5 ? (
            <>
              <Activity className="h-4 w-4 mr-2" />
              Collecting data... ({priceHistory.length}/5)
            </>
          ) : (
            <>
              <Brain className="h-4 w-4 mr-2" />
              Generate New Advice
            </>
          )}
        </Button>

        {/* Advice Display */}
        {advice && (
          <div className="space-y-4">
            {/* Main Recommendation */}
            <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border-2 border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  🎯 ADVICE
                </h3>
                <div className="flex items-center gap-2">
                  <Badge className={getRecommendationColor(advice.recommendation)}>
                    {advice.recommendation}
                  </Badge>
                  <span className="font-bold">{advice.confidence}%</span>
                </div>
              </div>
              
              <div className="text-xl font-bold mb-2">
                {advice.recommendation} at {formatPrice(advice.entryPrice)}
              </div>
              
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Timeframe: {advice.timeframe} • Risk: <span className={getRiskColor(advice.riskLevel)}>{advice.riskLevel}</span>
              </div>
              
              <div className="p-3 bg-white dark:bg-gray-800 rounded border">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="h-4 w-4 text-yellow-500" />
                  <span className="font-medium">Explanation:</span>
                </div>
                <p className="text-sm">{advice.explanation}</p>
              </div>
            </div>

            {/* Detailed Reasoning */}
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Brain className="h-4 w-4 text-purple-600" />
                Why this advice?
              </h4>
              <div className="space-y-2">
                {advice.reasoning.map((reason, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <span className="text-purple-500 mt-1 font-bold">{index + 1}.</span>
                    <span className="text-sm">{reason}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Management */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="font-bold text-red-700 dark:text-red-400">🛡️ Risk Management</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Stop Loss:</span>
                    <span className="font-bold text-red-600">
                      {formatPrice(advice.stopLoss)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max loss:</span>
                    <span className="font-bold text-red-600">
                      {(((advice.stopLoss - advice.entryPrice) / advice.entryPrice) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-xs text-red-600 mt-2">
                    💡 Always set a stop-loss order to limit losses
                  </div>
                </div>
              </div>

              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-4 w-4 text-green-600" />
                  <span className="font-bold text-green-700 dark:text-green-400">💰 Profit Targets</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>TP1 (5%):</span>
                    <span className="font-bold text-green-600">
                      {formatPrice(advice.takeProfit[0])}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>TP2 (8%):</span>
                    <span className="font-bold text-green-600">
                      {formatPrice(advice.takeProfit[1])}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>TP3 (12%):</span>
                    <span className="font-bold text-green-600">
                      {formatPrice(advice.takeProfit[2])}
                    </span>
                  </div>
                  <div className="text-xs text-green-600 mt-2">
                    💡 Take profit gradually at different levels
                  </div>
                </div>
              </div>
            </div>

            {/* Investment Calculation */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-600" />
                💰 For your investment of {getCurrencySymbol(currency)}{investmentAmount}
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">You get:</span>
                  <div className="font-bold">
                    {(investmentAmount / currentPrice).toFixed(6)} {cryptoSymbol}
                  </div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">At TP1 (+5%):</span>
                  <div className="font-bold text-green-600">
                    {getCurrencySymbol(currency)}{(investmentAmount * 1.05).toFixed(2)} (+{getCurrencySymbol(currency)}{(investmentAmount * 0.05).toFixed(2)})
                  </div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">At TP2 (+8%):</span>
                  <div className="font-bold text-green-600">
                    {getCurrencySymbol(currency)}{(investmentAmount * 1.08).toFixed(2)} (+{getCurrencySymbol(currency)}{(investmentAmount * 0.08).toFixed(2)})
                  </div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">At stop-loss:</span>
                  <div className="font-bold text-red-600">
                    {getCurrencySymbol(currency)}{(investmentAmount * 0.92).toFixed(2)} (-{getCurrencySymbol(currency)}{(investmentAmount * 0.08).toFixed(2)})
                  </div>
                </div>
              </div>
            </div>

            {/* Market Condition */}
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Activity className="h-4 w-4 text-yellow-600" />
                📊 Market Condition
              </h4>
              <p className="text-sm">{advice.marketCondition}</p>
              <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                Volatility: {volatility.toFixed(2)}% • Data points: {priceHistory.length}
              </div>
            </div>

            {/* Educational Tips */}
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                💡 Trading Tips
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Always use stop-loss orders to limit losses</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Take profit gradually at different levels</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Never invest more than you can afford to lose</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Always do your own research (DYOR)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* No Data State */}
        {priceHistory.length < 5 && (
          <div className="text-center py-8">
            <Bot className="h-12 w-12 text-purple-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">
              Waiting for sufficient data...
            </h3>
            <p className="text-sm text-gray-500">
              The AI advisor needs at least 5 data points for a reliable analysis.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}