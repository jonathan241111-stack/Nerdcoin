// Utility om pre-cached data van de server te laden
export async function loadPreCachedData(symbol: string): Promise<any> {
  try {
    // Probeer eerst build-time cached data
    const buildCacheUrl = `/cache/${symbol.toLowerCase()}.json`;
    const buildResponse = await fetch(buildCacheUrl);
    
    if (buildResponse.ok) {
      const buildData = await buildResponse.json();
      console.log(`✅ Loaded build-time cached data for ${symbol}`);
      return buildData;
    }
    
    // Probeer dan runtime cached data
    const runtimeCacheUrl = `/cache/crypto-data.json`;
    const runtimeResponse = await fetch(runtimeCacheUrl);
    
    if (runtimeResponse.ok) {
      const runtimeData = await runtimeResponse.json();
      const symbolData = runtimeData.data?.[symbol.toLowerCase()];
      
      if (symbolData) {
        console.log(`✅ Loaded runtime cached data for ${symbol}`);
        return { [symbol.toLowerCase()]: symbolData };
      }
    }
    
    return null;
    
  } catch (error) {
    console.warn(`⚠️ Failed to load pre-cached data for ${symbol}:`, error);
    return null;
  }
}

// Laad alle beschikbare cached data
export async function loadAllCachedData(): Promise<Record<string, any>> {
  try {
    const response = await fetch('/cache/crypto-data.json');
    
    if (response.ok) {
      const cachedData = await response.json();
      console.log(`✅ Loaded ${cachedData.cached_items} pre-cached items from build time`);
      return cachedData.data;
    }
    
    return {};
    
  } catch (error) {
    console.warn('⚠️ Failed to load cached data:', error);
    return {};
  }
}

// Check of data recent genoeg is (binnen 5 minuten)
export function isCacheDataFresh(timestamp: string): boolean {
  const cacheTime = new Date(timestamp).getTime();
  const now = Date.now();
  const fiveMinutes = 5 * 60 * 1000;
  
  return (now - cacheTime) < fiveMinutes;
}