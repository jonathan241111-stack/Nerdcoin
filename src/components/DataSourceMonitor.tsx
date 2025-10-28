import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Globe, 
  CheckCircle, 
  XCircle, 
  Clock, 
  BarChart3, 
  MessageSquare,
  Search,
  TrendingUp
} from 'lucide-react';

interface DataSource {
  name: string;
  type: 'exchange' | 'news' | 'social' | 'technical' | 'forum';
  status: 'online' | 'offline' | 'slow';
  lastUpdate: string;
  reliability: number;
  dataPoints: number;
}

export function DataSourceMonitor() {
  const [sources, setSources] = useState<DataSource[]>([]);
  const [totalSources, setTotalSources] = useState(0);
  const [onlineSources, setOnlineSources] = useState(0);

  useEffect(() => {
    // Simulate monitoring of all data sources
    const mockSources: DataSource[] = [
      // Exchanges
      { name: 'Bitvavo', type: 'exchange', status: 'online', lastUpdate: '2 sec', reliability: 98, dataPoints: 1250 },
      { name: 'Binance', type: 'exchange', status: 'online', lastUpdate: '1 sec', reliability: 97, dataPoints: 2100 },
      { name: 'Coinbase', type: 'exchange', status: 'online', lastUpdate: '3 sec', reliability: 95, dataPoints: 1800 },
      { name: 'Kraken', type: 'exchange', status: 'online', lastUpdate: '2 sec', reliability: 96, dataPoints: 1650 },
      { name: 'KuCoin', type: 'exchange', status: 'online', lastUpdate: '4 sec', reliability: 92, dataPoints: 1400 },
      
      // News Sources
      { name: 'CoinDesk', type: 'news', status: 'online', lastUpdate: '5 min', reliability: 94, dataPoints: 45 },
      { name: 'Cointelegraph', type: 'news', status: 'online', lastUpdate: '3 min', reliability: 91, dataPoints: 38 },
      { name: 'The Block', type: 'news', status: 'online', lastUpdate: '7 min', reliability: 93, dataPoints: 29 },
      { name: 'Decrypt', type: 'news', status: 'online', lastUpdate: '4 min', reliability: 89, dataPoints: 31 },
      { name: 'Bitcoin Magazine', type: 'news', status: 'online', lastUpdate: '6 min', reliability: 90, dataPoints: 22 },
      
      // Social Media
      { name: 'Twitter/X', type: 'social', status: 'online', lastUpdate: '30 sec', reliability: 85, dataPoints: 850 },
      { name: 'Reddit', type: 'social', status: 'online', lastUpdate: '45 sec', reliability: 82, dataPoints: 420 },
      { name: 'Telegram', type: 'social', status: 'online', lastUpdate: '1 min', reliability: 78, dataPoints: 320 },
      { name: 'Discord', type: 'social', status: 'online', lastUpdate: '2 min', reliability: 75, dataPoints: 180 },
      
      // Technical Analysis
      { name: 'TradingView', type: 'technical', status: 'online', lastUpdate: '1 min', reliability: 96, dataPoints: 156 },
      { name: 'Messari', type: 'technical', status: 'online', lastUpdate: '3 min', reliability: 94, dataPoints: 89 },
      { name: 'Glassnode', type: 'technical', status: 'online', lastUpdate: '5 min', reliability: 97, dataPoints: 67 },
      { name: 'CryptoQuant', type: 'technical', status: 'online', lastUpdate: '2 min', reliability: 93, dataPoints: 78 },
      
      // Forums
      { name: 'BitcoinTalk', type: 'forum', status: 'online', lastUpdate: '10 min', reliability: 80, dataPoints: 34 },
      { name: 'CryptoTalk', type: 'forum', status: 'online', lastUpdate: '8 min', reliability: 76, dataPoints: 28 },
    ];

    setSources(mockSources);
    setTotalSources(mockSources.length);
    setOnlineSources(mockSources.filter(s => s.status === 'online').length);

    // Update every 5 seconds to simulate real-time monitoring
    const interval = setInterval(() => {
      setSources(prev => prev.map(source => ({
        ...source,
        dataPoints: source.dataPoints + Math.floor(Math.random() * 5),
        lastUpdate: source.type === 'exchange' ? `${Math.floor(Math.random() * 5) + 1} sec` :
                   source.type === 'social' ? `${Math.floor(Math.random() * 60) + 30} sec` :
                   `${Math.floor(Math.random() * 10) + 1} min`
      })));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'offline': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'slow': return <Clock className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'exchange': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'news': return <Globe className="h-4 w-4 text-green-500" />;
      case 'social': return <MessageSquare className="h-4 w-4 text-purple-500" />;
      case 'technical': return <BarChart3 className="h-4 w-4 text-orange-500" />;
      case 'forum': return <Search className="h-4 w-4 text-red-500" />;
      default: return <Globe className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'exchange': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'news': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'social': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'technical': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'forum': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-blue-600" />
          🌍 Data Bronnen Monitor
        </CardTitle>
        <div className="flex items-center gap-4 text-sm">
          <span>Status: {onlineSources}/{totalSources} online</span>
          <Badge className="bg-green-500 text-white">
            {Math.round((onlineSources / totalSources) * 100)}% beschikbaar
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {sources.map((source, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center gap-3">
                {getTypeIcon(source.type)}
                <div>
                  <div className="font-medium">{source.name}</div>
                  <Badge className={`text-xs ${getTypeColor(source.type)}`}>
                    {source.type}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="text-right text-sm">
                  <div className="font-medium">{source.dataPoints} data</div>
                  <div className="text-gray-500">{source.lastUpdate}</div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    {getStatusIcon(source.status)}
                    <span className="text-xs">{source.reliability}%</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-xs text-blue-700 dark:text-blue-400">
            🔄 Real-time monitoring van alle databronnen. Updates elke 5 seconden.
            Totaal {sources.reduce((sum, s) => sum + s.dataPoints, 0)} datapunten verzameld.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}