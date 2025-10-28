import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ArrowLeft, TrendingUp, LineChart, BarChart2, Activity, FileText, Download, Coins, Loader2, Search, Bot, AlertCircle, User } from 'lucide-react';
import { CryptoSelector } from '../components/CryptoSelector';
import { CryptoQuickSelect } from '../components/CryptoQuickSelect';
import { RealTimeMonitorDashboard } from '../components/RealTimeMonitorDashboard';
import { NavigationHeader } from '../components/NavigationHeader';
import { IntelligentCoinFinderButton } from '../components/IntelligentCoinFinderButton';
import { useCrypto } from '../context/CryptoContext';
import { usePoints } from '../context/PointsContext';
import { useAuth } from '../context/AuthContext';
import { fetchCryptoNews, analyzeSentiment } from '../lib/news-service';
import { fetchMarketData } from '../lib/api';
import { calculateRSI, calculateMACD, calculateBollingerBands } from '../lib/technical-analysis';
import { generateDetailedReport } from '../lib/ai-service';
import { getChatResponse } from '../lib/chat-service';
import { saveReport, formatReportForDownload } from '../lib/report-service';
import { ReportPurchaseModal } from '../components/ReportPurchaseModal';
import { AdModal } from '../components/AdModal';
import { PointsDisplay } from '../components/PointsDisplay';
import { UserProfileButton } from '../components/auth/UserProfileButton';
import type { PriceData, NewsItem } from '../types';

const SEARCH_COST = 50; // Points cost for each search

