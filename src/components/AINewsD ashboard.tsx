import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Bell, BellOff, TrendingUp, TrendingDown, Minus, Brain, Zap, AlertCircle, Eye, EyeOff, RefreshCw, Newspaper } from 'lucide-react';
import { supabase, CryptoNews } from '../lib/supabase';
import { notificationService } from '../lib/notification-service';
import { aiNewsAnalyzer } from '../lib/ai-news-analyzer';

interface NewsItemProps {
  news: CryptoNews;
  onMarkRead: (id: string) => void;
}

function NewsItem({ news, onMarkRead }: NewsItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getSentimentIcon = () => {
    if (news.sentiment === 'positive') return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (news.sentiment === 'negative') return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const getCategoryBadge = () => {
    if (news.category === 'breaking') {
      return <Badge className="bg-red-500 text-white animate-pulse">🚨 BREAKING</Badge>;
    }
    if (news.category === 'important') {
      return <Badge className="bg-orange-500 text-white">⚡ BELANGRIJK</Badge>;
    }
    return <Badge variant="outline">📰 Nieuws</Badge>;
  };

  const getImpactColor = () => {
    const score = news.impact_score || 0;
    if (score >= 80) return 'text-red-600 font-bold';
    if (score >= 60) return 'text-orange-600 font-semibold';
    if (score >= 40) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const timeAgo = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s geleden`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m geleden`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}u geleden`;
    return `${Math.floor(seconds / 86400)}d geleden`;
  };

  return (
    <div className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {getCategoryBadge()}
            <Badge variant="outline" className="text-xs">
              {news.crypto_symbol}
            </Badge>
            <span className="text-xs text-gray-500">{timeAgo(news.published_at)}</span>
          </div>

          <h3 className="font-semibold text-lg mb-2 line-clamp-2">
            {news.title}
          </h3>

          {news.ai_summary && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              🤖 {news.ai_summary}
            </p>
          )}

          {isExpanded && news.description && (
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
              {news.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1">
              {getSentimentIcon()}
              <span className="capitalize">{news.sentiment || 'neutraal'}</span>
            </div>
            <div className={`flex items-center gap-1 ${getImpactColor()}`}>
              <Zap className="h-3 w-3" />
              <span>Impact: {news.impact_score || 0}/100</span>
            </div>
            <span>{news.source}</span>
          </div>

          {news.keywords && news.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {news.keywords.slice(0, 5).map((keyword, idx) => (
                <span key={idx} className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded">
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
          {isExpanded ? 'Minder' : 'Meer'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => window.open(news.url, '_blank')}
        >
          <Newspaper className="h-4 w-4 mr-1" />
          Lees Artikel
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onMarkRead(news.id)}
          className="ml-auto"
        >
          Markeer Gelezen
        </Button>
      </div>
    </div>
  );
}

export function AINewsDashboard() {
  const [news, setNews] = useState<CryptoNews[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [filter, setFilter] = useState<'all' | 'breaking' | 'important'>('all');
  const [selectedCrypto, setSelectedCrypto] = useState<string | null>(null);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [readNewsIds, setReadNewsIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadNews();
    setupRealtimeSubscription();
    checkNotificationPermission();

    const refreshInterval = setInterval(loadNews, 30000);
    return () => clearInterval(refreshInterval);
  }, [filter, selectedCrypto]);

  const checkNotificationPermission = () => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  };

  const loadNews = async () => {
    setIsLoading(true);
    try {
      let query = supabase
        .from('crypto_news')
        .select('*')
        .order('published_at', { ascending: false })
        .limit(20);

      if (filter === 'breaking') {
        query = query.eq('category', 'breaking');
      } else if (filter === 'important') {
        query = query.in('category', ['breaking', 'important']);
      }

      if (selectedCrypto) {
        query = query.eq('crypto_symbol', selectedCrypto);
      }

      const { data, error } = await query;

      if (error) throw error;

      setNews(data || []);
    } catch (error) {
      console.error('Error loading news:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('news-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'crypto_news'
        },
        (payload) => {
          const newNews = payload.new as CryptoNews;
          setNews(prev => [newNews, ...prev]);

          if (newNews.category === 'breaking' && notificationsEnabled) {
            notificationService.showNotification(newNews);
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  };

  const toggleNotifications = async () => {
    if (!notificationsEnabled) {
      const granted = await notificationService.requestPermission();
      setNotificationsEnabled(granted);
      if (granted) {
        await notificationService.monitorBreakingNews();
      }
    } else {
      setNotificationsEnabled(false);
    }
  };

  const loadAIInsights = async (crypto: string) => {
    const insights = await aiNewsAnalyzer.getAIInsights(crypto);
    setAiInsights(insights);
  };

  const markAsRead = (id: string) => {
    setReadNewsIds(prev => new Set(prev).add(id));
  };

  const breakingCount = news.filter(n => n.category === 'breaking').length;
  const importantCount = news.filter(n => n.category === 'important').length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-blue-600" />
              🤖 AI Nieuws & Real-Time Monitoring
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={notificationsEnabled ? "default" : "outline"}
                onClick={toggleNotifications}
                className={notificationsEnabled ? "bg-green-600 hover:bg-green-700" : ""}
              >
                {notificationsEnabled ? (
                  <>
                    <Bell className="h-4 w-4 mr-1" />
                    Alerts Aan
                  </>
                ) : (
                  <>
                    <BellOff className="h-4 w-4 mr-1" />
                    Alerts Uit
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => notificationService.testNotification()}
              >
                Test Notificatie
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={loadNews}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              size="sm"
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
            >
              Alle Nieuws
            </Button>
            <Button
              size="sm"
              variant={filter === 'breaking' ? 'default' : 'outline'}
              onClick={() => setFilter('breaking')}
              className={filter === 'breaking' ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              🚨 Breaking ({breakingCount})
            </Button>
            <Button
              size="sm"
              variant={filter === 'important' ? 'default' : 'outline'}
              onClick={() => setFilter('important')}
            >
              ⚡ Belangrijk ({importantCount})
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {['BTC', 'ETH', 'SOL', 'XRP', 'ADA'].map(crypto => (
              <Button
                key={crypto}
                size="sm"
                variant={selectedCrypto === crypto ? 'default' : 'outline'}
                onClick={() => {
                  setSelectedCrypto(selectedCrypto === crypto ? null : crypto);
                  if (selectedCrypto !== crypto) {
                    loadAIInsights(crypto);
                  }
                }}
              >
                {crypto}
              </Button>
            ))}
          </div>

          {aiInsights && (
            <Card className="mb-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200">
              <CardContent className="p-4">
                <pre className="text-sm whitespace-pre-wrap font-sans">
                  {aiInsights}
                </pre>
              </CardContent>
            </Card>
          )}

          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-gray-400" />
              <p className="text-gray-500">Nieuws laden...</p>
            </div>
          ) : news.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Newspaper className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>Geen nieuws gevonden</p>
            </div>
          ) : (
            <div className="space-y-4">
              {news.filter(n => !readNewsIds.has(n.id)).map(item => (
                <NewsItem key={item.id} news={item} onMarkRead={markAsRead} />
              ))}
              {readNewsIds.size > 0 && (
                <div className="text-center py-4 border-t">
                  <p className="text-sm text-gray-500">
                    {readNewsIds.size} nieuws item{readNewsIds.size > 1 ? 's' : ''} gemarkeerd als gelezen
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
