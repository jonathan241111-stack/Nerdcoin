import { Input } from '@/components/ui/input';
import { Search, AlertCircle, Plus, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useCrypto } from '@/context/CryptoContext';
import { t } from '@/lib/translations';
import { getAvailableMarkets, searchCryptoBySymbol, addNewCrypto, loadCustomCoins } from '../lib/api';

// Ensure we have a unique ID for this component instance
const SELECTOR_ID = `crypto-selector-${Math.random().toString(36).substring(2, 9)}`;

interface CryptoSelectorProps {
  availableMarkets?: string[];
  onError?: (error: string) => void;
}

export function CryptoSelector({ availableMarkets, onError }: CryptoSelectorProps) {
  const { cryptoSymbol, selectedMarket, setCryptoSymbol, setSelectedMarket } = useCrypto();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredMarkets, setFilteredMarkets] = useState<string[]>([]); 
  const [inputValue, setInputValue] = useState(cryptoSymbol);
  const [markets, setMarkets] = useState<string[]>([]);
  const [customMarkets, setCustomMarkets] = useState<string[]>(
    () => JSON.parse(localStorage.getItem('customMarkets') || '[]')
  );
  const [isLoading, setIsLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const inputRef = useRef<HTMLInputElement>(null);
  const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);
  const [recentlyUsed, setRecentlyUsed] = useState<string[]>([]);
  const [isSearchingNew, setIsSearchingNew] = useState(false);
  const [searchResult, setSearchResult] = useState<{
    found: boolean;
    coingeckoId?: string;
    name?: string;
    price?: number;
  } | null>(null);

  // Fetch available markets from API
  useEffect(() => {
    // Laad custom coins bij start
    loadCustomCoins();
    
    const fetchMarkets = async () => {
      // Start with predefined markets to ensure we have something
      const predefinedMarkets = getAvailableMarkets();
      setMarkets([...predefinedMarkets, ...customMarkets]);
      
      try {
        // Skip actual API fetching to avoid rate limits
        setIsLoading(false);
        setHasAttemptedFetch(true);

        // Use mock data instead of API call to avoid CORS issues
        const mockEurMarkets = ['BTC', 'ETH', 'SOL', 'ADA', 'XRP', 'DOGE', 'SHIB', 'LTC', 'DOT', 'LINK', 'MATIC', 'AVAX', 'ATOM', 'UNI', 'AAVE', 'NEAR', 'FIL', 'MANA', 'SAND', 'AXS', 'APE', 'GALA', 'ENJ', 'CHZ', 'FLOW', 'THETA', 'VET', 'HBAR', 'ONE', 'ZIL', 'EGLD', 'KAVA', 'QTUM', 'ICX', 'ONT', 'ZRX', 'BAT', 'CRV', 'SNX', 'COMP', 'YFI', 'UMA', 'SUSHI', '1INCH', 'ANKR', 'REN', 'BAL', 'BNT', 'KSM', 'STORJ', 'OCEAN', 'ALPHA', 'AUDIO', 'PAXG', 'FLOKI', 'BONK', 'PEPE', 'WIF', 'PUMP'];
        const allMarkets = [...new Set([...mockEurMarkets, ...predefinedMarkets, ...customMarkets])];
        setMarkets(allMarkets.sort());

        setApiStatus('success');
        if (onError) onError('');
      } catch (error) {
        console.error('Error fetching markets:', error);
        
        if (onError) {
          onError('Kon geen verbinding maken met API. Gebruik beschikbare munten.');
        }
        setApiStatus('error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMarkets();
    
    // Load recently used coins
    const savedRecentlyUsed = localStorage.getItem('recentlyUsedCoins');
    if (savedRecentlyUsed) {
      try {
        setRecentlyUsed(JSON.parse(savedRecentlyUsed));
      } catch (e) {
        console.error('Error loading recently used coins:', e);
      }
    }
  }, [onError, customMarkets]);

  useEffect(() => {
    setInputValue(cryptoSymbol);
  }, [cryptoSymbol]);

  const handleCryptoInput = (value: string) => {
    const upperValue = value.toUpperCase();
    setInputValue(upperValue);
    setSearchResult(null);
    
    // Prevent errors with empty input
    if (!upperValue || upperValue.trim() === '') {
      setFilteredMarkets([]);
      setShowSuggestions(false);
      return;
    }

    // Clear error if any
    if (onError && typeof onError === 'function') {
      onError('');
    }
    
    const filtered = markets.filter(market => 
      market.toUpperCase().includes(upperValue)
    );

    setFilteredMarkets(filtered);
    setShowSuggestions(filtered.length > 0);

    // Auto-select if exact match
    const exactMatch = markets.find(market => market.toUpperCase() === upperValue);
    if (exactMatch) {
      selectMarket(exactMatch);
      setShowSuggestions(false);
      return;
    }
    
    // Als geen match en minimaal 2 karakters, zoek automatisch
    if (upperValue.length >= 3 && !markets.includes(upperValue)) {
      searchForNewCrypto(upperValue);
    }

    if (onError) {
      onError('');
    }
  };

  const searchForNewCrypto = async (symbol: string) => {
    setIsSearchingNew(true);
    if (onError) onError('');
    
    try {
      console.log(`🔍 Zoeken naar nieuwe crypto: ${symbol} op alle exchanges...`);
      const result = await searchCryptoBySymbol(symbol);
      setSearchResult(result);
      
      if (result.found) {
        const sourceNames = {
          'bitvavo': 'Bitvavo',
          'coingecko': 'CoinGecko', 
          'coincap': 'CoinCap',
          'cryptocompare': 'CryptoCompare',
          'binance': 'Binance',
          'coinbase': 'Coinbase'
        };
        const source = sourceNames[result.source as keyof typeof sourceNames] || result.source || 'Unknown';
        const identifier = result.bitvavoMarket || result.coingeckoId || symbol;
        console.log(`✅ Gevonden op ${source}: ${symbol} = ${result.name || symbol} ${result.price ? `(€${result.price.toFixed(6)})` : ''}`);
        
        // Voeg automatisch toe aan ondersteunde lijst
        addNewCrypto(
          symbol, 
          result.coingeckoId, 
          result.name, 
          result.bitvavoMarket
        );
        
        // Update lokale markets lijst
        setMarkets(prev => [...prev, symbol].sort());
        
        // Selecteer de nieuwe crypto automatisch
        selectMarket(symbol);
        
        if (onError) {
          onError('');
        }
      } else {
        console.log(`❌ Niet gevonden op alle exchanges: ${symbol}`);
        if (onError) {
          onError(`${symbol} niet gevonden op alle exchanges (Bitvavo, CoinGecko, CoinCap, CryptoCompare, Binance). Controleer de spelling.`);
        }
      }
    } catch (error) {
      console.error('Error searching for new crypto:', error);
      if (onError) {
        onError(`Fout bij zoeken naar ${symbol} op exchanges. Probeer het later opnieuw.`);
      }
    } finally {
      setIsSearchingNew(false);
    }
  };

  const selectMarket = (market: string) => {
    if (!market) return;
    
    const upperMarket = market.toUpperCase().trim();
    
    setInputValue(upperMarket);
    setCryptoSymbol(upperMarket);
    setSelectedMarket(`${upperMarket}-EUR`);
    
    // Update recently used coins
    const recentlyUsed = localStorage.getItem('recentlyUsedCoins');
    let coins = [];
    
    if (recentlyUsed) {
      try {
        coins = JSON.parse(recentlyUsed);
      } catch (e) {
        console.error('Error parsing recently used coins', e);
        coins = [];
      }
    }
    
    // Add the new symbol at the beginning
    coins = [upperMarket, ...coins.filter(c => c !== upperMarket)].slice(0, 12);
    localStorage.setItem('recentlyUsedCoins', JSON.stringify(coins));
    
    setShowSuggestions(false);
    setFilteredMarkets([]);
    
    if (onError) {
      onError('');
    }
  };

  return (
    <div className="relative" id={SELECTOR_ID}>
      <div className="flex justify-between items-center mb-1">
        <label className="block text-xs font-medium text-gray-700">
          📈 {t.trading.cryptoSymbol}
        </label>
        {apiStatus === 'error' && (
          <div className="flex items-center text-xs text-amber-600">
            <AlertCircle className="h-3 w-3 mr-1" />
            {t.trading.offlineMode}
          </div>
        )}
      </div>
      <div className="relative">
        <Input
          ref={inputRef}
          type="search"
          value={inputValue}
          onChange={(e) => handleCryptoInput(e.target.value)}
          placeholder={t.trading.searchPlaceholder}
          className="h-8 text-sm pr-8"
          autoComplete="off"
          autoCapitalize="characters"
          aria-label="Crypto symbool"
          disabled={isSearchingNew}
        />
        {isSearchingNew ? (
          <Loader2 className="absolute right-2 top-1.5 h-4 w-4 text-blue-500 animate-spin" />
        ) : (
          <Search className="absolute right-2 top-1.5 h-4 w-4 text-gray-400" />
        )}
      </div>
      
      {/* Search Result Display */}
      {searchResult && !isSearchingNew && (
        <div className="mt-2 p-2 rounded-lg border">
          {searchResult.found ? (
            <div className="text-green-600 text-xs flex items-center gap-1 flex-wrap">
              <Plus className="h-3 w-3" />
              Gevonden op {searchResult.source}: {searchResult.name || inputValue}
              {searchResult.price && ` (€${searchResult.price.toFixed(6)})`}
              <span className="font-bold">- Toegevoegd!</span>
            </div>
          ) : (
            <div className="text-red-600 text-xs">
              ❌ {inputValue} niet gevonden op alle exchanges
            </div>
          )}
        </div>
      )}
      
      {isSearchingNew && (
        <div className="mt-2 p-2 bg-blue-50 rounded-lg">
          <div className="text-blue-600 text-xs flex items-center gap-2">
            <Loader2 className="h-3 w-3 animate-spin" />
            Zoeken naar {inputValue} op alle exchanges...
          </div>
        </div>
      )}
      
      {showSuggestions && filteredMarkets.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white rounded-md shadow-lg border border-gray-200 max-h-48 overflow-y-auto">
          {filteredMarkets.map((market) => (
            <button
              key={market}
              onClick={() => selectMarket(market)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
            >
              {market}
            </button>
          ))}
        </div>
      )}
      <p className="text-xs text-gray-500 mt-1">
        {isLoading ? t.trading.loading : (
          <>
            {t.trading.current}: <span className="font-medium">{selectedMarket || `${cryptoSymbol}-EUR`}</span>
            <span className="text-gray-400"> • {t.trading.searchesAutomatically}</span>
          </>
        )}
      </p>
    </div>
  );
}