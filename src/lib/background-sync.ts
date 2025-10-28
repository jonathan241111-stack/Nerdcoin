// Background Sync Utilities
// Hulpfuncties voor het beheren van achtergrond synchronisatie

export class BackgroundSyncManager {
  private static instance: BackgroundSyncManager;
  private registration: ServiceWorkerRegistration | null = null;

  private constructor() {}

  public static getInstance(): BackgroundSyncManager {
    if (!BackgroundSyncManager.instance) {
      BackgroundSyncManager.instance = new BackgroundSyncManager();
    }
    return BackgroundSyncManager.instance;
  }

  // Initialiseer de background sync manager
  public async initialize(): Promise<void> {
    if ('serviceWorker' in navigator) {
      try {
        this.registration = await navigator.serviceWorker.ready;
        console.log('🔄 Background Sync Manager initialized');
      } catch (error) {
        console.error('Failed to initialize Background Sync Manager:', error);
      }
    }
  }

  // Forceer een handmatige synchronisatie
  public async triggerManualSync(): Promise<void> {
    if (!this.registration) {
      console.warn('Service Worker not ready for manual sync');
      return;
    }

    try {
      // Stuur bericht naar service worker om handmatige sync uit te voeren
      if (this.registration.active) {
        this.registration.active.postMessage({
          type: 'MANUAL_SYNC',
          timestamp: new Date().toISOString()
        });
        console.log('⚡ Manual real-time sync triggered');
      }
    } catch (error) {
      console.error('Failed to trigger manual sync:', error);
    }
  }

  // Start real-time sync wanneer app actief is
  public async startRealTimeSync(): Promise<void> {
    if (!this.registration) return;
    
    try {
      if (this.registration.active) {
        this.registration.active.postMessage({
          type: 'APP_STATUS',
          isActive: true
        });
        console.log('⚡ Real-time sync gestart (elke minuut)');
      }
    } catch (error) {
      console.error('Failed to start real-time sync:', error);
    }
  }
  
  // Stop real-time sync wanneer app inactief is
  public async stopRealTimeSync(): Promise<void> {
    if (!this.registration) return;
    
    try {
      if (this.registration.active) {
        this.registration.active.postMessage({
          type: 'APP_STATUS',
          isActive: false
        });
        console.log('⏸️ Real-time sync gestopt');
      }
    } catch (error) {
      console.error('Failed to stop real-time sync:', error);
    }
  }

  // Controleer of periodieke sync is geregistreerd
  public async isPeriodicSyncRegistered(): Promise<boolean> {
    if (!this.registration || !('periodicSync' in this.registration)) {
      return false;
    }

    try {
      const tags = await this.registration.periodicSync.getTags();
      return tags.includes('fetch-crypto-data');
    } catch (error) {
      console.error('Failed to check periodic sync registration:', error);
      return false;
    }
  }

  // Haal de laatste cache update tijd op
  public async getLastCacheUpdate(): Promise<string | null> {
    try {
      const cache = await caches.open('api-cache');
      const keys = await cache.keys();
      
      if (keys.length === 0) return null;

      // Zoek naar de meest recente cache entry
      let latestTime: string | null = null;
      
      for (const request of keys) {
        try {
          const response = await cache.match(request);
          if (response) {
            const cachedAt = response.headers.get('X-Cached-At');
            if (cachedAt && (!latestTime || new Date(cachedAt) > new Date(latestTime))) {
              latestTime = cachedAt;
            }
          }
        } catch (error) {
          console.warn('Error checking cache entry:', error);
        }
      }
      
      return latestTime;
    } catch (error) {
      console.error('Failed to get last cache update:', error);
      return null;
    }
  }

  // Controleer cache status
  public async getCacheStatus(): Promise<{
    totalEntries: number;
    lastUpdate: string | null;
    cacheSize: number;
  }> {
    try {
      const cache = await caches.open('api-cache');
      const keys = await cache.keys();
      const lastUpdate = await this.getLastCacheUpdate();
      
      // Schat cache grootte (benadering)
      let estimatedSize = 0;
      for (const request of keys.slice(0, 10)) { // Check eerste 10 entries
        try {
          const response = await cache.match(request);
          if (response) {
            const text = await response.text();
            estimatedSize += text.length;
          }
        } catch (error) {
          console.warn('Error calculating cache size:', error);
        }
      }
      
      return {
        totalEntries: keys.length,
        lastUpdate,
        cacheSize: Math.round(estimatedSize * keys.length / 10) // Extrapoleer totale grootte
      };
    } catch (error) {
      console.error('Failed to get cache status:', error);
      return {
        totalEntries: 0,
        lastUpdate: null,
        cacheSize: 0
      };
    }
  }

  // Clear oude cache entries
  public async clearOldCache(): Promise<void> {
    try {
      const cache = await caches.open('api-cache');
      const keys = await cache.keys();
      const now = Date.now();
      const maxAge = 24 * 60 * 60 * 1000; // 24 uur
      
      for (const request of keys) {
        try {
          const response = await cache.match(request);
          if (response) {
            const cachedAt = response.headers.get('X-Cached-At');
            if (cachedAt && (now - new Date(cachedAt).getTime()) > maxAge) {
              await cache.delete(request);
              console.log('🗑️ Removed old cache entry:', request.url);
            }
          }
        } catch (error) {
          console.warn('Error cleaning cache entry:', error);
        }
      }
      
      console.log('✅ Old cache entries cleaned up');
    } catch (error) {
      console.error('Failed to clear old cache:', error);
    }
  }
}

// Export een singleton instance
export const backgroundSync = BackgroundSyncManager.getInstance();