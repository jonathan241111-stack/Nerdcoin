import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Play,
  Pause,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Youtube,
  MessageCircle,
  Newspaper,
  Activity,
  Clock,
  Target,
  AlertCircle
} from 'lucide-react';
import { realTimeMonitor } from '@/lib/real-time-monitor';

interface NewsAlert {
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  source: string;
  timestamp: string;
  predictedImpact: {
    direction: 'up' | 'down' | 'neutral';
    magnitude: number;
    timeframe: string;
  };
  actionRecommendation: string;
}

interface RealTimeMonitorDashboardProps {
  symbol: string;
}

export function RealTimeMonitorDashboard({ symbol }: RealTimeMonitorDashboardProps) {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [alerts, setAlerts] = useState<NewsAlert[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    realTimeMonitor.onAlert((alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 10));
      setLastUpdate(new Date());
    });
  }, []);

  const toggleMonitoring = () => {
    if (isMonitoring) {
      realTimeMonitor.stopMonitoring();
      setIsMonitoring(false);
    } else {
      realTimeMonitor.startMonitoring(symbol, 5);
      setIsMonitoring(true);
      loadComprehensiveAnalysis();
    }
  };

  const loadComprehensiveAnalysis = async () => {
    setIsLoading(true);
    try {
      const data = await realTimeMonitor.getComprehensiveAnalysis(symbol);
      setAnalysisData(data);
    } catch (error) {
      console.error('Error loading analysis:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getDirectionIcon = (direction: string) => {
    switch (direction) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 border-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Activity className={`w-6 h-6 ${isMonitoring ? 'text-red-500 animate-pulse' : 'text-gray-400'}`} />
            <div>
              <h2 className="text-xl font-bold">Real-Time Monitoring</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Live nieuws, YouTube, en social media analyse
              </p>
            </div>
          </div>
          <Button
            onClick={toggleMonitoring}
            variant={isMonitoring ? 'destructive' : 'default'}
            className="gap-2"
          >
            {isMonitoring ? (
              <>
                <Pause className="w-4 h-4" />
                Stop Monitoring
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Start Monitoring
              </>
            )}
          </Button>
        </div>

        {lastUpdate && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            Laatst bijgewerkt: {lastUpdate.toLocaleTimeString('nl-NL')}
          </div>
        )}
      </Card>

      {isMonitoring && analysisData && (
        <>
          <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-bold">Overall Aanbeveling</h3>
            </div>
            <p className="text-lg mb-2">{analysisData.overallRecommendation}</p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Betrouwbaarheid:</span>
              <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all"
                  style={{ width: `${analysisData.confidence}%` }}
                />
              </div>
              <span className="text-sm font-semibold">{analysisData.confidence}%</span>
            </div>
          </Card>

          {alerts.length > 0 && (
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-orange-500" />
                <h3 className="text-lg font-bold">Actieve Alerts</h3>
                <Badge variant="secondary">{alerts.length}</Badge>
              </div>
              <div className="space-y-3">
                {alerts.map((alert, index) => (
                  <div
                    key={index}
                    className="p-4 bg-white dark:bg-gray-800 rounded-lg border-l-4 shadow-sm"
                    style={{ borderLeftColor: getSeverityColor(alert.severity).replace('bg-', 'var(--') + ')' }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className={getSeverityColor(alert.severity)}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                        <span className="text-xs text-gray-500">{alert.source}</span>
                      </div>
                      {getDirectionIcon(alert.predictedImpact.direction)}
                    </div>
                    <h4 className="font-semibold mb-1">{alert.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {alert.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                      <span>Impact: {alert.predictedImpact.magnitude}%</span>
                      <span>Timeframe: {alert.predictedImpact.timeframe}</span>
                    </div>
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-sm">
                      <strong>Actie:</strong> {alert.actionRecommendation}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Youtube className="w-6 h-6 text-red-500" />
                <h3 className="text-lg font-bold">YouTube</h3>
              </div>
              {analysisData.videos && analysisData.videos.length > 0 ? (
                <div className="space-y-3">
                  {analysisData.videos.slice(0, 3).map((video: any, index: number) => (
                    <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <div className="flex items-start justify-between mb-1">
                        <p className="text-sm font-semibold line-clamp-2">{video.title}</p>
                        <Badge variant={video.sentiment === 'bullish' ? 'default' : 'destructive'}>
                          {video.sentiment}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">{video.channel}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{(video.views / 1000).toFixed(1)}K views</span>
                        <span>Impact: {video.impactScore}%</span>
                      </div>
                      {video.keyPoints && video.keyPoints.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {video.keyPoints.map((point: string, i: number) => (
                            <li key={i} className="text-xs text-gray-600 dark:text-gray-400">
                              • {point}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Geen videos gevonden</p>
              )}
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <MessageCircle className="w-6 h-6 text-blue-500" />
                <h3 className="text-lg font-bold">Social Media</h3>
              </div>
              {analysisData.socialPosts && analysisData.socialPosts.length > 0 ? (
                <div className="space-y-3">
                  {analysisData.socialPosts.slice(0, 3).map((post: any, index: number) => (
                    <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <div className="flex items-start justify-between mb-1">
                        <Badge variant="outline">{post.platform}</Badge>
                        <Badge variant={post.sentiment === 'positive' ? 'default' : 'destructive'}>
                          {post.sentiment}
                        </Badge>
                      </div>
                      <p className="text-sm font-semibold mb-1">{post.author}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                        {post.content}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>Engagement: {post.engagement.toLocaleString()}</span>
                        <span>Influence: {post.influence}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Geen posts gevonden</p>
              )}
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Newspaper className="w-6 h-6 text-green-500" />
                <h3 className="text-lg font-bold">Nieuws</h3>
              </div>
              {analysisData.news && analysisData.news.length > 0 ? (
                <div className="space-y-3">
                  {analysisData.news.slice(0, 3).map((article: any, index: number) => (
                    <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <div className="flex items-start justify-between mb-1">
                        <Badge variant="outline">{article.source}</Badge>
                        <Badge variant={article.sentiment === 'positive' ? 'default' : 'destructive'}>
                          {article.sentiment}
                        </Badge>
                      </div>
                      <p className="text-sm font-semibold mb-1 line-clamp-2">{article.title}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                        {article.description}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Geen nieuws gevonden</p>
              )}
            </Card>
          </div>
        </>
      )}

      {!isMonitoring && (
        <Card className="p-12 text-center">
          <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">Monitoring Niet Actief</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Start real-time monitoring om live updates te ontvangen over nieuws, YouTube videos, en social media sentiment.
          </p>
          <Button onClick={toggleMonitoring} className="gap-2">
            <Play className="w-4 h-4" />
            Start Monitoring
          </Button>
        </Card>
      )}
    </div>
  );
}
