import { supabase, AIPrediction, AILearningMetrics } from './supabase';
import { fetchMarketData } from './api';

interface PerformanceMetrics {
  totalPredictions: number;
  correctPredictions: number;
  accuracyRate: number;
  avgConfidence: number;
  bestTimeframe: string;
  improvementSuggestions: string[];
}

export class SelfLearningEngine {
  private isLearning = false;
  private learningInterval: NodeJS.Timeout | null = null;

  async startContinuousLearning(intervalMinutes = 60) {
    if (this.isLearning) return;

    this.isLearning = true;
    console.log('🧠 Self-learning engine started');

    await this.evaluateAndLearn();

    this.learningInterval = setInterval(() => {
      this.evaluateAndLearn();
    }, intervalMinutes * 60 * 1000);
  }

  stop() {
    if (this.learningInterval) {
      clearInterval(this.learningInterval);
      this.learningInterval = null;
    }
    this.isLearning = false;
    console.log('⏹️ Self-learning engine stopped');
  }

  async evaluateAndLearn() {
    console.log('🔍 Evaluating predictions and learning...');

    try {
      await this.evaluatePendingPredictions();

      const metrics = await this.calculatePerformanceMetrics();

      await this.saveMetricsToDatabase(metrics);

      const improvements = await this.generateImprovements(metrics);

      await this.applyImprovements(improvements);

      console.log(`✅ Learning cycle complete. Accuracy: ${metrics.accuracyRate.toFixed(1)}%`);

    } catch (error) {
      console.error('❌ Learning error:', error);
    }
  }

  private async evaluatePendingPredictions() {
    const { data: predictions, error } = await supabase
      .from('ai_predictions')
      .select('*')
      .is('evaluated_at', null)
      .not('predicted_at', 'is', null);

    if (error || !predictions || predictions.length === 0) {
      return;
    }

    console.log(`📊 Evaluating ${predictions.length} predictions...`);

    for (const prediction of predictions) {
      await this.evaluateSinglePrediction(prediction);
    }
  }

  private async evaluateSinglePrediction(prediction: AIPrediction) {
    try {
      const predictedTime = new Date(prediction.predicted_at);
      const now = new Date();
      const timeframeMinutes = this.getTimeframeMinutes(prediction.predicted_timeframe || '24h');
      const targetTime = new Date(predictedTime.getTime() + timeframeMinutes * 60000);

      if (now < targetTime) {
        return;
      }

      const marketData = await fetchMarketData(`${prediction.crypto_symbol}-EUR`);
      const currentPrice = marketData.price || marketData.geckoPrice || marketData.averagePrice || 0;

      if (currentPrice === 0 || prediction.price_at_prediction === 0) {
        return;
      }

      const actualPriceChange = ((currentPrice - prediction.price_at_prediction) / prediction.price_at_prediction) * 100;

      let wasCorrect = false;
      let accuracyScore = 0;

      if (prediction.prediction_value === 'bullish' && actualPriceChange > 0) {
        wasCorrect = true;
        accuracyScore = Math.min(100, 100 - Math.abs(actualPriceChange - (prediction.predicted_price_change || 0)) * 10);
      } else if (prediction.prediction_value === 'bearish' && actualPriceChange < 0) {
        wasCorrect = true;
        accuracyScore = Math.min(100, 100 - Math.abs(actualPriceChange - (prediction.predicted_price_change || 0)) * 10);
      } else if (prediction.prediction_value === 'neutral' && Math.abs(actualPriceChange) < 2) {
        wasCorrect = true;
        accuracyScore = 100 - Math.abs(actualPriceChange) * 20;
      }

      if (!wasCorrect) {
        accuracyScore = Math.max(0, 50 - Math.abs(actualPriceChange) * 5);
      }

      const { error: updateError } = await supabase
        .from('ai_predictions')
        .update({
          actual_price_change: actualPriceChange,
          actual_outcome: `Price ${actualPriceChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(actualPriceChange).toFixed(2)}%`,
          accuracy_score: accuracyScore,
          was_correct: wasCorrect,
          evaluated_at: now.toISOString()
        })
        .eq('id', prediction.id);

      if (updateError) {
        console.error('Error updating prediction:', updateError);
      } else {
        console.log(`✅ Evaluated: ${prediction.prediction_value} - ${wasCorrect ? '✓' : '✗'} (${accuracyScore.toFixed(0)}%)`);
      }

    } catch (error) {
      console.error('Error evaluating prediction:', error);
    }
  }

  private getTimeframeMinutes(timeframe: string): number {
    const map: Record<string, number> = {
      '1h': 60,
      '4h': 240,
      '24h': 1440,
      '7d': 10080,
      '30d': 43200
    };
    return map[timeframe] || 1440;
  }

