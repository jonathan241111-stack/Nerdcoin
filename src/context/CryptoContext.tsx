import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

interface CryptoContextType {
  cryptoSymbol: string;
  selectedMarket: string;
  currency: string;
  setCryptoSymbol: (symbol: string) => void;
  setSelectedMarket: (market: string) => void;
  setCurrency: (currency: string) => void;
}

const CryptoContext = createContext<CryptoContextType | undefined>(undefined);

export function CryptoProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Extract market from URL if present
  const getInitialSymbol = () => {
    // First check localStorage for persisted selection
    const savedCrypto = localStorage.getItem('selectedCrypto');
    if (savedCrypto && savedCrypto.trim() !== '') {
      return savedCrypto;
    }

    const marketParam = searchParams.get('market');
    if (marketParam) {
      return marketParam.split('-')[0];
    }
    return 'BTC';
  };

  const getInitialCurrency = () => {
    const savedCurrency = localStorage.getItem('selectedCurrency');
    if (savedCurrency) {
      return savedCurrency;
    }
    return 'EUR';
  };

  const [cryptoSymbol, setCryptoSymbol] = useState(getInitialSymbol());
  const [currency, setCurrency] = useState(getInitialCurrency());
  const [selectedMarket, setSelectedMarket] = useState(`${getInitialSymbol()}-${getInitialCurrency()}`);

  // Initialize from URL on first load
  useEffect(() => {
    const marketParam = searchParams.get('market');
    if (marketParam) {
      setSelectedMarket(marketParam);
      setCryptoSymbol(marketParam.split('-')[0]);
    }
  }, [searchParams]);

  const updateCryptoSymbol = useCallback((symbol: string) => {
    if (!symbol) return;
    
    try {
      const upperSymbol = symbol.toUpperCase().trim();
      if (upperSymbol === cryptoSymbol) return; // Avoid unnecessary updates
      
      console.log(`🔄 Updating crypto symbol from ${cryptoSymbol} to ${upperSymbol}`);
      setCryptoSymbol(upperSymbol);
      
      const newMarket = `${upperSymbol}-${currency}`;
      setSelectedMarket(newMarket);
      
      // Update URL parameters without reloading the page
      setSearchParams({ market: newMarket });
      
      // Save to localStorage to persist selection
      localStorage.setItem('selectedCrypto', upperSymbol);
    } catch (error) {
      console.error('Error updating crypto symbol:', error);
    }
  }, [cryptoSymbol, currency, setSearchParams]);

  const updateSelectedMarket = useCallback((market: string) => {
    if (!market) return;
    
    try {
      const upperMarket = market.toUpperCase().trim();
      if (upperMarket === selectedMarket) return; // Avoid unnecessary updates
      
      setSelectedMarket(upperMarket);
      
      // Update URL without reloading the page
      setSearchParams({ market: upperMarket });
      
      const symbol = upperMarket.split('-')[0];
      if (cryptoSymbol !== symbol) {
        setCryptoSymbol(symbol);
      }
    } catch (error) {
      console.error('Error updating selected market:', error);
    }
  }, [cryptoSymbol, selectedMarket, setSearchParams]);

  const updateCurrency = useCallback((newCurrency: string) => {
    if (!newCurrency) return;

    try {
      const upperCurrency = newCurrency.toUpperCase().trim();
      if (upperCurrency === currency) return;

      console.log(`💱 Updating currency from ${currency} to ${upperCurrency}`);
      setCurrency(upperCurrency);

      const newMarket = `${cryptoSymbol}-${upperCurrency}`;
      setSelectedMarket(newMarket);
      setSearchParams({ market: newMarket });

      localStorage.setItem('selectedCurrency', upperCurrency);
    } catch (error) {
      console.error('Error updating currency:', error);
    }
  }, [currency, cryptoSymbol, setSearchParams]);

  return (
    <CryptoContext.Provider value={{
      cryptoSymbol,
      selectedMarket,
      currency,
      setCryptoSymbol: updateCryptoSymbol,
      setSelectedMarket: updateSelectedMarket,
      setCurrency: updateCurrency
    }}>
      {children}
    </CryptoContext.Provider>
  );
}

export function useCrypto() {
  const context = useContext(CryptoContext);
  if (context === undefined) {
    throw new Error('useCrypto must be used within a CryptoProvider');
  }
  return context;
}