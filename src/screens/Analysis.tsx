import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart3, TrendingUp, AlertTriangle, Brain } from 'lucide-react-native';
import { useCrypto } from '../../context/CryptoContext';

export default function Analysis() {
  const { selectedMarket } = useCrypto();
  const [selectedAnalysis, setSelectedAnalysis] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string>('');

  const analysisTypes = [
    {
      id: 'technical',
      title: '📊 Technische Analyse',
      description: 'RSI, MACD, Bollinger Bands en andere technische indicatoren',
      icon: <BarChart3 size={24} color="#3B82F6" />,
      color: '#3B82F6',
    },
    {
      id: 'trend',
      title: '📈 Trend Analyse',
      description: 'Markttrends, momentum en bewegingspatronen',
      icon: <TrendingUp size={24} color="#10B981" />,
      color: '#10B981',
    },
    {
      id: 'risk',
      title: '⚠️ Risico Analyse',
      description: 'Volatiliteit, risicofactoren en portfolio management',
      icon: <AlertTriangle size={24} color="#F59E0B" />,
      color: '#F59E0B',
    },
    {
      id: 'prediction',
      title: '🔮 Voorspelling',
      description: 'AI-gedreven prijsvoorspellingen en marktscenarios',
      icon: <Brain size={24} color="#8B5CF6" />,
      color: '#8B5CF6',
    },
  ];

  const generateAnalysis = async (type: string) => {
    setIsGenerating(true);
    setSelectedAnalysis(type);
    
    // Simulate analysis generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const mockAnalyses = {
      technical: `📊 TECHNISCHE ANALYSE - BTC/EUR

RSI (14): 65.2
• Neutrale zone, lichte bullish bias
• Nog ruimte voor stijging tot overbought (70)

MACD:
• Signal: Positieve crossover gedetecteerd
• Histogram: Groeiende bullish momentum
• Trend: Korte termijn opwaarts

Bollinger Bands:
• Prijs handelt in midden van de banden
• Volatiliteit: Gemiddeld niveau
• Breakout potentieel: Naar boven

Support & Resistance:
• Support: €42,500 (sterk niveau)
• Resistance: €46,800 (te doorbreken)
• Next target: €48,200

Volume Analyse:
• 24u volume: Boven gemiddelde
• Buying pressure: Matig positief
• Distributie: Geen tekenen van dumping

CONCLUSIE: Technisch beeld is positief met ruimte voor verdere stijging.`,

      trend: `📈 TREND ANALYSE - BTC/EUR

Primaire Trend (3 maanden):
• Richting: Opwaarts
• Sterkte: Matig tot sterk
• Fase: Vroege bullish fase

Secundaire Trend (1 maand):
• Consolidatie na recente stijging
• Hogere lows patroon intact
• Breakout verwacht binnen 1-2 weken

Korte Termijn (1 week):
• Zijwaartse beweging
• Accumulation zone
• Kopers domineren bij dips

Momentum Indicatoren:
• ADX: 28 (trend wordt sterker)
• Stochastic: 58 (neutrale zone)
• Williams %R: -35 (licht oversold)

Fibonacci Levels:
• 23.6%: €43,200 (support)
• 38.2%: €44,800 (current area)
• 61.8%: €47,500 (target)

CONCLUSIE: Trend blijft intact, verwacht voortzetting naar €47,500.`,

      risk: `⚠️ RISICO ANALYSE - BTC/EUR

Volatiliteit Metrics:
• 30-dag volatiliteit: 3.2% (gemiddeld)
• VIX crypto: 45 (verhoogd maar niet extreem)
• Beta vs markt: 1.15

Risicofactoren:
🔴 HOOG RISICO:
• Regulatoire onzekerheid EU/US
• Macro-economische headwinds
• Liquiditeit concerns bij stress

🟡 GEMIDDELD RISICO:
• Mining hash rate fluctuaties
• Whale wallet bewegingen
• Seizoenspatronen (Q1 historisch zwak)

🟢 LAAG RISICO:
• Technische ondersteuning sterk
• Institutionele adoptie groeit
• Network fundamentals gezond

Portfolio Aanbevelingen:
• Max allocatie: 5-10% van portfolio
• Stop-loss: €41,500 (-8%)
• Take-profit: €48,000 (+7%)
• Position sizing: Klein tot gemiddeld

Risk/Reward Ratio: 1:1.4 (acceptabel)

CONCLUSIE: Risico's zijn beheersbaar met juiste position sizing.`,

      prediction: `🔮 AI VOORSPELLING - BTC/EUR

Machine Learning Model Output:
• Confidence: 72%
• Timeframe: 30 dagen
• Model type: LSTM + Sentiment Analysis

Prijsvoorspellingen:
📅 1 Week: €45,200 (±2.1%)
📅 2 Weken: €46,800 (±3.5%)
📅 1 Maand: €48,500 (±5.2%)

Scenario Analyse:
🟢 BULLISH (35% kans):
• Target: €52,000
• Catalyst: ETF approval nieuws
• Timeline: 6-8 weken

🟡 BASE CASE (45% kans):
• Target: €47,000-49,000
• Normale markt progressie
• Timeline: 4-6 weken

🔴 BEARISH (20% kans):
• Target: €38,000-40,000
• Macro shock of regulatie
• Timeline: 2-4 weken

Sentiment Indicators:
• Fear & Greed Index: 58 (Greed)
• Social sentiment: +0.3 (licht positief)
• Whale activity: Accumulation

Key Levels to Watch:
• Breakout: €46,800
• Breakdown: €42,500

CONCLUSIE: Model voorspelt voorzichtig optimistische uitkomst.`
    };
    
    setAnalysisResult(mockAnalyses[type as keyof typeof mockAnalyses] || 'Analyse niet beschikbaar');
    setIsGenerating(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🔍 Markt Analyse</Text>
          <Text style={styles.headerSubtitle}>Kies je analyse type</Text>
        </View>

        {/* Analysis Options */}
        <View style={styles.optionsContainer}>
          {analysisTypes.map((analysis) => (
            <TouchableOpacity
              key={analysis.id}
              style={[
                styles.analysisOption,
                selectedAnalysis === analysis.id && styles.selectedOption
              ]}
              onPress={() => generateAnalysis(analysis.id)}
              disabled={isGenerating}
            >
              <View style={styles.optionHeader}>
                {analysis.icon}
                <Text style={styles.optionTitle}>{analysis.title}</Text>
              </View>
              <Text style={styles.optionDescription}>{analysis.description}</Text>
              {selectedAnalysis === analysis.id && isGenerating && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={analysis.color} />
                  <Text style={styles.loadingText}>Analyseren...</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Analysis Result */}
        {analysisResult && !isGenerating && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>Analyse Resultaat</Text>
            <ScrollView style={styles.resultScroll} nestedScrollEnabled>
              <Text style={styles.resultText}>{analysisResult}</Text>
            </ScrollView>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>📊 Snelle Statistieken</Text>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>24u Volume:</Text>
            <Text style={styles.statValue}>€2.1B</Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Markt Dominantie:</Text>
            <Text style={styles.statValue}>52.3%</Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Fear & Greed:</Text>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>58 (Greed)</Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>RSI (14d):</Text>
            <Text style={[styles.statValue, { color: '#3B82F6' }]}>65.2</Text>
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimerTitle}>⚠️ Belangrijke Disclaimer</Text>
          <Text style={styles.disclaimerText}>
            Deze analyses zijn gegenereerd voor educatieve doeleinden en vormen geen financieel advies. 
            Cryptocurrency handel is zeer risicovol. Investeer alleen wat je kunt missen en doe altijd 
            je eigen onderzoek (DYOR) voordat je handelsbeslissingen neemt.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#7C3AED',
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E5E7EB',
  },
  optionsContainer: {
    margin: 16,
  },
  analysisOption: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    borderColor: '#3B82F6',
    backgroundColor: '#F0F9FF',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    flex: 1,
  },
  optionDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  resultContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  resultScroll: {
    maxHeight: 400,
    padding: 16,
  },
  resultText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    fontFamily: 'monospace',
  },
  statsContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  disclaimerContainer: {
    backgroundColor: '#FEF2F2',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: 32,
  },
  disclaimerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
    marginBottom: 8,
  },
  disclaimerText: {
    fontSize: 14,
    color: '#DC2626',
    lineHeight: 20,
  },
});