  private async calculatePerformanceMetrics(): Promise<PerformanceMetrics> {
    const { data: evaluatedPredictions } = await supabase
      .from('ai_predictions')
      .select('*')
      .not('evaluated_at', 'is', null);

    if (!evaluatedPredictions || evaluatedPredictions.length === 0) {
      return {
        totalPredictions: 0,
        correctPredictions: 0,
        accuracyRate: 0,
        avgConfidence: 0,
        bestTimeframe: '24h',
        improvementSuggestions: ['Verzamel meer data voor analyse']
      };
    }

    const total = evaluatedPredictions.length;
    const correct = evaluatedPredictions.filter(p => p.was_correct).length;
    const accuracyRate = (correct / total) * 100;
    const avgConfidence = evaluatedPredictions.reduce((sum, p) => sum + (p.confidence_score || 0), 0) / total;

    const timeframePerformance: Record<string, { correct: number; total: number }> = {};
    evaluatedPredictions.forEach(p => {
      const tf = p.predicted_timeframe || '24h';
      if (!timeframePerformance[tf]) {
        timeframePerformance[tf] = { correct: 0, total: 0 };
      }
      timeframePerformance[tf].total++;
      if (p.was_correct) timeframePerformance[tf].correct++;
    });

    let bestTimeframe = '24h';
    let bestAccuracy = 0;
    Object.entries(timeframePerformance).forEach(([tf, stats]) => {
      const acc = (stats.correct / stats.total) * 100;
      if (acc > bestAccuracy) {
        bestAccuracy = acc;
        bestTimeframe = tf;
      }
    });

    const suggestions: string[] = [];

    if (accuracyRate < 60) {
      suggestions.push('Verhoog confidence threshold voor voorspellingen');
      suggestions.push('Focus op high-impact nieuws items');
    }

    if (avgConfidence > 80 && accuracyRate < 70) {
      suggestions.push('AI is te overmoedig - verlaag confidence scores');
    }

    if (avgConfidence < 60 && accuracyRate > 70) {
      suggestions.push('AI presteert goed - verhoog confidence scores');
    }

    return {
      totalPredictions: total,
      correctPredictions: correct,
      accuracyRate,
      avgConfidence,
      bestTimeframe,
      improvementSuggestions: suggestions
    };
  }

  private async saveMetricsToDatabase(metrics: PerformanceMetrics) {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: existingMetric } = await supabase
        .from('ai_learning_metrics')
        .select('*')
        .eq('metric_date', today)
        .maybeSingle();

      const metricData = {
        metric_date: today,
        total_predictions: metrics.totalPredictions,
        correct_predictions: metrics.correctPredictions,
        accuracy_rate: metrics.accuracyRate,
        avg_confidence: metrics.avgConfidence,
        best_performing_strategy: `${metrics.bestTimeframe} timeframe`,
        improvement_notes: metrics.improvementSuggestions.join('; '),
        model_version: 'v1.0'
      };

      if (existingMetric) {
        await supabase
          .from('ai_learning_metrics')
          .update(metricData)
          .eq('metric_date', today);
      } else {
        await supabase
          .from('ai_learning_metrics')
          .insert(metricData);
      }

      console.log('📊 Metrics saved to database');
    } catch (error) {
      console.error('Error saving metrics:', error);
    }
  }

  private async generateImprovements(metrics: PerformanceMetrics): Promise<string[]> {
    const improvements: string[] = [];

    if (metrics.accuracyRate < 50) {
      improvements.push('CRITICAL: Accuracy below 50% - review AI model parameters');
    }

    if (metrics.accuracyRate > 75) {
      improvements.push('EXCELLENT: High accuracy maintained - continue current strategy');
    }

    if (metrics.avgConfidence > 85 && metrics.accuracyRate < 65) {
      improvements.push('Reduce AI overconfidence - implement stricter validation');
    }

    return improvements;
  }

  private async applyImprovements(improvements: string[]) {
    if (improvements.length === 0) return;

    console.log('🔧 Applying improvements:');
    improvements.forEach(imp => console.log(`   - ${imp}`));

    try {
      const { data: activeVersion } = await supabase
        .from('ai_model_versions')
        .select('*')
        .eq('is_active', true)
        .maybeSingle();

      if (activeVersion) {
        await supabase
          .from('ai_model_versions')
          .update({
            performance_summary: {
              improvements: improvements,
              updated_at: new Date().toISOString()
            }
          })
          .eq('id', activeVersion.id);
      }
    } catch (error) {
      console.error('Error applying improvements:', error);
    }
  }

  async getPerformanceSummary(): Promise<string> {
    try {
      const { data: recentMetrics } = await supabase
        .from('ai_learning_metrics')
        .select('*')
        .order('metric_date', { ascending: false })
        .limit(7);

      if (!recentMetrics || recentMetrics.length === 0) {
        return '📊 Nog geen performance data beschikbaar';
      }

      const latest = recentMetrics[0];
      const weekAvg = recentMetrics.reduce((sum, m) => sum + m.accuracy_rate, 0) / recentMetrics.length;

      let trend = '➡️';
      if (recentMetrics.length > 1) {
        const improvement = latest.accuracy_rate - recentMetrics[1].accuracy_rate;
        if (improvement > 5) trend = '📈';
        else if (improvement < -5) trend = '📉';
      }

      return `
🧠 AI SELF-LEARNING PERFORMANCE

📊 Vandaag:
   Accuracy: ${latest.accuracy_rate.toFixed(1)}% ${trend}
   Voorspellingen: ${latest.correct_predictions}/${latest.total_predictions} correct
   Confidence: ${latest.avg_confidence.toFixed(1)}%

📈 7-Dagen Gemiddelde:
   Accuracy: ${weekAvg.toFixed(1)}%
   Beste Strategie: ${latest.best_performing_strategy}

💡 AI Verbeteringen:
${latest.improvement_notes || 'Geen specifieke verbeteringen nodig'}
      `.trim();
    } catch (error) {
      console.error('Error getting performance summary:', error);
      return 'Fout bij ophalen performance data';
    }
  }
}

export const selfLearningEngine = new SelfLearningEngine();
