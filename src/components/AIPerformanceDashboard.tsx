import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Brain, TrendingUp, Target, Zap, CheckCircle, XCircle, BarChart3, RefreshCw } from 'lucide-react';
import { supabase, AILearningMetrics } from '../lib/supabase';
import { selfLearningEngine } from '../lib/self-learning-engine';

export function AIPerformanceDashboard() {
  const [metrics, setMetrics] = useState<AILearningMetrics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [performanceSummary, setPerformanceSummary] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState(false);

  useEffect(() => {
    loadMetrics();
    loadPerformanceSummary();

    const refreshInterval = setInterval(() => {
      loadMetrics();
      loadPerformanceSummary();
    }, 60000);

    return () => clearInterval(refreshInterval);
  }, []);

  const loadMetrics = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('ai_learning_metrics')
        .select('*')
        .order('metric_date', { ascending: false })
        .limit(7);

      if (error) throw error;

      setMetrics(data || []);
    } catch (error) {
      console.error('Error loading metrics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPerformanceSummary = async () => {
    const summary = await selfLearningEngine.getPerformanceSummary();
    setPerformanceSummary(summary);
  };

  const triggerEvaluation = async () => {
    setIsEvaluating(true);
    try {
      await selfLearningEngine.evaluateAndLearn();
      await loadMetrics();
      await loadPerformanceSummary();
    } catch (error) {
      console.error('Error triggering evaluation:', error);
    } finally {
      setIsEvaluating(false);
    }
  };

  const latestMetric = metrics[0];
  const weeklyAverage = metrics.length > 0
    ? metrics.reduce((sum, m) => sum + m.accuracy_rate, 0) / metrics.length
    : 0;

  const getTrendIcon = () => {
    if (metrics.length < 2) return null;
    const improvement = metrics[0].accuracy_rate - metrics[1].accuracy_rate;
    if (improvement > 5) return <TrendingUp className="h-5 w-5 text-green-500" />;
    if (improvement < -5) return <TrendingUp className="h-5 w-5 text-red-500 rotate-180" />;
    return <span className="text-gray-500">→</span>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-purple-600" />
              🧠 AI Self-Learning Performance
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={triggerEvaluation}
              disabled={isEvaluating}
            >
              {isEvaluating ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                  Evalueren...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-1" />
                  Trigger Learning
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-gray-400" />
              <p className="text-gray-500">Performance data laden...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {latestMetric && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Accuracy Rate</span>
                        {getTrendIcon()}
                      </div>
                      <div className="text-3xl font-bold text-blue-600">
                        {latestMetric.accuracy_rate.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        7-dagen gem: {weeklyAverage.toFixed(1)}%
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Predictions</span>
                        <Target className="h-5 w-5 text-green-500" />
                      </div>
                      <div className="text-3xl font-bold text-green-600">
                        {latestMetric.total_predictions}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span className="text-gray-600 dark:text-gray-400">
                          {latestMetric.correct_predictions} correct
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Confidence</span>
                        <BarChart3 className="h-5 w-5 text-purple-500" />
                      </div>
                      <div className="text-3xl font-bold text-purple-600">
                        {latestMetric.avg_confidence.toFixed(0)}%
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Gemiddeld niveau
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {performanceSummary && (
                <Card className="bg-gray-50 dark:bg-gray-800 border-gray-200">
                  <CardContent className="p-4">
                    <pre className="text-sm whitespace-pre-wrap font-sans text-gray-700 dark:text-gray-300">
                      {performanceSummary}
                    </pre>
                  </CardContent>
                </Card>
              )}

              {metrics.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Historische Performance (7 dagen)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {metrics.map((metric, index) => (
                        <div key={metric.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div>
                            <div className="font-medium">
                              {new Date(metric.metric_date).toLocaleDateString('nl-NL')}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {metric.best_performing_strategy}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-2">
                              <span className={`text-lg font-bold ${
                                metric.accuracy_rate >= 70 ? 'text-green-600' :
                                metric.accuracy_rate >= 50 ? 'text-yellow-600' :
                                'text-red-600'
                              }`}>
                                {metric.accuracy_rate.toFixed(1)}%
                              </span>
                              {index > 0 && metrics[index - 1] && (
                                <span className={`text-xs ${
                                  metric.accuracy_rate > metrics[index - 1].accuracy_rate ? 'text-green-600' :
                                  metric.accuracy_rate < metrics[index - 1].accuracy_rate ? 'text-red-600' :
                                  'text-gray-500'
                                }`}>
                                  {metric.accuracy_rate > metrics[index - 1].accuracy_rate ? '↑' :
                                   metric.accuracy_rate < metrics[index - 1].accuracy_rate ? '↓' : '→'}
                                  {Math.abs(metric.accuracy_rate - metrics[index - 1].accuracy_rate).toFixed(1)}%
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {metric.correct_predictions}/{metric.total_predictions} correct
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {latestMetric && latestMetric.improvement_notes && (
                <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Zap className="h-5 w-5 text-yellow-600" />
                      AI Verbeteringen & Inzichten
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {latestMetric.improvement_notes}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
