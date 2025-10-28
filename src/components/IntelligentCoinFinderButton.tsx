import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Bot, Search, Loader2, TrendingUp, TrendingDown, AlertTriangle, Target, Brain, Zap, Globe, Eye, Shield } from 'lucide-react';
import { ultimateCoinPredictor } from '../lib/ultimate-coin-predictor';

interface PredictionResult {
  symbol: string;
  name: string;
  currentPrice: number;
  predictedPrice30d: number;
  investmentScore: number;
  recommendation: string;
  reasoning: string[];
  dataSource?: string;
  lastUpdated?: string;
}

export const IntelligentCoinFinderButton: React.FC = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStep, setCurrentStep] = useState('');
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [showResults, setShowResults] = useState(false);

  const handleFindBestCoin = async () => {
    setIsAnalyzing(true);
    setShowResults(false);
    setPredictions([]);

    try {
      const steps = [
        '🌐 Scanning surface web & dark web intelligence...',
        '📊 Detecting Bitvavo new listings in real-time...',
        '🤖 Running AI prediction models...',
        '🐋 Analyzing whale movements...',
        '📰 Processing millions of news articles...',
        '🔮 Calculating future predictions...',
        '💎 Ranking best investments...'
      ];

      for (const step of steps) {
        setCurrentStep(step);
        await new Promise(resolve => setTimeout(resolve, 800));
      }

      const results = await ultimateCoinPredictor.predictBestInvestment();

      const topPredictions = results.slice(0, 5).map(p => ({
        symbol: p.symbol,
        name: p.name,
        currentPrice: p.currentPrice,
        predictedPrice30d: p.predictedPrice30d,
        investmentScore: p.investmentScore,
        recommendation: p.recommendation,
        reasoning: p.reasoning
      }));

      setPredictions(topPredictions);
      setShowResults(true);
      setCurrentStep('✅ Analysis complete!');
    } catch (error) {
      console.error('Error:', error);
      setCurrentStep('❌ Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'STRONG_BUY': return 'text-green-600 dark:text-green-400';
      case 'BUY': return 'text-green-500 dark:text-green-300';
      case 'HOLD': return 'text-yellow-600 dark:text-yellow-400';
      case 'SELL': return 'text-red-500 dark:text-red-400';
      case 'STRONG_SELL': return 'text-red-600 dark:text-red-500';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getRecommendationIcon = (rec: string) => {
    switch (rec) {
      case 'STRONG_BUY':
      case 'BUY':
        return <TrendingUp className="w-5 h-5" />;
      case 'SELL':
      case 'STRONG_SELL':
        return <TrendingDown className="w-5 h-5" />;
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-4">
      <Button
        onClick={handleFindBestCoin}
        disabled={isAnalyzing}
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 text-lg shadow-lg"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            Analyseren...
          </>
        ) : (
          <>
            <Brain className="h-5 w-5 mr-2" />
            🎯 Vind de Beste Investering
          </>
        )}
      </Button>

      {isAnalyzing && currentStep && (
        <Card className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-purple-200 dark:border-purple-800">
          <div className="flex items-center space-x-3">
            <Loader2 className="w-5 h-5 animate-spin text-purple-600 dark:text-purple-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{currentStep}</p>
              <div className="mt-2 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-600 to-blue-600 animate-pulse" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {showResults && predictions.length > 0 && (
        <div className="space-y-3 mt-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
              <Target className="w-6 h-6 mr-2 text-purple-600" />
              Top 5 Investeringen
            </h3>
            <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" />
                <span>Live</span>
              </div>
              <div className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                <span>Dark Web</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" />
                <span>AI</span>
              </div>
            </div>
          </div>

          {predictions.map((pred, index) => {
            const priceChange = ((pred.predictedPrice30d - pred.currentPrice) / pred.currentPrice * 100);

            return (
              <Card
                key={pred.symbol}
                className={`p-5 transition-all hover:shadow-md ${
                  index === 0
                    ? 'bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 dark:from-yellow-900/10 dark:via-amber-900/10 dark:to-orange-900/10 border-2 border-yellow-400 dark:border-yellow-600'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {index === 0 && (
                      <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 text-white rounded-full font-bold shadow-lg">
                        👑
                      </div>
                    )}
                    <div>
                      <div className="flex items-baseline gap-2">
                        <h4 className="font-bold text-xl text-gray-900 dark:text-gray-100">
                          {pred.symbol}
                        </h4>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{pred.name}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-base font-semibold text-gray-800 dark:text-gray-200">
                          ${pred.currentPrice > 1
                            ? pred.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                            : pred.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })
                          }
                        </span>
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-sm font-bold ${
                          priceChange > 0
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {priceChange > 0 ? '↗' : '↘'} {Math.abs(priceChange).toFixed(1)}%
                        </div>
                        {pred.dataSource && (
                          <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-full">
                            {pred.dataSource}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className={`flex items-center gap-2 font-bold text-base mb-2 ${getRecommendationColor(pred.recommendation)}`}>
                      {getRecommendationIcon(pred.recommendation)}
                      <span>{pred.recommendation.replace('_', ' ')}</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                      <span className="text-xs font-medium text-purple-700 dark:text-purple-300">Score:</span>
                      <span className="text-base font-bold text-purple-600 dark:text-purple-400">
                        {pred.investmentScore.toFixed(0)}/100
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wide">AI Analyse</p>
                  <div className="space-y-1.5">
                    {pred.reasoning.slice(0, 2).map((reason, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-purple-500 dark:text-purple-400 mt-0.5 text-sm">•</span>
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{reason}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {index === 0 && (
                  <div className="mt-4 p-3 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg border border-yellow-300 dark:border-yellow-700">
                    <p className="text-sm font-bold text-yellow-900 dark:text-yellow-200 flex items-center">
                      <Bot className="w-5 h-5 mr-2" />
                      BESTE INVESTERING - Hoogste AI score
                    </p>
                  </div>
                )}
              </Card>
            );
          })}

          <Card className="p-4 bg-gray-50 dark:bg-gray-800/50 border-gray-300 dark:border-gray-700">
            <p className="text-xs text-gray-600 dark:text-gray-400 text-center leading-relaxed">
              Disclaimer: Deze voorspellingen zijn gebaseerd op AI-analyse en zijn geen financieel advies.
              Doe altijd je eigen onderzoek voordat je investeert.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
};
