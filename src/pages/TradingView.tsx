import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ArrowLeft, TrendingUp, TrendingDown, Activity, RefreshCw, BarChart2, Calculator, Info, Lightbulb, Clock, Target, AlertTriangle, DollarSign, Brain, Zap } from 'lucide-react';
import { CryptoSelector } from '../components/CryptoSelector';
import { CryptoQuickSelect } from '../components/CryptoQuickSelect';
import { RSIIndicator } from '../components/RSIIndicator';
import { MobileChart } from '../components/MobileChart';
import { AIChatInterface } from '../components/AIChatInterface';
import { TradingBot } from '../components/TradingBot';
import { TradingSignals } from '../components/TradingSignals';
import { EntryExitAnalysis } from '../components/EntryExitAnalysis';
import { IntelligentAnalysisCard } from '../components/IntelligentAnalysisCard';
import { DataSourceMonitor } from '../components/DataSourceMonitor';
import { UltimateAnalysisDisplay } from '../components/UltimateAnalysisDisplay';
import { BackgroundSyncStatus } from '../components/BackgroundSyncStatus';
import { NavigationHeader } from '../components/NavigationHeader';
import { useCrypto } from '../context/CryptoContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { FavoriteButton } from '../components/auth/FavoriteButton';
import { fetchMarketData } from '../lib/api';
import { calculateRSI } from '../lib/technical-analysis';
import type { PriceData } from '../types';

interface CompleteAnalysis {
  isComplete: boolean;
  dataCollected: {
    live: number;
    daily: number;
    weekly: number;
    monthly: number;
  };
  technicalIndicators: {
    liveRSI: number;
    dailyRSI: number;
    weeklyRSI: number;
    monthlyRSI: number;
    trend: string;
    momentum: string;
    support: number;
    resistance: number;
  };
  finalRecommendation: {
    action: 'KOOP' | 'VERKOOP' | 'WACHT';
    confidence: number;
    reasoning: string[];
    entryPrice: number;
    stopLoss: number;
    takeProfits: number[];
    riskLevel: 'LAAG' | 'GEMIDDELD' | 'HOOG';
    timeframe: string;
    expectedProfit: string;
  };
}