function Analysis() {
  const navigate = useNavigate();
  const { selectedMarket, currency } = useCrypto();
  const { currentUser } = useAuth();
  const { points, spendPoints, canAfford, products } = usePoints();
  const [trendAnalysis, setTrendAnalysis] = useState<string | null>(null);
  const [technicalAnalysis, setTechnicalAnalysis] = useState<string | null>(null);
  const [volumeAnalysis, setVolumeAnalysis] = useState<string | null>(null);
  const [sentimentAnalysis, setSentimentAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [report, setReport] = useState<string>('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [isDataReady, setIsDataReady] = useState(false);
  const [dataPoints, setDataPoints] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [technicalIndicators, setTechnicalIndicators] = useState({
    rsi: 0,
    volume: 'low', 
    momentum: 'stable', 
    phase: 'accumulation' 
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<string>('');

  useEffect(() => {
    const savedReports = JSON.parse(localStorage.getItem('cryptoReports') || '[]');
    const latestReport = savedReports.find((r: any) => r.market === selectedMarket);
    if (latestReport) {
      setReport(latestReport.content);
    } else {
      setReport('');
    }
  }, [selectedMarket, currency]);

  useEffect(() => {
    if (report) {
      const savedReports = JSON.parse(localStorage.getItem('cryptoReports') || '[]');
      const updatedReports = savedReports.filter((r: any) => r.market !== selectedMarket);
      updatedReports.push({
        market: selectedMarket,
        content: report,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem('cryptoReports', JSON.stringify(updatedReports));
    }
  }, [report, selectedMarket]);

  useEffect(() => {
    let isMounted = true;
    let interval: NodeJS.Timeout;
    
    const fetchData = async () => {
      if (!selectedMarket) return;
      
      try {
        setIsLoading(true);
        const marketData = await fetchMarketData(selectedMarket, currency);
        if (!isMounted) return;
        
        setPriceData(prevData => {
          const newData = [...prevData, marketData].slice(-50);
          
          // Sort data by timestamp
          newData.sort((a, b) => {
            const aTime = new Date(a.timestamp).getTime();
            const bTime = new Date(b.timestamp).getTime();
            return aTime - bTime;
          });
          
          const prices = newData
            .map(d => d.price || d.geckoPrice || d.krakenPrice || d.averagePrice)
            .filter((p): p is number => p !== null && !isNaN(p));

          const points = prices.length;
          setDataPoints(points);
          setIsDataReady(points >= 3);

          if (points >= 3) {
            const rsi = calculateRSI(prices);
            const volume = prices.length > 1 ? 
              Math.abs(prices[prices.length - 1] - prices[prices.length - 2]) > prices[prices.length - 1] * 0.02 
                ? 'high' 
                : 'low' 
              : 'low';
            const momentum = prices.length > 1 ?
              prices[prices.length - 1] > prices[prices.length - 2] ? 'increasing' : 'decreasing'
              : 'stable';

            setTechnicalIndicators({
              rsi,
              volume,
              momentum,
              phase: determineMarketPhase(rsi, momentum)
            });

            fetchCryptoNews(selectedMarket.split('-')[0]).then(newsData => {
              if (isMounted) {
                setNews(newsData);
              }
            });
          }

          setError('');
          return newData;
        });
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Fout bij het ophalen van data. Probeer het later opnieuw.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    interval = setInterval(fetchData, 15000);

    return () => {
      isMounted = false;
      if (interval) clearInterval(interval);
    };
  }, [selectedMarket, currency]);

  const handleSaveReport = () => {
    if (!report) return;
    const formattedReport = formatReportForDownload(report);
    saveReport(formattedReport, selectedMarket);
  };

  const handlePurchaseReport = async (productId: string) => {
    setShowPurchaseModal(false);
    setIsGeneratingReport(true);
    setError('');
    
    try {
      if (!isDataReady) {
        throw new Error('Onvoldoende betrouwbare data voor rapport. Wacht tot er meer echte marktdata beschikbaar is.');
      }

      const product = products.find(p => p.id === productId);
      if (!product) throw new Error('Product niet gevonden');

      const reportType = productId === 'basic-report' ? 'basic' :
                        productId === 'premium-report' ? 'premium' : 'expert';

      const success = spendPoints(product.points, `${product.name} gekocht`);
      if (!success) {
        throw new Error('Onvoldoende punten');
      }

      // Extra validatie voor rapport kwaliteit
      if (priceData.length < 10) {
        throw new Error('Onvoldoende data voor betrouwbaar rapport. Minimaal 10 datapunten nodig.');
      }

      const generatedReport = await generateDetailedReport({
        selectedMarket,
        priceData,
        technicalIndicators,
        news
      }, reportType);

      setReport(generatedReport);
      
      const reportElement = document.getElementById('report-section');
      if (reportElement) {
        reportElement.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (error) {
      console.error('Error generating report:', error);
      setError(error instanceof Error ? error.message : 'Fout bij het genereren van het rapport');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const searchBestCrypto = async () => {
    if (!searchQuery.trim()) {
      setError('Voer een zoekopdracht in');
      return;
    }

    if (!canAfford(SEARCH_COST)) {
      setError(`Onvoldoende punten voor zoekopdracht (${SEARCH_COST} punten nodig)`);
      return;
    }

    setIsSearching(true);
    setError('');

    try {
      // Spend points first
      const success = spendPoints(SEARCH_COST, 'Crypto zoekactie');
      if (!success) {
        throw new Error('Onvoldoende punten');
      }

      const prompt = `Als cryptocurrency expert, help me de beste investeringsmogelijkheid te vinden gebaseerd op deze criteria: ${searchQuery}

Analyseer en geef aanbevelingen voor:
1. Welke cryptocurrencies het beste passen bij deze criteria
2. Waarom deze specifieke keuzes
3. Risico's en aandachtspunten
4. Geschatte tijdsframe voor investering
5. Alternatieve opties

Geef een gedetailleerd maar beknopt antwoord.`;

      const response = await getChatResponse(prompt, []);
      setSearchResults(response);
      setError('');
    } catch (error) {
      console.error('Error searching crypto:', error);
      setError(error instanceof Error ? error.message : 'Fout bij zoeken');
    } finally {
      setIsSearching(false);
    }
  };

  const calculateTrendAnalysis = async () => {
    if (!isDataReady) {
      setError('Wacht tot er voldoende data beschikbaar is');
      return;
    }

    try {
      const validPrices = priceData
        .map(d => d.price || d.geckoPrice || d.krakenPrice || d.averagePrice)
        .filter((p): p is number => p !== null && !isNaN(p));

      const latestPrice = validPrices[validPrices.length - 1];
      const startPrice = validPrices[0];
      const priceChange = ((latestPrice - startPrice) / startPrice) * 100;

      const trends = [
        `${selectedMarket} toont ${Math.abs(priceChange) > 2 ? 'sterke' : 'zwakke'} trend`,
        `Momentum ${priceChange > 0 ? 'positief' : 'negatief'} (${priceChange.toFixed(2)}%)`,
        `Steunniveau gevormd op €${(latestPrice * 0.98).toFixed(2)}`,
        `Weerstandsniveau op €${(latestPrice * 1.02).toFixed(2)}`
      ];
      
      setTrendAnalysis(trends.join("\n"));
      setError('');
    } catch (error) {
      console.error('Error calculating trend analysis:', error);
      setTrendAnalysis('Kon geen trendanalyse uitvoeren. Probeer het later opnieuw.');
    }
  };

  const calculateTechnicalIndicators = async () => {
    if (!isDataReady) {
      setError('Wacht tot er voldoende data beschikbaar is');
      return;
    }

    try {
      const prices = priceData
        .map(d => d.price || d.geckoPrice || d.krakenPrice || d.averagePrice)
        .filter((p): p is number => p !== null && !isNaN(p));

      if (prices.length < 5) {
        throw new Error('Onvoldoende data voor technische analyse (minimaal 5 datapunten nodig)');
      }
      
      const rsi = calculateRSI(prices);
      const macd = calculateMACD(prices);
      const bb = calculateBollingerBands(prices);

      const indicators = [
        `${selectedMarket} RSI: ${rsi.toFixed(1)} (${rsi > 70 ? 'Overbought' : rsi < 30 ? 'Oversold' : 'Neutraal'})`,
        `MACD: ${macd.histogram > 0 ? 'Positieve' : 'Negatieve'} crossover`,
        `Bollinger Bands: Prijs ${prices[prices.length - 1] > bb.upper ? 'boven' : prices[prices.length - 1] < bb.lower ? 'onder' : 'binnen'} de banden`,
        `Trend: ${prices[prices.length - 1] > prices[0] ? 'Bullish' : 'Bearish'}`
      ];
      setTechnicalAnalysis(indicators.join("\n"));
    } catch (error) {
      console.error('Error calculating technical indicators:', error);
      setTechnicalAnalysis('Kon geen technische analyse uitvoeren. ' + 
        (error instanceof Error ? error.message : 'Probeer het later opnieuw.'));
    }
  };

  const calculateVolumeAnalysis = () => {
    if (!isDataReady) {
      setError('Wacht tot er voldoende data beschikbaar is');
      return;
    }

    const volumes = [
      `${selectedMarket} Volume: ${technicalIndicators.volume === 'high' ? 'Hoog' : 'Laag'}`,
      `Trend: ${technicalIndicators.momentum === 'increasing' ? 'Stijgend' : 'Dalend'}`,
      "Liquiditeit: Gemiddeld",
      `Fase: ${technicalIndicators.phase}`
    ];
    setVolumeAnalysis(volumes.join("\n"));
  };

  const calculateSentimentAnalysis = () => {
    if (!isDataReady) {
      setError('Wacht tot er voldoende data beschikbaar is');
      return;
    }

    const sentiment = analyzeSentiment(news);
    const analysis = [
      `${selectedMarket} Sentiment: ${sentiment}`,
      `Nieuws Impact: ${news.length} relevante artikelen`,
      "Social Media: Neutraal",
      "Market Mood: Afwachtend"
    ];
    setSentimentAnalysis(analysis.join("\n"));
  };

  const determineMarketPhase = (rsi: number, momentum: string) => {
    if (rsi > 70) return 'distribution';
    if (rsi < 30) return 'accumulation';
    if (momentum === 'increasing') return 'markup';
    return 'markdown';
  };

  return (
    <>
      <NavigationHeader />
      <div className="p-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Uitgebreide Markt Analyse</h1>
            <PointsDisplay />
          </div>

        <Card className="mb-6 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Search className="h-5 w-5 text-blue-600" />
                Vind de Beste Crypto Investering
              </h2>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Coins className="h-4 w-4 text-yellow-500" />
                <span>{SEARCH_COST} punten per zoekopdracht</span>
              </div>
            </div>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Bijv: laag risico, lange termijn, focus op DeFi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={searchBestCrypto}
                disabled={isSearching || !searchQuery.trim() || !canAfford(SEARCH_COST)}
                className="min-w-[120px]"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Zoeken...
                  </>
                ) : !canAfford(SEARCH_COST) ? (
                  <>
                    <AlertCircle className="h-4 w-4 mr-2" />
                    {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
                      'DEV MODE' : 'Onvoldoende Punten'}
                  </>
                ) : (
                  <>
                    <Bot className="h-4 w-4 mr-2" />
                    {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
                      'Zoek (DEV MODE)' : `Zoek (${SEARCH_COST} punten)`}
                  </>
                )}
              </Button>
            </div>
            {error && (
              <p className="text-sm text-red-500 mb-4">{error}</p>
            )}
            {searchResults && (
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <pre className="whitespace-pre-wrap text-sm">{searchResults}</pre>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-6 shadow-lg bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-2 border-purple-200 dark:border-purple-800">
          <CardContent className="p-6">
            <div className="mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <Bot className="h-5 w-5 text-purple-600" />
                🤖 Intelligente Coin Finder - AI Geautomatiseerde Analyse
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Laat AI automatisch de beste investeringsmogelijkheden vinden op basis van real-time marktdata, nieuws analyse, en voorspellende modellen.
              </p>
            </div>
            <IntelligentCoinFinderButton />
          </CardContent>
        </Card>

        <Card className="mb-6 shadow-lg">
          <CardContent className="p-6">
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Snel selecteren
              </label>
              <CryptoQuickSelect maxCoins={20} />
            </div>
            <div className="flex justify-between items-center">
              <CryptoSelector onError={setError} />
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowAdModal(true)}
                  variant="outline"
                  className="border-yellow-500 text-yellow-500 hover:bg-yellow-50"
                >
                  <Coins className="h-4 w-4 mr-2" />
                  Verdien Punten
                </Button>
                <Button
                  onClick={() => setShowPurchaseModal(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={!isDataReady || isGeneratingReport}
                >
                  {isGeneratingReport ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <FileText className="h-4 w-4 mr-2" />
                  )}
                  {isGeneratingReport ? 'Rapport Genereren...' : 
                   isDataReady ? 'Koop Rapport' : 
                   `Verzamelen (${dataPoints}/5)`}
                </Button>
              </div>
            </div>
            {error && (
              <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
            {!isDataReady && (
              <p className="text-xs text-blue-500 mt-1">
                Verzamelen van marktdata... ({dataPoints}/10 datapunten) - Nog {Math.max(0, 10 - dataPoints)} nodig voor betrouwbare analyse
              </p>
            )}
            {dataPoints > 0 && dataPoints < 10 && (
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-2">
                <div 
                  className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                  style={{ width: `${(dataPoints / 10) * 100}%` }}
                />
              </div>
            )}
            {dataPoints >= 5 && dataPoints < 10 && (
              <p className="text-xs text-green-600 mt-1">
                ✅ Basis analyse mogelijk - {10 - dataPoints} meer voor volledige analyse
              </p>
            )}
          </CardContent>
        </Card>

        <div className="mb-6">
          <RealTimeMonitorDashboard symbol={selectedMarket} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="h-6 w-6 text-blue-600" />
                <h2 className="text-xl font-semibold">Trend Analyse</h2>
              </div>
              <p className="text-gray-600 mb-4">
                Gedetailleerde analyse van markttrends, bewegingspatronen en momentum indicatoren.
              </p>
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={calculateTrendAnalysis}
                disabled={!isDataReady}
              >
                {isDataReady ? 'Bereken Trends' : 'Wacht op data...'}
              </Button>
              {trendAnalysis && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <pre className="text-sm text-blue-800 whitespace-pre-line">
                    {trendAnalysis}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <LineChart className="h-6 w-6 text-green-600" />
                <h2 className="text-xl font-semibold">Technische Indicatoren</h2>
              </div>
              <p className="text-gray-600 mb-4">
                RSI, MACD, Bollinger Bands en andere technische analyse tools.
              </p>
              <Button 
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={calculateTechnicalIndicators}
                disabled={!isDataReady}
              >
                {isDataReady ? 'Bereken Indicatoren' : 'Wacht op data...'}
              </Button>
              {technicalAnalysis && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <pre className="text-sm text-green-800 whitespace-pre-line">
                    {technicalAnalysis}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <BarChart2 className="h-6 w-6 text-purple-600" />
                <h2 className="text-xl font-semibold">Volume Analyse</h2>
              </div>
              <p className="text-gray-600 mb-4">
                Diepgaande analyse van handelsvolumes en liquiditeitspatronen.
              </p>
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700"
                onClick={calculateVolumeAnalysis}
                disabled={!isDataReady}
              >
                {isDataReady ? 'Bereken Volumes' : 'Wacht op data...'}
              </Button>
              {volumeAnalysis && (
                <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                  <pre className="text-sm text-purple-800 whitespace-pre-line">
                    {volumeAnalysis}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Activity className="h-6 w-6 text-orange-600" />
                <h2 className="text-xl font-semibold">Markt Sentiment</h2>
              </div>
              <p className="text-gray-600 mb-4">
                Analyse van marktstemming, nieuws impact en sociale media signalen.
              </p>
              <Button 
                className="w-full bg-orange-600 hover:bg-orange-700"
                onClick={calculateSentimentAnalysis}
                disabled={!isDataReady}
              >
                {isDataReady ? 'Bereken Sentiment' : 'Wacht op data...'}
              </Button>
              {sentimentAnalysis && (
                <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                  <pre className="text-sm text-orange-800 whitespace-pre-line">
                    {sentimentAnalysis}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div id="report-section" className="mt-8">
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Gegenereerd Rapport</h2>
                {report && (
                  <Button
                    onClick={handleSaveReport}
                    variant="outline"
                    className="border-blue-600 text-blue-600 hover:bg-blue-50"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Rapport
                  </Button>
                )}
              </div>
              
              <div className="bg-white rounded-lg p-6 border border-gray-200 min-h-[200px]">
                {isGeneratingReport ? (
                  <div className="flex flex-col items-center justify-center h-[200px] text-gray-500">
                    <Loader2 className="h-8 w-8 animate-spin mb-4" />
                    <p>Rapport wordt gegenereerd...</p>
                  </div>
                ) : report ? (
                  <pre className="whitespace-pre-wrap font-mono text-sm">
                    {report}
                  </pre>
                ) : error ? (
                  <div className="flex items-center justify-center h-[200px] text-red-500">
                    <p>{error}</p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[200px] text-gray-500">
                    <p>Klik op "Koop Rapport" om een analyse te genereren</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {showPurchaseModal && (
          <ReportPurchaseModal
            onClose={() => setShowPurchaseModal(false)}
            onPurchase={handlePurchaseReport}
          />
        )}

        {showAdModal && (
          <AdModal onClose={() => setShowAdModal(false)} />
        )}
      </div>
      </div>
    </>
  );
}

export default Analysis;