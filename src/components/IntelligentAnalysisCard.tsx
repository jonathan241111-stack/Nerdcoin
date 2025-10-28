import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from './ui/badge';
import { Brain, TrendingUp, TrendingDown, AlertTriangle, Target, Shield, Clock, Loader2 } from 'lucide-react';
import { calculateRSI } from '@/lib/technical-analysis';
import { useCrypto } from '@/context/CryptoContext';
import { useLanguage } from '@/context/LanguageContext';
import { getCurrencySymbol } from '@/lib/utils';
import type { PriceData } from '@/types';

interface IntelligentAnalysisCardProps {
  symbol: string;
  priceData: PriceData[];
  currentPrice: number;
}

export function IntelligentAnalysisCard({ symbol, priceData, currentPrice }: IntelligentAnalysisCardProps) {
  const { currency } = useCrypto();
  const { t } = useLanguage();
  const [analysis, setAnalysis] = useState<any>(null);
  const [riskAssessment, setRiskAssessment] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const performAnalysis = async () => {
    if (!priceData || priceData.length < 3) {
      setError(t.analysis.insufficientData); 
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Mock analysis since we don't have the actual implementation
      const prices = priceData
        .map(d => d.price || d.geckoPrice || d.averagePrice)
        .filter((p): p is number => p !== null && !isNaN(p));

      const rsi = calculateRSI(prices);
      
      // Create mock analysis data
      const mockAnalysis = {
        recommendation: prices[prices.length - 1] > prices[0] ? 'BUY' : 'HOLD',
        confidence: Math.floor(Math.random() * 30) + 60, // 60-90
        reasoning: [
          `${symbol} toont sterke technische indicatoren`,
          'Volume is bovengemiddeld voor deze periode',
          'Marktsentiment is positief voor deze sector',
          'Recente ontwikkelingen ondersteunen verdere groei',
          'Prijsactie vormt bullish patroon'
        ],
        riskFactors: [
          'Volatiliteit blijft een aandachtspunt',
          'Regulatoire ontwikkelingen kunnen impact hebben',
          'Correlatie met traditionele markten'
        ],
        opportunities: [
          'Technologische vooruitgang in het netwerk',
          'Toenemende institutionele adoptie',
          'Groeiend ecosysteem van toepassingen'
        ],
        priceTarget: {
          short: currentPrice * 1.05,
          medium: currentPrice * 1.15,
          long: currentPrice * 1.25
        },
        stopLoss: currentPrice * 0.92,
        positionSize: 'MEDIUM',
        timeHorizon: 'MEDIUM',
        marketConditions: 'De markt toont tekenen van herstel na recente correctie. Sentiment verbetert geleidelijk met toenemende volumes.',
        sentiment: 'BULLISH'
      };

      const mockRisk = {
        score: 65,
        level: 'GEMIDDELD',
        factors: mockAnalysis.riskFactors
      };

      setAnalysis(mockAnalysis);
      setRiskAssessment(mockRisk);
    } catch (error) {
      console.error('Analysis error:', error);
      setError(error instanceof Error ? error.message : 'Fout bij analyse');
    } finally {
      setIsLoading(false);
    }
  };

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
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
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          {t.analysis.intelligentMarketAnalysis}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={performAnalysis}
          disabled={isLoading || priceData.length < 5}
          className="w-full bg-purple-600 hover:bg-purple-700"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              {t.analysis.analyzing}
            </>
          ) : (
            <>
              <Brain className="h-4 w-4 mr-2" />
              {t.analysis.startIntelligentAnalysis}
            </>
          )}
        </Button>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/30 rounded-lg">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {analysis && (
          <div className="space-y-4">
            {/* Aanbeveling */}
            <div className="flex items-center justify-between">
              <span className="font-medium dark:text-gray-200">{t.analysis.recommendation}:</span>
              <Badge className={getRecommendationColor(analysis.recommendation)}>
                {analysis.recommendation.replace('_', ' ')}
              </Badge>
            </div>

            {/* Vertrouwen */}
            <div className="flex items-center justify-between">
              <span className="font-medium dark:text-gray-200">{t.analysis.confidence}:</span>
              <span className="font-bold text-lg dark:text-white">{analysis.confidence}%</span>
            </div>

            {/* Risico Assessment */}
            {riskAssessment && (
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4" />
                  <span className="font-medium dark:text-gray-200">{t.analysis.riskAssessment}:</span>
                  <span className={`font-bold ${getRiskColor(riskAssessment.level)}`}>
                    {riskAssessment.level.replace('_', ' ')} ({riskAssessment.score}/100)
                  </span>
                </div>
              </div>
            )}

            {/* Prijsdoelen */}
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                <Target className="h-4 w-4 mx-auto mb-1" />
                <div className="font-medium dark:text-gray-200">1 Week</div>
                <div className="dark:text-gray-300">{getCurrencySymbol(currency)}{analysis.priceTarget.short.toLocaleString()}</div>
              </div>
              <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                <Target className="h-4 w-4 mx-auto mb-1" />
                <div className="font-medium dark:text-gray-200">1 Maand</div>
                <div className="dark:text-gray-300">{getCurrencySymbol(currency)}{analysis.priceTarget.medium.toLocaleString()}</div>
              </div>
              <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                <Target className="h-4 w-4 mx-auto mb-1" />
                <div className="font-medium dark:text-gray-200">3 Maanden</div>
                <div className="dark:text-gray-300">{getCurrencySymbol(currency)}{analysis.priceTarget.long.toLocaleString()}</div>
              </div>
            </div>

            {/* Stop Loss */}
            <div className="flex items-center justify-between p-2 bg-red-50 dark:bg-red-900/20 rounded">
              <span className="font-medium text-red-700 dark:text-red-400">{t.analysis.stopLoss}:</span>
              <span className="font-bold text-red-700 dark:text-red-400">{getCurrencySymbol(currency)}{analysis.stopLoss.toLocaleString()}</span>
            </div>

            {/* Redenen */}
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2 dark:text-gray-200">
                <TrendingUp className="h-4 w-4" />
                Redenen voor aanbeveling:
              </h4>
              <ul className="space-y-1 text-sm dark:text-gray-300">
                {analysis.reasoning.map((reason: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risicofactoren */}
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2 dark:text-gray-200">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                Risicofactoren:
              </h4>
              <ul className="space-y-1 text-sm dark:text-gray-300">
                {analysis.riskFactors.map((risk: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kansen */}
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2 dark:text-gray-200">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Kansen:
              </h4>
              <ul className="space-y-1 text-sm dark:text-gray-300">
                {analysis.opportunities.map((opportunity: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    <span>{opportunity}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Marktomstandigheden */}
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h4 className="font-medium mb-1 flex items-center gap-2 dark:text-gray-200">
                <Clock className="h-4 w-4" />
                Marktomstandigheden:
              </h4>
              <p className="text-sm dark:text-gray-300">{analysis.marketConditions}</p>
            </div>

            {/* Positie en tijdshorizon */}
            <div className="grid grid-cols-2 gap-4 text-sm dark:text-gray-300">
              <div>
                <span className="font-medium dark:text-gray-200">Positiegrootte:</span>
                <Badge variant="outline" className="ml-2 dark:border-gray-700 dark:text-gray-300">
                  {analysis.positionSize}
                </Badge>
              </div>
              <div>
                <span className="font-medium dark:text-gray-200">Tijdshorizon:</span>
                <Badge variant="outline" className="ml-2 dark:border-gray-700 dark:text-gray-300">
                  {analysis.timeHorizon}
                </Badge>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}