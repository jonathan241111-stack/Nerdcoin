import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-svg-charts';
import * as shape from 'd3-shape';
import { TrendingUp, TrendingDown, Activity, RefreshCw } from 'lucide-react-native';
import { useCrypto } from '../../context/CryptoContext';

const { width: screenWidth } = Dimensions.get('window');

export default function TradingView({ navigation }: any) {
  const { cryptoSymbol, setCryptoSymbol } = useCrypto();
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [priceChange, setPriceChange] = useState<number>(0);
  const [chartData, setChartData] = useState<number[]>([]);
  const [rsi, setRsi] = useState<number>(50);
  const [investment, setInvestment] = useState('100');
  const [isLoading, setIsLoading] = useState(false);

  // Mock data generator
  const generateMockData = () => {
    const basePrice = cryptoSymbol === 'BTC' ? 45000 : 
                     cryptoSymbol === 'ETH' ? 3000 : 
                     cryptoSymbol === 'SOL' ? 100 : 1000;
    
    const prices = [];
    let price = basePrice;
    
    for (let i = 0; i < 20; i++) {
      const change = (Math.random() - 0.5) * 0.02; // ±1% change
      price = price * (1 + change);
      prices.push(price);
    }
    
    return prices;
  };

  const calculateRSI = (prices: number[]): number => {
    if (prices.length < 14) return 50;
    
    const changes = prices.slice(1).map((price, i) => price - prices[i]);
    const gains = changes.map(change => change > 0 ? change : 0);
    const losses = changes.map(change => change < 0 ? -change : 0);

    const avgGain = gains.slice(-14).reduce((a, b) => a + b, 0) / 14;
    const avgLoss = losses.slice(-14).reduce((a, b) => a + b, 0) / 14;

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  };

  const fetchData = async () => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockPrices = generateMockData();
    setChartData(mockPrices);
    
    const latestPrice = mockPrices[mockPrices.length - 1];
    const firstPrice = mockPrices[0];
    
    setCurrentPrice(latestPrice);
    setPriceChange(((latestPrice - firstPrice) / firstPrice) * 100);
    setRsi(calculateRSI(mockPrices));
    
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [cryptoSymbol]);

  const getRSIColor = (rsiValue: number) => {
    if (rsiValue >= 70) return '#EF4444';
    if (rsiValue <= 30) return '#10B981';
    return '#3B82F6';
  };

  const getRSIMessage = (rsiValue: number) => {
    if (rsiValue >= 80) return '⚠️ EXTREME OVERBOUGHT';
    if (rsiValue >= 70) return '⚠️ OVERBOUGHT';
    if (rsiValue <= 20) return '🔥 EXTREME OVERSOLD';
    if (rsiValue <= 30) return '💡 OVERSOLD';
    return '✅ Neutrale zone';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📈 Crypto Trading</Text>
          <TouchableOpacity onPress={fetchData} disabled={isLoading}>
            <RefreshCw 
              size={24} 
              color="#FFFFFF" 
              style={isLoading ? { opacity: 0.5 } : {}} 
            />
          </TouchableOpacity>
        </View>

        {/* Price Display */}
        <View style={styles.priceContainer}>
          <Text style={styles.cryptoSymbol}>{cryptoSymbol}</Text>
          <Text style={styles.currentPrice}>€{currentPrice.toLocaleString('nl-NL', { maximumFractionDigits: 2 })}</Text>
          <View style={styles.changeContainer}>
            {priceChange >= 0 ? (
              <TrendingUp size={20} color="#10B981" />
            ) : (
              <TrendingDown size={20} color="#EF4444" />
            )}
            <Text style={[
              styles.priceChange,
              { color: priceChange >= 0 ? '#10B981' : '#EF4444' }
            ]}>
              {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
            </Text>
          </View>
        </View>

        {/* Crypto Selector */}
        <View style={styles.selectorContainer}>
          <Text style={styles.selectorLabel}>Crypto Symbool:</Text>
          <View style={styles.cryptoButtons}>
            {['BTC', 'ETH', 'SOL', 'ADA'].map((symbol) => (
              <TouchableOpacity
                key={symbol}
                style={[
                  styles.cryptoButton,
                  cryptoSymbol === symbol && styles.cryptoButtonActive
                ]}
                onPress={() => setCryptoSymbol(symbol)}
              >
                <Text style={[
                  styles.cryptoButtonText,
                  cryptoSymbol === symbol && styles.cryptoButtonTextActive
                ]}>
                  {symbol}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.cryptoInput}
            value={cryptoSymbol}
            onChangeText={setCryptoSymbol}
            placeholder="Of typ een andere..."
            autoCapitalize="characters"
          />
        </View>

        {/* Chart */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Prijsgrafiek (20 datapunten)</Text>
          {chartData.length > 0 ? (
            <LineChart
              style={styles.chart}
              data={chartData}
              curve={shape.curveNatural}
              svg={{ stroke: '#3B82F6', strokeWidth: 3 }}
              contentInset={{ top: 20, bottom: 20, left: 10, right: 10 }}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>Laden van data...</Text>
            </View>
          )}
        </View>

        {/* RSI Indicator */}
        <View style={styles.rsiContainer}>
          <View style={styles.rsiHeader}>
            <Activity size={20} color={getRSIColor(rsi)} />
            <Text style={styles.rsiTitle}>RSI: {rsi.toFixed(1)}</Text>
          </View>
          <View style={styles.rsiBar}>
            <View 
              style={[
                styles.rsiProgress,
                { 
                  width: `${rsi}%`,
                  backgroundColor: getRSIColor(rsi)
                }
              ]} 
            />
          </View>
          <Text style={[styles.rsiMessage, { color: getRSIColor(rsi) }]}>
            {getRSIMessage(rsi)}
          </Text>
          <Text style={styles.rsiDescription}>
            RSI meet overbought/oversold condities. Waarden boven 70 zijn overbought, onder 30 oversold.
          </Text>
        </View>

        {/* Investment Calculator */}
        <View style={styles.investmentContainer}>
          <Text style={styles.investmentTitle}>💰 Investering Calculator</Text>
          <View style={styles.investmentRow}>
            <Text style={styles.investmentLabel}>Bedrag (€):</Text>
            <TextInput
              style={styles.investmentInput}
              value={investment}
              onChangeText={setInvestment}
              keyboardType="numeric"
              placeholder="100"
            />
          </View>
          <View style={styles.calculationResult}>
            <Text style={styles.resultLabel}>Je krijgt:</Text>
            <Text style={styles.resultValue}>
              {currentPrice > 0 ? (parseFloat(investment) / currentPrice).toFixed(6) : '0'} {cryptoSymbol}
            </Text>
          </View>
          <View style={styles.calculationResult}>
            <Text style={styles.resultLabel}>Waarde bij +10%:</Text>
            <Text style={styles.resultValue}>
              €{(parseFloat(investment) * 1.1).toFixed(2)}
            </Text>
          </View>
          <View style={styles.calculationResult}>
            <Text style={styles.resultLabel}>Waarde bij -10%:</Text>
            <Text style={styles.resultValue}>
              €{(parseFloat(investment) * 0.9).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Market Info */}
        <View style={styles.marketInfoContainer}>
          <Text style={styles.marketInfoTitle}>📊 Markt Informatie</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>24u Volume:</Text>
            <Text style={styles.infoValue}>€2.1B</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Marktcap:</Text>
            <Text style={styles.infoValue}>€850B</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Circulatie:</Text>
            <Text style={styles.infoValue}>19.8M {cryptoSymbol}</Text>
          </View>
        </View>

        {/* Trading Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>💡 Trading Tips</Text>
          <Text style={styles.tipText}>
            • Gebruik altijd stop-loss orders{'\n'}
            • Diversifieer je portfolio{'\n'}
            • Investeer alleen wat je kunt missen{'\n'}
            • DYOR (Do Your Own Research){'\n'}
            • Emoties buiten trading houden
          </Text>
        </View>

        {/* Analysis Button */}
        <TouchableOpacity 
          style={styles.analysisButton}
          onPress={() => navigation.navigate('Analysis')}
        >
          <Text style={styles.analysisButtonText}>Bekijk Uitgebreide Analyse</Text>
        </TouchableOpacity>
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
    backgroundColor: '#1E40AF',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  priceContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  cryptoSymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  currentPrice: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priceChange: {
    fontSize: 18,
    fontWeight: '600',
  },
  selectorContainer: {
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
  selectorLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  cryptoButtons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  cryptoButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  cryptoButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  cryptoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  cryptoButtonTextActive: {
    color: '#FFFFFF',
  },
  cryptoInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
  },
  chartContainer: {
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
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
    textAlign: 'center',
  },
  chart: {
    height: 200,
    width: '100%',
  },
  noDataContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#6B7280',
  },
  rsiContainer: {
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
  rsiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  rsiTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  rsiBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginBottom: 8,
  },
  rsiProgress: {
    height: '100%',
    borderRadius: 4,
  },
  rsiMessage: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  rsiDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  investmentContainer: {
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
  investmentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  investmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  investmentLabel: {
    fontSize: 16,
    color: '#374151',
    marginRight: 12,
    flex: 1,
  },
  investmentInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 8,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
    flex: 1,
    textAlign: 'right',
  },
  calculationResult: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  resultLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  resultValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  marketInfoContainer: {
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
  marketInfoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  tipsContainer: {
    backgroundColor: '#FEF3C7',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
  analysisButton: {
    backgroundColor: '#3B82F6',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 32,
  },
  analysisButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});