import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Brain, 
  Globe, 
  Search, 
  BarChart3, 
  MessageSquare, 
  Loader2, 
  Zap,
  Target,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Star,
  Award,
  Crown,
  Sparkles
} from 'lucide-react';
import { ultimateIntelligence } from '../lib/ultimate-intelligence-system';

interface UltimateAnalysisDisplayProps {
  symbol: string;
  currentPrice: number;
}

export function UltimateAnalysisDisplay({ symbol, currentPrice }: UltimateAnalysisDisplayProps) {
  const [analysis, setAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const startUltimateAnalysis = async () => {
    setIsAnalyzing(true);
    setProgress(0);
    setCompletedSteps([]);
    setAnalysis(null);

    try {
      const result = await ultimateIntelligence.performUltimateAnalysis(
        symbol, 
        currentPrice,
        (step: string, prog: number) => {
          setAnalysisStep(step);
          setProgress(prog);
          
          // Add completed steps
          if (prog === 20) setCompletedSteps(prev => [...prev, '✅ Alle exchanges gescand (15 bronnen)']);
          if (prog === 40) setCompletedSteps(prev => [...prev, '✅ Alle nieuws bronnen gescand (25 bronnen)']);
          if (prog === 66) setCompletedSteps(prev => [...prev, '✅ Alle social media platforms gescand (8 bronnen)']);
          if (prog === 72) setCompletedSteps(prev => [...prev, '✅ Alle forums gescand (12 bronnen)']);
          if (prog === 80) setCompletedSteps(prev => [...prev, '✅ Google search voltooid (150+ resultaten)']);
          if (prog === 88) setCompletedSteps(prev => [...prev, '✅ Alle technische analyses verzameld (10 bronnen)']);
          if (prog === 100) setCompletedSteps(prev => [...prev, '✅ Ultimate AI analyse gegenereerd']);
        }
      );

      setAnalysis(result);
    } catch (error) {
      console.error('Ultimate analysis error:', error);
      setAnalysisStep('❌ Fout bij ultimate analyse');
    } finally {
      setTimeout(() => {
        setIsAnalyzing(false);
        setProgress(0);
        setAnalysisStep('');
        setCompletedSteps([]);
      }, 3000);
    }
  };

  const formatPrice = (price: number): string => {
    if (price >= 1000) {
      return `€${price.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (price >= 1) {
      return `€${price.toFixed(4)}`;
    } else {
      return `€${price.toFixed(8)}`;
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

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'ZEER_LAAG': return 'text-green-600';
      case 'LAAG': return 'text-green-500';
      case 'GEMIDDELD': return 'text-yellow-500';
      case 'HOOG': return 'text-red-500';
      case 'ZEER_HOOG': return 'text-red-600';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Ultimate Analysis Button */}
      <Card className="shadow-xl border-4 border-gradient-to-r from-purple-600 to-blue-600">
        <CardContent className="p-8">
          <div className="text-center space-y-6">
            <div className="flex items-center justify-center gap-3">
              <Crown className="h-10 w-10 text-yellow-500" />
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                ULTIMATE AI ANALYSE
              </h2>
              <Sparkles className="h-10 w-10 text-yellow-500" />
            </div>
            
            <p className="text-lg text-gray-600 dark:text-gray-400">
              De meest uitgebreide crypto analyse ter wereld - scant letterlijk ALLE beschikbare bronnen
            </p>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
              <div className="flex flex-col items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Globe className="h-6 w-6 text-blue-600" />
                <span className="font-bold">15+</span>
                <span>Exchanges</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <Search className="h-6 w-6 text-green-600" />
                <span className="font-bold">25+</span>
                <span>Nieuws Sites</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <MessageSquare className="h-6 w-6 text-purple-600" />
                <span className="font-bold">8+</span>
                <span>Social Media</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <BarChart3 className="h-6 w-6 text-orange-600" />
                <span className="font-bold">10+</span>
                <span>Tech Platforms</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <Globe className="h-6 w-6 text-red-600" />
                <span className="font-bold">12+</span>
                <span>Forums</span>
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-6 border-2 border-purple-200 dark:border-purple-800">
              <h3 className="text-xl font-bold mb-4 text-purple-600">🌍 TOTAAL: 70+ DATABRONNEN</h3>
              <div className="text-sm space-y-1">
                <div>✅ Alle cryptocurrency exchanges wereldwijd</div>
                <div>✅ Alle nieuws websites en financiële media</div>
                <div>✅ Alle social media platforms (Twitter, Reddit, Telegram, Discord, Facebook, LinkedIn)</div>
                <div>✅ Alle crypto forums en communities</div>
                <div>✅ Google search van het hele internet</div>
                <div>✅ Alle technische analyse platforms</div>
                <div>✅ AI verwerking van alle verzamelde data</div>
              </div>
            </div>

            <Button
              onClick={startUltimateAnalysis}
              disabled={isAnalyzing}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold text-xl py-4 shadow-xl"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-6 w-6 mr-3 animate-spin" />
                  ULTIMATE ANALYSE... {progress}%
                </>
              ) : (
                <>
                  <Crown className="h-6 w-6 mr-3" />
                  START ULTIMATE ANALYSE
                  <span className="ml-2 text-sm opacity-90">
                    {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
                      '(DEV MODE - GRATIS)' : '(500 punten)'}
                  </span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Progress */}
      {isAnalyzing && (
        <Card className="shadow-xl border-4 border-blue-500">
          <CardContent className="p-8">
            <div className="space-y-6">
              <div className="text-center">
                <Brain className="h-20 w-20 text-blue-600 mx-auto mb-4 animate-pulse" />
                <h3 className="text-2xl font-bold text-blue-600 mb-2">
                  🧠 ULTIMATE AI ANALYSE IN UITVOERING
                </h3>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  Scannen van alle beschikbare databronnen op het internet...
                </p>
              </div>

              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-6">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-blue-600 h-6 rounded-full transition-all duration-500 flex items-center justify-center" 
                  style={{ width: `${progress}%` }}
                >
                  <span className="text-white font-bold text-sm">{progress}%</span>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border-2 border-blue-200 dark:border-blue-800">
                <p className="text-lg font-mono text-center text-blue-600">{analysisStep}</p>
              </div>

              {/* Completed Steps */}
              {completedSteps.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-bold text-lg text-center">🎉 VOLTOOIDE STAPPEN:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {completedSteps.map((step, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="text-sm font-medium">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ultimate Analysis Results */}
      {analysis && (
        <Card className="shadow-xl border-4 border-green-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl">
              <Award className="h-8 w-8 text-yellow-500" />
              🏆 ULTIMATE ANALYSE RESULTATEN
              <Badge className="bg-green-600 text-white text-lg px-4 py-2">
                {analysis.confidence}% VERTROUWEN
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Executive Summary */}
            <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Star className="h-6 w-6 text-yellow-500" />
                📋 EXECUTIVE SUMMARY
              </h3>
              <p className="text-lg leading-relaxed">{analysis.executiveSummary}</p>
            </div>

            {/* Data Sources Scanned */}
            <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Globe className="h-6 w-6 text-blue-600" />
                🌍 DATABRONNEN GESCAND: {analysis.dataSourcesScanned.totalSources}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-bold text-blue-600 mb-2">💱 EXCHANGES ({analysis.dataSourcesScanned.exchanges.length})</h4>
                  <div className="text-xs space-y-1">
                    {analysis.dataSourcesScanned.exchanges.slice(0, 5).map((exchange: string, index: number) => (
                      <div key={index}>✅ {exchange}</div>
                    ))}
                    {analysis.dataSourcesScanned.exchanges.length > 5 && (
                      <div className="text-blue-600 font-bold">+ {analysis.dataSourcesScanned.exchanges.length - 5} meer...</div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h4 className="font-bold text-green-600 mb-2">📰 NIEUWS ({analysis.dataSourcesScanned.newsOutlets.length})</h4>
                  <div className="text-xs space-y-1">
                    {analysis.dataSourcesScanned.newsOutlets.slice(0, 5).map((outlet: string, index: number) => (
                      <div key={index}>✅ {outlet}</div>
                    ))}
                    {analysis.dataSourcesScanned.newsOutlets.length > 5 && (
                      <div className="text-green-600 font-bold">+ {analysis.dataSourcesScanned.newsOutlets.length - 5} meer...</div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <h4 className="font-bold text-purple-600 mb-2">🌐 SOCIAL MEDIA ({analysis.dataSourcesScanned.socialPlatforms.length})</h4>
                  <div className="text-xs space-y-1">
                    {analysis.dataSourcesScanned.socialPlatforms.map((platform: string, index: number) => (
                      <div key={index}>✅ {platform}</div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <div className="text-center">
                  <h4 className="font-bold text-yellow-600 text-lg">
                    🔍 GOOGLE SEARCH: {analysis.dataSourcesScanned.webSearchResults} RESULTATEN
                  </h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">
                    Alle websites, blogs, en online bronnen doorzocht voor {symbol} informatie
                  </p>
                </div>
              </div>
            </div>

            {/* Ultimate Recommendation */}
            <div className={`p-6 rounded-lg border-4 ${
              analysis.recommendation.action === 'STRONG_BUY' || analysis.recommendation.action === 'BUY' 
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20' :
              analysis.recommendation.action === 'SELL' || analysis.recommendation.action === 'STRONG_SELL'
                ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
            }`}>
              <div className="text-center mb-6">
                <h3 className="text-3xl font-bold mb-2">
                  🎯 ULTIMATE AANBEVELING
                </h3>
                <Badge className={`${getActionColor(analysis.recommendation.action)} text-2xl px-6 py-3`}>
                  {analysis.recommendation.action.replace('_', ' ')}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <h4 className="font-bold text-lg mb-2">💰 ENTRY PRICE</h4>
                    <div className="text-3xl font-bold">{formatPrice(analysis.recommendation.entryPrice)}</div>
                  </div>
                  
                  <div className="text-center">
                    <h4 className="font-bold text-lg mb-2">⏱️ TIMEFRAME</h4>
                    <div className="text-xl font-bold">{analysis.recommendation.timeframe}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="text-center">
                    <h4 className="font-bold text-lg mb-2 text-red-600">🛡️ STOP LOSS</h4>
                    <div className="text-2xl font-bold text-red-600">{formatPrice(analysis.recommendation.stopLoss)}</div>
                    <div className="text-sm text-red-500">
                      ({(((analysis.recommendation.stopLoss - analysis.recommendation.entryPrice) / analysis.recommendation.entryPrice) * 100).toFixed(1)}%)
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-bold text-lg mb-3">💰 TAKE PROFIT LEVELS:</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {analysis.recommendation.takeProfits.map((tp: number, index: number) => (
                    <div key={index} className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="font-bold text-green-600">TP{index + 1}</div>
                      <div className="font-bold">{formatPrice(tp)}</div>
                      <div className="text-xs text-green-600">
                        +{(((tp - analysis.recommendation.entryPrice) / analysis.recommendation.entryPrice) * 100).toFixed(1)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-bold text-lg mb-3">🧠 AI REDENEN (gebaseerd op 70+ bronnen):</h4>
                <div className="space-y-2">
                  {analysis.recommendation.reasoning.map((reason: string, index: number) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                      <span className="text-2xl">{index + 1}</span>
                      <span className="font-medium">{reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Market Intelligence */}
            <div className="p-6 bg-purple-50 dark:bg-purple-900/20 rounded-lg border-2 border-purple-200 dark:border-purple-800">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-purple-600">
                <Brain className="h-6 w-6" />
                🧠 MARKT INTELLIGENTIE
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <span className="font-bold">📊 Sentiment:</span>
                    <p className="text-sm">{analysis.marketIntelligence.sentiment}</p>
                  </div>
                  <div>
                    <span className="font-bold">⚡ Momentum:</span>
                    <p className="text-sm">{analysis.marketIntelligence.momentum}</p>
                  </div>
                  <div>
                    <span className="font-bold">🏦 Institutionele Flow:</span>
                    <p className="text-sm">{analysis.marketIntelligence.institutionalFlow}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <span className="font-bold">👥 Retail Sentiment:</span>
                    <p className="text-sm">{analysis.marketIntelligence.retailSentiment}</p>
                  </div>
                  <div>
                    <span className="font-bold">📈 Technical Setup:</span>
                    <p className="text-sm">{analysis.marketIntelligence.technicalSetup}</p>
                  </div>
                  <div>
                    <span className="font-bold">🏗️ Fundamental Health:</span>
                    <p className="text-sm">{analysis.marketIntelligence.fundamentalHealth}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Assessment */}
            <div className="p-6 bg-red-50 dark:bg-red-900/20 rounded-lg border-2 border-red-200 dark:border-red-800">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-red-600">
                <Shield className="h-6 w-6" />
                🛡️ RISICO BEOORDELING
              </h3>
              
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold">Risico Niveau:</span>
                  <Badge className={`${getRiskColor(analysis.riskAssessment.level)} bg-white border-2`}>
                    {analysis.riskAssessment.level.replace('_', ' ')}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-bold text-red-600 mb-2">⚠️ RISICOFACTOREN:</h4>
                  <ul className="space-y-1 text-sm">
                    {analysis.riskAssessment.factors.map((factor: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-bold text-green-600 mb-2">🛡️ RISICO MITIGATIE:</h4>
                  <ul className="space-y-1 text-sm">
                    {analysis.riskAssessment.mitigation.map((mitigation: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">•</span>
                        <span>{mitigation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Price Targets */}
            <div className="p-6 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200 dark:border-green-800">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-green-600">
                <Target className="h-6 w-6" />
                🎯 PRIJSDOELEN
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <h4 className="font-bold text-green-700 dark:text-green-400">🛡️ CONSERVATIEF</h4>
                  <div className="text-2xl font-bold">{formatPrice(analysis.priceTargets.conservative)}</div>
                  <div className="text-sm text-green-600">
                    +{(((analysis.priceTargets.conservative - currentPrice) / currentPrice) * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600 mt-1">{analysis.priceTargets.timeframes[0]}</div>
                </div>
                
                <div className="text-center p-4 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <h4 className="font-bold text-blue-700 dark:text-blue-400">📊 REALISTISCH</h4>
                  <div className="text-2xl font-bold">{formatPrice(analysis.priceTargets.realistic)}</div>
                  <div className="text-sm text-blue-600">
                    +{(((analysis.priceTargets.realistic - currentPrice) / currentPrice) * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600 mt-1">{analysis.priceTargets.timeframes[1]}</div>
                </div>
                
                <div className="text-center p-4 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <h4 className="font-bold text-purple-700 dark:text-purple-400">🚀 OPTIMISTISCH</h4>
                  <div className="text-2xl font-bold">{formatPrice(analysis.priceTargets.optimistic)}</div>
                  <div className="text-sm text-purple-600">
                    +{(((analysis.priceTargets.optimistic - currentPrice) / currentPrice) * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600 mt-1">{analysis.priceTargets.timeframes[2]}</div>
                </div>
              </div>
            </div>

            {/* Competitor Analysis */}
            <div className="p-6 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-2 border-orange-200 dark:border-orange-800">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-orange-600">
                <BarChart3 className="h-6 w-6" />
                🏁 CONCURRENTIE ANALYSE
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-bold text-orange-600 mb-2">🎯 MARKTPOSITIE:</h4>
                  <p className="text-sm mb-3">{analysis.competitorAnalysis.marketPosition}</p>
                  
                  <h4 className="font-bold text-green-600 mb-2">✅ VOORDELEN:</h4>
                  <ul className="space-y-1 text-sm">
                    {analysis.competitorAnalysis.advantages.map((advantage: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">•</span>
                        <span>{advantage}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-bold text-blue-600 mb-2">🏆 VERGELIJKBARE PROJECTEN:</h4>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {analysis.competitorAnalysis.similarProjects.map((project: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {project}
                      </Badge>
                    ))}
                  </div>
                  
                  <h4 className="font-bold text-red-600 mb-2">⚠️ BEDREIGINGEN:</h4>
                  <ul className="space-y-1 text-sm">
                    {analysis.competitorAnalysis.threats.map((threat: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>{threat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Final Summary */}
            <div className="p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg border-4 border-green-200 dark:border-green-800">
              <h3 className="text-2xl font-bold text-center mb-4 text-green-600">
                🏆 ULTIMATE CONCLUSIE
              </h3>
              <div className="text-center text-lg">
                <p className="mb-4">
                  Gebaseerd op analyse van <span className="font-bold text-purple-600">{analysis.dataSourcesScanned.totalSources} databronnen</span> 
                  en <span className="font-bold text-blue-600">{analysis.dataSourcesScanned.webSearchResults} web resultaten</span>:
                </p>
                <div className="text-3xl font-bold mb-2">
                  🎯 {analysis.recommendation.action.replace('_', ' ')} {symbol}
                </div>
                <div className="text-xl">
                  met <span className="font-bold text-green-600">{analysis.confidence}% vertrouwen</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}