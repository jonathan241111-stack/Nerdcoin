import { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { RefreshCw, Wifi, WifiOff, Clock, Database, Trash2, Zap, Activity } from 'lucide-react';
import { backgroundSync } from '../lib/background-sync';

export function BackgroundSyncStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isPeriodicSyncSupported, setIsPeriodicSyncSupported] = useState(false);
  const [isPeriodicSyncRegistered, setIsPeriodicSyncRegistered] = useState(false);
  const [isRealTimeSyncActive, setIsRealTimeSyncActive] = useState(true);
  const [lastCacheUpdate, setLastCacheUpdate] = useState<string | null>(null);
  const [cacheStatus, setCacheStatus] = useState({
    totalEntries: 0,
    cacheSize: 0
  });
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [lastRealTimeSync, setLastRealTimeSync] = useState<string>('');

  useEffect(() => {
    // Initialize background sync manager
    backgroundSync.initialize();
    
    // Start real-time sync
    backgroundSync.startRealTimeSync();
    setLastRealTimeSync(new Date().toLocaleTimeString());

    // Check if periodic sync is supported
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        setIsPeriodicSyncSupported('periodicSync' in registration);
        
        if ('periodicSync' in registration) {
          backgroundSync.isPeriodicSyncRegistered().then(setIsPeriodicSyncRegistered);
        }
      });
    }

    // Update cache status
    updateCacheStatus();
    
    // Update real-time sync status elke minuut
    const realTimeInterval = setInterval(() => {
      setLastRealTimeSync(new Date().toLocaleTimeString());
    }, 60000);

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for service worker messages
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'DATA_UPDATED') {
        updateCacheStatus();
        setLastRealTimeSync(new Date().toLocaleTimeString());
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleMessage);
    }

    // Update cache status every 10 seconds voor real-time gevoel
    const interval = setInterval(updateCacheStatus, 10000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleMessage);
      }
      clearInterval(interval);
      clearInterval(realTimeInterval);
    };
  }, []);

  const updateCacheStatus = async () => {
    try {
      const status = await backgroundSync.getCacheStatus();
      const lastUpdate = await backgroundSync.getLastCacheUpdate();
      
      setCacheStatus({
        totalEntries: status.totalEntries,
        cacheSize: status.cacheSize
      });
      setLastCacheUpdate(lastUpdate);
    } catch (error) {
      console.error('Failed to update cache status:', error);
    }
  };

  const handleManualSync = async () => {
    setIsManualSyncing(true);
    try {
      await backgroundSync.triggerManualSync();
      // Wait a bit for the sync to complete
      setTimeout(updateCacheStatus, 2000);
      setLastRealTimeSync(new Date().toLocaleTimeString());
    } catch (error) {
      console.error('Manual sync failed:', error);
    } finally {
      setIsManualSyncing(false);
    }
  };

  const handleClearCache = async () => {
    try {
      await backgroundSync.clearOldCache();
      updateCacheStatus();
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  };

  const formatCacheSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatLastUpdate = (timestamp: string | null): string => {
    if (!timestamp) return 'Nooit';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Zojuist';
    if (diffMins < 60) return `${diffMins} min geleden`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} uur geleden`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} dagen geleden`;
  };

  return (
    <Card className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold flex items-center gap-2 text-green-800 dark:text-green-300">
            <Zap className="h-4 w-4" />
            Real-Time Data Sync
          </h3>
          <div className="flex items-center gap-2">
            {isOnline ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-500" />
            )}
            <Badge variant="outline" className="text-xs">
              {isOnline ? 'Online' : 'Offline'}
            </Badge>
          </div>
        </div>

        <div className="space-y-3">
          {/* Real-Time Sync Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
              <Activity className="h-3 w-3" />
              Live updates:
            </span>
            <Badge 
              variant="outline" 
              className="text-xs border-green-500 text-green-600 dark:text-green-400"
            >
              ⚡ Elke 2 seconden
            </Badge>
          </div>
          
          {/* Last Real-Time Update */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Laatste live update:</span>
            <span className="text-sm font-medium">{lastRealTimeSync || 'Nog niet gestart'}</span>
          </div>

          {/* Periodic Sync Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Achtergrond sync:</span>
            <Badge 
              variant="outline" 
              className={`text-xs ${
                isPeriodicSyncSupported && isPeriodicSyncRegistered 
                  ? 'border-green-500 text-green-600 dark:text-green-400' 
                  : 'border-yellow-500 text-yellow-600 dark:text-yellow-400'
              }`}
            >
              {isPeriodicSyncSupported && isPeriodicSyncRegistered ? '✅ 1u interval' : '⚠️ Niet beschikbaar'}
            </Badge>
          </div>

          {/* Cache Status */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Cache entries:</span>
              <div className="font-medium">{cacheStatus.totalEntries}</div>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Cache grootte:</span>
              <div className="font-medium">{formatCacheSize(cacheStatus.cacheSize)}</div>
            </div>
          </div>

          {/* Last Update */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Laatste update:
            </span>
            <span className="text-sm font-medium">{formatLastUpdate(lastCacheUpdate)}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleManualSync}
              disabled={isManualSyncing || !isOnline}
              size="sm"
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {isManualSyncing ? (
                <>
                  <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                  Live Update...
                </>
              ) : (
                <>
                  <Zap className="h-3 w-3 mr-1" />
                  Force Update Nu
                </>
              )}
            </Button>
            
            <Button
              onClick={handleClearCache}
              size="sm"
              variant="outline"
              className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Clear
            </Button>
          </div>

          {/* Info Text */}
          <div className="text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-green-200 dark:border-green-800">
            {isPeriodicSyncSupported && isPeriodicSyncRegistered ? (
              <>
                ⚡ Live updates: Elke 2 seconden wanneer app actief is.
                <br />
                ✅ Server cache: Elke minuut op Netlify server.
                <br />
                📱 Instant loading door server pre-caching + real-time updates.
              </>
            ) : (
              <>
                ⚡ Live updates: Elke 2 seconden wanneer app actief is.
                <br />
                ✅ Server cache: Elke minuut op Netlify server.
                <br />
                💡 Instant loading door server pre-caching.
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}