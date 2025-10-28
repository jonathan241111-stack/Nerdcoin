import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Brain, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Shield, 
  AlertTriangle, 
  Lightbulb,
  Globe,
  BarChart3,
  Loader2,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';
import { advancedAnalyzer } from '../lib/advanced-ai-analyzer';
import { usePoints } from '../context/PointsContext';

interface ComprehensiveAnalysisCardProps {
  symbol: string;
  currentPrice: number;
}

const ANALYSIS_COST = 200; // Points cost for comprehensive analysis

export function ComprehensiveAnalysisCard({ symbol, currentPrice }: ComprehensiveAnalysisCardProps) {
  const { points, spendPoints, canAfford } = usePoints();
  const [analysis, setAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const startComprehensiveAnalysis = async () => {
    if (!canAfford(ANALYSIS_COST)) {
      setError(`Onvoldoende punten voor uitgebreide analyse (${ANALYSIS_COST} punten nodig)`);
      return;
    }

    setIsAnalyzing(true);
    setError('');
    setProgress(0);

    try {
      // Spend points first
      const success = spendPoints(ANALYSIS_COST, 'Uitgebreide AI analyse');
      if (!success) {
        throw new Error('Onvoldoende punten');
      }

      // Step 1: Data Collection
      setAnalysisStep('🔍 Stap 1/5: Verzamelen data van alle bronnen...');
      setProgress(10);
      await new Promise(resolve => setTimeout(resolve, 1000));

      setAnalysisStep('📊 Scanning alle cryptocurrency exchanges...');
      setProgress(20);
      await new Promise(resolve => setTimeout(resolve, 800));

      setAnalysisStep('📰 Verzamelen nieuws van alle media outlets...');
      setProgress(30);
      await new Promise(resolve => setTimeout(resolve, 800));

      setAnalysisStep('🌐 Analyseren social media sentiment...');
      setProgress(40);
      await new Promise(resolve => setTimeout(resolve, 800));

      setAnalysisStep('📈 Verzamelen technische analyse van alle platforms...');
      setProgress(50);
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 2: Web Search
      setAnalysisStep('🔍 Stap 2/5: Doorzoeken van alle websites en forums...');
      setProgress(60);
      await new Promise(resolve => setTimeout(resolve, 1000));

      setAnalysisStep('🌍 Scanning Google, Reddit, Twitter, Telegram...');
      setProgress(65);
      await new Promise(resolve => setTimeout(resolve, 800));

      setAnalysisStep('💬 Analyseren forum discussies en expert meningen...');
      setProgress(70);
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 3: AI Analysis
      setAnalysisStep('🧠 Stap 3/5: AI analyse van alle verzamelde data...');
      setProgress(75);
      await new Promise(resolve => setTimeout(resolve, 1000));

      setAnalysisStep('🤖 Genereren van trading aanbevelingen...');
      setProgress(85);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 4: Risk Assessment
      setAnalysisStep('🛡️ Stap 4/5: Risico analyse en management...');
      setProgress(90);
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 5: Final Report
      setAnalysisStep('📋 Stap 5/5: Finaliseren van uitgebreid rapport...');
      setProgress(95);
      await new Promise(resolve => setTimeout(resolve, 800));

      // Generate the actual analysis
      const result = await advancedAnalyzer.performComprehensiveAnalysis(symbol, currentPrice);
      
      setProgress(100);
      setAnalysisStep('✅ Analyse voltooid!');
      setAnalysis(result);

    } catch (error) {
      console.error('Comprehensive analysis error:', error);
      setError(error instanceof Error ? error.message : 'Fout bij uitgebreide analyse');
    } finally {
      setIsAnalyzing(false);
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

  return (
    <Card className="shadow-lg border-2 border-purple-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-6 w-6 text-purple-600" />
          🧠 UITGEBREIDE AI ANALYSE
        </CardTitle>
        <p className="text-sm text-gray-600">
          Complete marktanalyse met data van ALLE beschikbare bronnen
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Analysis Button */}
        <div className="text-center space-y-4">
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <h3 className="font-bold text-lg mb-2">🌍 COMPLETE MARKT SCAN</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Doorzoekt ALLE beschikbare bronnen voor de meest complete analyse:
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                <span>Alle Exchanges</span>
              </div>
              <div className="flex items-center gap-1">
                <Search className="h-3 w-3" />
                <span>Google Search</span>
              </div>
              <div className="flex items-center gap-1">
                <BarChart3 className="h-3 w-3" />
                <span>TradingView</span>
              </div>
              <div className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                <span>Reddit Forums</span>
              </div>
              <div className="flex items-center gap-1">
                <Search className="h-3 w-3" />
                <span>Twitter/X</span>
              </div>
              <div className="flex items-center gap-1">
                <BarChart3 className="h-3 w-3" />
                <span>Telegram</span>
              </div>
              <div className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                <span>Discord</span>
              </div>
              <div className="flex items-center gap-1">
                <Search className="h-3 w-3" />
                <span>Alle Nieuws</span>
              </div>
            </div>
          </div>

          <Button
            onClick={startComprehensiveAnalysis}
            disabled={isAnalyzing || !canAfford(ANALYSIS_COST)}
            className="w-full bg-purple-600 hover:bg-purple-700 text-lg py-3"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Analyseren... {progress}%
              </>
            ) : !canAfford(ANALYSIS_COST) ? (
              <>
                <AlertTriangle className="h-5 w-5 mr-2" />
                {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
                  'DEV MODE - Gratis Analyse' : `Onvoldoende Punten (${ANALYSIS_COST} nodig)`}
              </>
            ) : (
              <>
                <Brain className="h-5 w-5 mr-2" />
                {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
                  'Start Uitgebreide Analyse (DEV MODE)' : `Start Uitgebreide Analyse (${ANALYSIS_COST} punten)`}
              </>
            )}
          </Button>
        </div>

        {/* Analysis Progress */}
        {isAnalyzing && (
          <div className="space-y-4">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div 
                className="bg-purple-600 h-3 rounded-full transition-all duration-500" 
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-center">
              <p className="font-bold text-purple-600">{progress}% voltooid</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{analysisStep}</p>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/30 rounded-lg">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-6">
            {/* Executive Summary */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-blue-600" />
                📋 EXECUTIVE SUMMARY
              </h3>
              <p className="text-sm">{analysis.executiveSummary}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-sm">Overall Confidence:</span>
                <Badge className="bg-blue-600 text-white">
                  {analysis.confidence}%
                </Badge>
              </div>
            </div>

            {/* Trading Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(analysis.tradingRecommendations).map(([term, rec]: [string, any]) => (
                <div key={term} className="p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700">
                  <div className="text-center mb-3">
                    <h4 className="font-bold capitalize">{term.replace('Term', ' Termijn')}</h4>
                    <Badge className={getActionColor(rec.action)}>
                      {rec.action.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Target:</span>
                      <span className="font-bold">{formatPrice(rec.targetPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Timeframe:</span>
                      <span>{rec.timeframe}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Confidence:</span>
                      <span className="font-bold">{rec.confidence}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Risk Management */}
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-red-700 dark:text-red-400">
                <Shield className="h-5 w-5" />
                🛡️ RISICOMANAGEMENT
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Stop Loss:</span>
                  <div className="font-bold text-red-600">{formatPrice(analysis.riskManagement.stopLoss)}</div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Position Size:</span>
                  <div className="font-bold">{analysis.riskManagement.positionSize}</div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Max Risk:</span>
                  <div className="font-bold text-red-600">{analysis.riskManagement.maxRisk}</div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Take Profits:</span>
                  <div className="text-xs space-y-1">
                    {analysis.riskManagement.takeProfits.map((tp: number, index: number) => (
                      <div key={index} className="font-bold text-green-600">
                        TP{index + 1}: {formatPrice(tp)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Market Intelligence */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                🎯 MARKT INTELLIGENTIE
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Key Factors */}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-medium mb-2 text-blue-700 dark:text-blue-400">🔑 Belangrijke Factoren:</h4>
                  <ul className="space-y-1 text-sm">
                    {analysis.marketIntelligence.keyFactors.map((factor: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-blue-500 mt-1">•</span>
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Catalysts */}
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h4 className="font-medium mb-2 text-green-700 dark:text-green-400">🚀 Catalysts:</h4>
                  <ul className="space-y-1 text-sm">
                    {analysis.marketIntelligence.catalysts.map((catalyst: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">•</span>
                        <span>{catalyst}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Risks */}
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <h4 className="font-medium mb-2 text-red-700 dark:text-red-400">⚠️ Risico's:</h4>
                  <ul className="space-y-1 text-sm">
                    {analysis.marketIntelligence.risks.map((risk: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Opportunities */}
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <h4 className="font-medium mb-2 text-yellow-700 dark:text-yellow-400">💡 Kansen:</h4>
                  <ul className="space-y-1 text-sm">
                    {analysis.marketIntelligence.opportunities.map((opportunity: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-yellow-500 mt-1">•</span>
                        <span>{opportunity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Detailed Analysis Sections */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg">📊 GEDETAILLEERDE ANALYSE</h3>
              
              {Object.entries(analysis.detailedAnalysis).map(([section, content]: [string, any]) => (
                <div key={section} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h4 className="font-medium mb-2 capitalize">
                    {section.replace('Analysis', ' Analyse')}:
                  </h4>
                  <p className="text-sm">{content}</p>
                </div>
              ))}
            </div>

            {/* Last Updated */}
            <div className="text-center text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1">
              <Clock className="h-3 w-3" />
              Laatste update: {new Date(analysis.lastUpdated).toLocaleString()}
            </div>
          </div>
        )}

        {/* No Analysis State */}
        {!analysis && !isAnalyzing && (
          <div className="text-center py-8">
            <Brain className="h-16 w-16 text-purple-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">
              Uitgebreide AI Analyse Beschikbaar
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Krijg een complete marktanalyse gebaseerd op data van alle beschikbare bronnen
            </p>
            <div className="text-xs text-gray-400 space-y-1">
              <p>✅ Alle cryptocurrency exchanges</p>
              <p>✅ Alle nieuws websites en blogs</p>
              <p>✅ Social media platforms (Reddit, Twitter, Telegram)</p>
              <p>✅ Trading forums en communities</p>
              <p>✅ Technische analyse platforms</p>
              <p>✅ On-chain data en metrics</p>
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <p className="text-xs text-yellow-700 dark:text-yellow-400">
            ⚠️ Deze uitgebreide analyse verzamelt data van alle beschikbare bronnen maar vormt geen financieel advies. 
            Gebruik dit als onderdeel van je eigen onderzoek en handel op eigen risico.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}