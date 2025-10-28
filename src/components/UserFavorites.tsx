import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Star, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCrypto } from '../context/CryptoContext';
import { fetchMarketData } from '../lib/api';
import { getCurrencySymbol } from '../lib/utils';

export function UserFavorites() {
  const { userData } = useAuth();
  const { setCryptoSymbol, currency } = useCrypto();
  const [favoriteData, setFavoriteData] = useState<Record<string, { price: number | null, change24h: number | null }>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchFavoritesData = async () => {
      if (!userData?.favorites || userData.favorites.length === 0) return;
      
      setIsLoading(true);
      
      const data: Record<string, { price: number | null, change24h: number | null }> = {};
      
      for (const symbol of userData.favorites) {
        try {
          const marketData = await fetchMarketData(symbol, currency);
          data[symbol] = {
            price: marketData.price || marketData.geckoPrice || marketData.averagePrice,
            change24h: marketData.change24h
          };
        } catch (error) {
          console.error(`Error fetching data for ${symbol}:`, error);
          data[symbol] = { price: null, change24h: null };
        }
      }

      setFavoriteData(data);
      setIsLoading(false);
    };

    fetchFavoritesData();

    // Refresh every 60 seconds
    const interval = setInterval(fetchFavoritesData, 60000);

    return () => clearInterval(interval);
  }, [userData?.favorites, currency]);

  if (!userData?.favorites || userData.favorites.length === 0) {
    return (
      <Card>
        <CardContent className="p-4"> 
          <div className="text-center py-4"> 
            <Star className="h-8 w-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-gray-500 dark:text-gray-400">Geen favorieten toegevoegd</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Klik op de ster naast een crypto om deze toe te voegen
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
          Jouw Favorieten
        </h3>
        
        {isLoading && Object.keys(favoriteData).length === 0 ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
            <span className="ml-2 text-sm text-gray-500">Laden...</span>
          </div>
        ) : (
          <div className="space-y-2">
            {userData.favorites.map((symbol: string) => (
              <Button
                key={symbol}
                variant="outline"
                className="w-full justify-between h-auto py-2 px-3"
                onClick={() => setCryptoSymbol(symbol)}
              >
                <span className="font-medium">{symbol}</span>
                <div className="flex flex-col items-end">
                  {favoriteData[symbol]?.price ? (
                    <span className="text-sm">
                      {getCurrencySymbol(currency)}{favoriteData[symbol].price.toLocaleString('nl-NL', { 
                        maximumFractionDigits: 2,
                        minimumFractionDigits: 2
                      })}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">Laden...</span>
                  )}
                  
                  {favoriteData[symbol]?.change24h !== null && (
                    <span className={`text-xs ${
                      (favoriteData[symbol].change24h || 0) >= 0 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {(favoriteData[symbol].change24h || 0) >= 0 ? '+' : ''}
                      {favoriteData[symbol].change24h?.toFixed(2)}%
                    </span>
                  )}
                </div>
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}