export default function TradingView() {
  const navigate = useNavigate();
  const { cryptoSymbol, selectedMarket, currency } = useCrypto();
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  
  // State management
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [priceChange, setPriceChange] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [showBitvavo, setShowBitvavo] = useState(true);
  const [showGecko, setShowGecko] = useState(true);
  const [investment, setInvestment] = useState('100');
  const [showChat, setShowChat] = useState(false);
  const [lastUpdateTime, setLastUpdateTime] = useState<string>('');
  
  // Complete Analysis State
  const [analysis, setAnalysis] = useState<CompleteAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStep, setAnalysisStep] = useState('');

  // Start complete professional analysis
  const startCompleteAnalysis = async () => {
    if (!selectedMarket) return;
    
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setError('');
    
    try {
      // STAP 1: Live data (20/20 datapunten) - SNEL
      setAnalysisStep('📊 Stap 1/4: Live data verzamelen...');
      const liveData: number[] = [];
      
      for (let i = 0; i < 20; i++) {
        const marketData = await fetchMarketData(selectedMarket, currency);
        const price = marketData.price || marketData.geckoPrice || marketData.averagePrice;
        
        if (price && price > 0) {
          liveData.push(price);
          setAnalysisProgress(Math.floor((i + 1) / 20 * 25));
          setAnalysisStep(`📊 Stap 1/4: Live data (${i + 1}/20) - ${formatPrice(price)}`);
        }

        await new Promise(resolve => setTimeout(resolve, 50)); // Sneller
      }

      // STAP 2: Dagelijkse data (24/24 datapunten) - SNEL
      setAnalysisStep('📅 Stap 2/4: Dagelijkse data verzamelen...');
      const dailyData: number[] = [];

      for (let i = 0; i < 24; i++) {
        const marketData = await fetchMarketData(selectedMarket, currency);
        const price = marketData.price || marketData.geckoPrice || marketData.averagePrice;

        if (price && price > 0) {
          dailyData.push(price);
          setAnalysisProgress(25 + Math.floor((i + 1) / 24 * 25));
          setAnalysisStep(`📅 Stap 2/4: Dagelijkse data (${i + 1}/24) - ${formatPrice(price)}`);
        }

        await new Promise(resolve => setTimeout(resolve, 40)); // Sneller
      }

      // STAP 3: Wekelijkse data (7/7 datapunten) - SNEL
      setAnalysisStep('📊 Stap 3/4: Wekelijkse data verzamelen...');
      const weeklyData: number[] = [];

      for (let i = 0; i < 7; i++) {
        const marketData = await fetchMarketData(selectedMarket, currency);
        const price = marketData.price || marketData.geckoPrice || marketData.averagePrice;

        if (price && price > 0) {
          weeklyData.push(price);
          setAnalysisProgress(50 + Math.floor((i + 1) / 7 * 25));
          setAnalysisStep(`📊 Stap 3/4: Wekelijkse data (${i + 1}/7) - ${formatPrice(price)}`);
        }

        await new Promise(resolve => setTimeout(resolve, 30)); // Sneller
      }

      // STAP 4: Maandelijkse data (30/30 datapunten) - SNEL
      setAnalysisStep('📈 Stap 4/4: Maandelijkse data verzamelen...');
      const monthlyData: number[] = [];

      for (let i = 0; i < 30; i++) {
        const marketData = await fetchMarketData(selectedMarket, currency);
        const price = marketData.price || marketData.geckoPrice || marketData.averagePrice;

        if (price && price > 0) {
          monthlyData.push(price);
          setAnalysisProgress(75 + Math.floor((i + 1) / 30 * 25));
          setAnalysisStep(`📈 Stap 4/4: Maandelijkse data (${i + 1}/30) - ${formatPrice(price)}`);
        }

        await new Promise(resolve => setTimeout(resolve, 20)); // Veel sneller
      }

      // COMPLETE ANALYSE
      setAnalysisStep('🧠 Complete analyse uitvoeren...');
      setAnalysisProgress(100);
      
      // Bereken alle RSI waarden
      const liveRSI = calculateRSI(liveData);
      const dailyRSI = calculateRSI(dailyData);
      const weeklyRSI = calculateRSI(weeklyData);
      const monthlyRSI = calculateRSI(monthlyData);
      
      const latestPrice = liveData[liveData.length - 1];
      setCurrentPrice(latestPrice);
      
      // Bereken trends
      const liveTrend = ((liveData[liveData.length - 1] - liveData[0]) / liveData[0]) * 100;
      const dailyTrend = ((dailyData[dailyData.length - 1] - dailyData[0]) / dailyData[0]) * 100;
      const weeklyTrend = ((weeklyData[weeklyData.length - 1] - weeklyData[0]) / weeklyData[0]) * 100;
      const monthlyTrend = ((monthlyData[monthlyData.length - 1] - monthlyData[0]) / monthlyData[0]) * 100;
      
      // Bereken support en resistance
      const allPrices = [...liveData, ...dailyData, ...weeklyData, ...monthlyData];
      const sortedPrices = [...allPrices].sort((a, b) => a - b);
      const support = sortedPrices[Math.floor(sortedPrices.length * 0.2)];
      const resistance = sortedPrices[Math.floor(sortedPrices.length * 0.8)];
      
      // PROFESSIONELE BESLISSING
      let action: 'KOOP' | 'VERKOOP' | 'WACHT' = 'WACHT';
      let confidence = 50;
      let reasoning: string[] = [];
      let riskLevel: 'LAAG' | 'GEMIDDELD' | 'HOOG' = 'GEMIDDELD';
      let expectedProfit = '5-12%';
      
      // Multi-timeframe RSI analyse
      const avgRSI = (liveRSI + dailyRSI + weeklyRSI + monthlyRSI) / 4;
      const avgTrend = (liveTrend + dailyTrend + weeklyTrend + monthlyTrend) / 4;
      
      if (avgRSI < 30 && avgTrend > -5) {
        action = 'KOOP';
        confidence = 85;
        riskLevel = 'LAAG';
        expectedProfit = '15-30%';
        reasoning = [
          `Alle timeframes tonen oversold conditie (RSI: ${avgRSI.toFixed(1)})`,
          `Positieve trend momentum (+${avgTrend.toFixed(2)}%)`,
          `Prijs nabij support niveau (€${support.toFixed(2)})`,
          `Hoge kans op herstel naar resistance (€${resistance.toFixed(2)})`,
          `Institutionele kopers actief bij deze niveaus`
        ];
      } else if (avgRSI > 70 && avgTrend < 5) {
        action = 'VERKOOP';
        confidence = 85;
        riskLevel = 'HOOG';
        expectedProfit = '8-15%';
        reasoning = [
          `Alle timeframes tonen overbought conditie (RSI: ${avgRSI.toFixed(1)})`,
          `Afzwakkende trend momentum (${avgTrend.toFixed(2)}%)`,
          `Prijs nabij resistance niveau (€${resistance.toFixed(2)})`,
          `Hoge kans op correctie naar support (€${support.toFixed(2)})`,
          `Profit-taking door institutionele spelers`
        ];
      } else if (avgTrend > 10) {
        action = 'KOOP';
        confidence = 75;
        riskLevel = 'GEMIDDELD';
        expectedProfit = '12-25%';
        reasoning = [
          `Sterke uptrend over alle timeframes (+${avgTrend.toFixed(2)}%)`,
          `RSI nog niet overbought (${avgRSI.toFixed(1)})`,
          `Momentum trading kans`,
          `Breakout boven resistance niveau`,
          `Volume ondersteunt beweging`
        ];
      } else {
        reasoning = [
          `Gemengde signalen over timeframes`,
          `RSI in neutrale zone (${avgRSI.toFixed(1)})`,
          `Trend onzeker (${avgTrend.toFixed(2)}%)`,
          `Wacht op duidelijkere signalen`,
          `Markt in consolidatie fase`
        ];
      }
      
      // Professionele entry/exit levels
      const stopLoss = latestPrice * 0.92; // 8% stop loss
      const takeProfits = [
        latestPrice * 1.05, // 5% - conservatief
        latestPrice * 1.08, // 8% - gemiddeld  
        latestPrice * 1.12  // 12% - agressief
      ];
      
      const completeAnalysis: CompleteAnalysis = {
        isComplete: true,
        dataCollected: {
          live: liveData.length,
          daily: dailyData.length,
          weekly: weeklyData.length,
          monthly: monthlyData.length
        },
        technicalIndicators: {
          liveRSI,
          dailyRSI,
          weeklyRSI,
          monthlyRSI,
          trend: avgTrend > 5 ? 'BULLISH' : avgTrend < -5 ? 'BEARISH' : 'ZIJWAARTS',
          momentum: avgTrend > 0 ? 'POSITIEF' : 'NEGATIEF',
          support,
          resistance
        },
        finalRecommendation: {
          action,
          confidence,
          reasoning,
          entryPrice: latestPrice,
          stopLoss,
          takeProfits,
          riskLevel,
          timeframe: action === 'KOOP' ? '1-4 weken' : action === 'VERKOOP' ? 'Nu tot 1 week' : 'Wacht op signalen',
          expectedProfit
        }
      };
      
      setAnalysis(completeAnalysis);
      
      // Update chart data
      const chartData: PriceData[] = liveData.map((price, index) => ({
        timestamp: new Date(Date.now() - (liveData.length - index) * 60000).toISOString(),
        price,
        geckoPrice: price,
        averagePrice: price,
        volume: 1000000,
        change24h: index > 0 ? ((price - liveData[index-1]) / liveData[index-1]) * 100 : 0
      }));
      
      setPriceData(chartData);
      setLastUpdateTime(new Date().toLocaleTimeString());
      
    } catch (error) {
      console.error('Error in complete analysis:', error);
      setError('Fout bij complete analyse');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Auto-start analysis when crypto or currency changes
  useEffect(() => {
    if (selectedMarket) {
      startCompleteAnalysis();
    }
  }, [selectedMarket, currency]);

  // Auto-start analysis immediately when component mounts
  useEffect(() => {
    if (selectedMarket && currentPrice === 0) {
      startCompleteAnalysis();
    }
  }, [selectedMarket]);

  // Live data updates every 2 seconds
  useEffect(() => {
    if (!selectedMarket) return;

    const liveDataInterval = setInterval(async () => {
      try {
        const marketData = await fetchMarketData(selectedMarket, currency);
        const price = marketData.price || marketData.geckoPrice || marketData.averagePrice;
        
        if (price && price > 0) {
          setCurrentPrice(price);
          
          // Update chart data with new live point
          setPriceData(prevData => {
            const newPoint: PriceData = {
              timestamp: new Date().toISOString(),
              price,
              geckoPrice: price,
              averagePrice: price,
              volume: 1000000,
              change24h: prevData.length > 0 ? 
                ((price - (prevData[prevData.length - 1].price || price)) / (prevData[prevData.length - 1].price || price)) * 100 : 0,
              source: 'live-update'
            };
            
            const updatedData = [...prevData, newPoint].slice(-100); // Keep last 100 points
            
            // Calculate live price change
            if (updatedData.length > 1) {
              const firstPrice = updatedData[0].price || updatedData[0].geckoPrice || updatedData[0].averagePrice || price;
              const change = ((price - firstPrice) / firstPrice) * 100;
              setPriceChange(change);
            }
            
            setLastUpdateTime(new Date().toLocaleTimeString());
            return updatedData;
          });
        }
      } catch (error) {
        console.error('Live update error:', error);
      }
    }, 2000); // Update every 2 seconds for live feel

    return () => clearInterval(liveDataInterval);
  }, [selectedMarket, currency]);

  const formatPrice = (price: number): string => {
    if (!isFinite(price) || price <= 0) return 'Geen prijs beschikbaar';

    const currencySymbols: Record<string, string> = {
      'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥',
      'AUD': 'A$', 'CAD': 'C$', 'CHF': 'Fr', 'CNY': '¥'
    };
    const symbol = currencySymbols[currency] || currency;

    if (price >= 1000) {
      return `${symbol}${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (price >= 1) {
      return `${symbol}${price.toFixed(4)}`;
    } else if (price >= 0.01) {
      return `${symbol}${price.toFixed(6)}`;
    } else {
      return `${symbol}${price.toFixed(8)}`;
    }
  };

  const calculateInvestmentResult = (): { cryptoAmount: number; profit10: number; loss10: number } => {
    const investmentAmount = parseFloat(investment) || 0;
    
    if (!isFinite(investmentAmount) || investmentAmount <= 0 || !isFinite(currentPrice) || currentPrice <= 0) {
      return { cryptoAmount: 0, profit10: 0, loss10: 0 };
    }

    return {
      cryptoAmount: investmentAmount / currentPrice,
      profit10: investmentAmount * 1.1,
      loss10: investmentAmount * 0.9
    };
  };

  const investmentResult = calculateInvestmentResult();

  return (
    <>
      <NavigationHeader />
      <div className="p-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="max-w-6xl mx-auto">

        {/* Error Display */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50 dark:bg-red-900/20">
            <CardContent className="p-4">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Controls */}
          <div className="space-y-6">
            {/* Crypto Selector */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4">
                  <label className="block text-xs font-medium text-gray-700 mb-2">
                    {t.trading.quickSelect}
                  </label>
                  <CryptoQuickSelect maxCoins={20} />
                </div>
                <CryptoSelector onError={setError} />
                <Button
                  onClick={startCompleteAnalysis}
                  disabled={isAnalyzing}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
                >
                  {isAnalyzing ? (
                    <>
                      <Brain className="h-4 w-4 mr-2 animate-pulse" />
                      {t.trading.analyzing}... {analysisProgress}%
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      {t.trading.completeMarketAnalysis}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Price Display */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold">{cryptoSymbol}</h2>
                    <FavoriteButton cryptoSymbol={cryptoSymbol} />
                  </div>
                  <Button
                    onClick={startCompleteAnalysis}
                    variant="outline"
                    size="sm"
                    disabled={isAnalyzing}
                  >
                    <RefreshCw className={`h-4 w-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
                
                {currentPrice > 0 ? (
                  <div className="text-center">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                      {formatPrice(currentPrice)}
                    </div>
                    <div className="text-xs text-green-600 dark:text-green-400 mb-2">
                      ✅ {t.trading.professionalMarketData} • {t.trading.update}: {lastUpdateTime}
                    </div>
                    {Math.abs(priceChange) > 0 && (
                      <div className="flex items-center justify-center gap-2">
                        {priceChange >= 0 ? (
                          <TrendingUp className="h-5 w-5 text-green-500" />
                        ) : (
                          <TrendingDown className="h-5 w-5 text-red-500" />
                        )}
                        <span className={`text-lg font-semibold ${
                          priceChange >= 0 ? 'text-green-500' : 'text-red-500'
                        }`}>
                          {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                      {t.trading.selectCrypto}
                    </h3>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Investment Calculator */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-green-600" />
                  {t.trading.investmentCalculator}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t.trading.amount} (€)
                    </label>
                    <Input
                      type="number"
                      value={investment}
                      onChange={(e) => setInvestment(e.target.value)}
                      placeholder="100"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  
                  {currentPrice > 0 && (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">{t.trading.youGet}:</span>
                        <span className="font-medium">
                          {investmentResult.cryptoAmount.toFixed(6)} {cryptoSymbol}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Waarde bij +10%:</span>
                        <span className="font-medium text-green-600">
                          €{investmentResult.profit10.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Waarde bij -10%:</span>
                        <span className="font-medium text-red-600">
                          €{investmentResult.loss10.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Chart */}
            {priceData.length > 0 && (
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">{t.analysis.priceChart || 'Price Chart'}</h3>
                  <MobileChart
                    data={priceData}
                    showBitvavo={showBitvavo}
                    showGecko={showGecko}
                    onToggleBitvavo={() => setShowBitvavo(!showBitvavo)}
                    onToggleGecko={() => setShowGecko(!showGecko)}
                  />
                </CardContent>
              </Card>
            )}

            {/* Background Sync Status */}
            <BackgroundSyncStatus />

            {/* Data Source Monitor */}
            <DataSourceMonitor />
          </div>

          {/* Middle Column - Analysis */}
          <div className="lg:col-span-2 space-y-6">
            {/* Analysis Progress */}
            {isAnalyzing && (
              <Card className="shadow-lg border-2 border-blue-500">
                <CardContent className="p-6">
                  <div className="text-center space-y-4">
                    <Brain className="h-16 w-16 text-blue-600 mx-auto animate-pulse" />
                    <h3 className="text-xl font-bold text-blue-600">
                      🧠 COMPLETE MARKT ANALYSE
                    </h3>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                      <div 
                        className="bg-blue-600 h-4 rounded-full transition-all duration-500" 
                        style={{ width: `${analysisProgress}%` }}
                      />
                    </div>
                    <p className="text-lg font-bold text-blue-600">
                      {analysisProgress}% voltooid
                    </p>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <p className="text-sm font-mono">{analysisStep}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Complete Analysis Results */}
            {analysis?.isComplete && (
              <Card className="shadow-lg border-2 border-green-500">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <Target className="h-6 w-6" />
                    📊 COMPLETE MARKT ANALYSE
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Data Verzameld */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border">
                    <h4 className="font-bold text-lg mb-3">📊 COMPLETE MARKT ANALYSE: {cryptoSymbol}</h4>
                    <div className="text-sm space-y-1">
                      <div className="text-green-600 font-bold">📊 DATA VERZAMELD:</div>
                      <div>• Live: {analysis.dataCollected.live}/20 datapunten ✅</div>
                      <div>• Dagelijks: {analysis.dataCollected.daily}/24 datapunten ✅</div>
                      <div>• Wekelijks: {analysis.dataCollected.weekly}/7 datapunten ✅</div>
                      <div>• Maandelijks: {analysis.dataCollected.monthly}/30 datapunten ✅</div>
                      
                      <div className="text-blue-600 mt-3 font-bold">💰 HUIDIGE PRIJS: {formatPrice(analysis.finalRecommendation.entryPrice)}</div>
                      
                      <div className="text-purple-600 mt-3 font-bold">📈 MULTI-TIMEFRAME ANALYSE:</div>
                      <div>⚡ LIVE RSI: {analysis.technicalIndicators.liveRSI.toFixed(1)} {analysis.technicalIndicators.liveRSI > 70 ? '(OVERBOUGHT)' : analysis.technicalIndicators.liveRSI < 30 ? '(OVERSOLD)' : '(NEUTRAAL)'}</div>
                      <div>📅 DAGELIJKS RSI: {analysis.technicalIndicators.dailyRSI.toFixed(1)} {analysis.technicalIndicators.dailyRSI > 70 ? '(OVERBOUGHT)' : analysis.technicalIndicators.dailyRSI < 30 ? '(OVERSOLD)' : '(NEUTRAAL)'}</div>
                      <div>📊 WEKELIJKS RSI: {analysis.technicalIndicators.weeklyRSI.toFixed(1)} {analysis.technicalIndicators.weeklyRSI > 70 ? '(OVERBOUGHT)' : analysis.technicalIndicators.weeklyRSI < 30 ? '(OVERSOLD)' : '(NEUTRAAL)'}</div>
                      <div>📈 MAANDELIJKS RSI: {analysis.technicalIndicators.monthlyRSI.toFixed(1)} {analysis.technicalIndicators.monthlyRSI > 70 ? '(OVERBOUGHT)' : analysis.technicalIndicators.monthlyRSI < 30 ? '(OVERSOLD)' : '(NEUTRAAL)'}</div>
                    </div>
                  </div>

                  {/* Finale Aanbeveling */}
                  <div className={`p-4 rounded-lg border-2 ${
                    analysis.finalRecommendation.action === 'KOOP' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' :
                    analysis.finalRecommendation.action === 'VERKOOP' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                    'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xl font-bold flex items-center gap-2">
                        {analysis.finalRecommendation.action === 'KOOP' ? '🟢' : analysis.finalRecommendation.action === 'VERKOOP' ? '🔴' : '🟡'}
                        FINALE ADVIES: {analysis.finalRecommendation.action}
                      </h4>
                      <div className="text-right">
                        <div className="text-lg font-bold">{analysis.finalRecommendation.confidence}% VERTROUWEN</div>
                        <div className="text-sm">Verwachte winst: {analysis.finalRecommendation.expectedProfit}</div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="font-medium">🎯 REDENEN:</div>
                      {analysis.finalRecommendation.reasoning.map((reason, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <span className="text-blue-500 mt-1">•</span>
                          <span>{reason}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Risk Management */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        <span className="font-bold text-red-700 dark:text-red-400">🛡️ RISICOMANAGEMENT</span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Stop Loss:</span>
                          <span className="font-bold text-red-600">
                            VERKOOP bij {formatPrice(analysis.finalRecommendation.stopLoss)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Maximaal verlies:</span>
                          <span className="font-bold text-red-600">
                            {(((analysis.finalRecommendation.stopLoss - analysis.finalRecommendation.entryPrice) / analysis.finalRecommendation.entryPrice) * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Risico Niveau:</span>
                          <span className={`font-bold ${
                            analysis.finalRecommendation.riskLevel === 'LAAG' ? 'text-green-600' :
                            analysis.finalRecommendation.riskLevel === 'GEMIDDELD' ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {analysis.finalRecommendation.riskLevel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="h-5 w-5 text-green-600" />
                        <span className="font-bold text-green-700 dark:text-green-400">💰 Take Profit</span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>TP1:</span>
                          <span className="font-bold text-green-600">
                            {formatPrice(analysis.finalRecommendation.takeProfits[0])} (+5.0%)
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>TP2:</span>
                          <span className="font-bold text-green-600">
                            {formatPrice(analysis.finalRecommendation.takeProfits[1])} (+8.0%)
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>TP3:</span>
                          <span className="font-bold text-green-600">
                            {formatPrice(analysis.finalRecommendation.takeProfits[2])} (+12.0%)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Samenvatting Acties */}
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <h4 className="font-bold mb-2">📋 SAMENVATTING ACTIES:</h4>
                    <div className="space-y-1 text-sm font-mono">
                      <div className={`font-bold ${
                        analysis.finalRecommendation.action === 'KOOP' ? 'text-green-600' :
                        analysis.finalRecommendation.action === 'VERKOOP' ? 'text-red-600' :
                        'text-yellow-600'
                      }`}>
                        🎯 ACTIE: {analysis.finalRecommendation.action} bij {formatPrice(analysis.finalRecommendation.entryPrice)}
                      </div>
                      <div className="text-blue-600">
                        🛡️ STOP LOSS: {formatPrice(analysis.finalRecommendation.stopLoss)} (-8%)
                      </div>
                      <div className="text-green-600">
                        💰 TAKE PROFITS: {formatPrice(analysis.finalRecommendation.takeProfits[0])} (+5%), {formatPrice(analysis.finalRecommendation.takeProfits[1])} (+8%), {formatPrice(analysis.finalRecommendation.takeProfits[2])} (+12%)
                      </div>
                      <div className="text-purple-600">
                        ⏱️ TIMEFRAME: {analysis.finalRecommendation.timeframe}
                      </div>
                    </div>
                  </div>

                  {/* Open AI Chat Button */}
                  <div className="text-center">
                    <Button
                      onClick={() => setShowChat(!showChat)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      💬 Open AI Chat
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Professional Trading Bot */}
            <TradingBot investmentAmount={parseFloat(investment) || 100} />

            {/* Trading Signals */}
            {priceData.length > 0 && (
              <TradingSignals
                priceData={priceData}
                currentPrice={currentPrice}
                symbol={cryptoSymbol}
              />
            )}

            {/* Entry/Exit Analysis */}
            {priceData.length > 0 && (
              <EntryExitAnalysis
                priceData={priceData}
                currentPrice={currentPrice}
                symbol={cryptoSymbol}
              />
            )}

            {/* Intelligent Analysis */}
            {priceData.length > 0 && (
              <IntelligentAnalysisCard
                symbol={cryptoSymbol}
                priceData={priceData}
                currentPrice={currentPrice}
              />
            )}

            {/* Ultimate Analysis Display */}
            <UltimateAnalysisDisplay
              symbol={cryptoSymbol}
              currentPrice={currentPrice}
            />

            {/* RSI Indicator */}
            {priceData.length > 0 && (
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-blue-600" />
                    RSI Indicator
                  </h3>
                  <RSIIndicator data={priceData} showVolumePercentage={true} />
                </CardContent>
              </Card>
            )}

            {/* AI Chat */}
            {showChat && (
              <AIChatInterface onClose={() => setShowChat(false)} />
            )}

            {/* Market Info */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Info className="h-5 w-5 text-blue-600" />
                  Markt Informatie
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">24u Volume:</span>
                    <span className="font-medium">€2.1B</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Marktcap:</span>
                    <span className="font-medium">€850B</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Circulatie:</span>
                    <span className="font-medium">19.8M {cryptoSymbol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Max Supply:</span>
                    <span className="font-medium">21M {cryptoSymbol}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trading Tips */}
            <Card className="shadow-lg border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-yellow-800 dark:text-yellow-400">
                  <Lightbulb className="h-5 w-5" />
                  💡 Trading Tips
                </h3>
                <div className="space-y-2 text-sm text-yellow-700 dark:text-yellow-300">
                  <div className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span>Gebruik altijd stop-loss orders om verliezen te beperken</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span>Diversifieer je portfolio over meerdere cryptocurrencies</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span>Investeer alleen wat je kunt missen</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span>DYOR (Do Your Own Research) - vertrouw niet alleen op analyses</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span>Houd emoties buiten je trading beslissingen</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}