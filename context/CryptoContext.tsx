import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface CryptoContextType {
  cryptoSymbol: string;
  selectedMarket: string;
  setCryptoSymbol: (symbol: string) => void;
  setSelectedMarket: (market: string) => void;
}

const CryptoContext = createContext<CryptoContextType | undefined>(undefined);

export function CryptoProvider({ children }: { children: ReactNode }) {
  const [cryptoSymbol, setCryptoSymbol] = useState('BTC');
  const [selectedMarket, setSelectedMarket] = useState('BTC-EUR');

  const updateCryptoSymbol = useCallback((symbol: string) => {
    const upperSymbol = symbol.toUpperCase();
    setCryptoSymbol(upperSymbol);
    if (!selectedMarket.startsWith(upperSymbol)) {
      setSelectedMarket(`${upperSymbol}-EUR`);
    }
  }, [selectedMarket]);

  const updateSelectedMarket = useCallback((market: string) => {
    const upperMarket = market.toUpperCase();
    setSelectedMarket(upperMarket);
    const symbol = upperMarket.split('-')[0];
    if (cryptoSymbol !== symbol) {
      setCryptoSymbol(symbol);
    }
  }, [cryptoSymbol]);

  return (
    <CryptoContext.Provider value={{
      cryptoSymbol,
      selectedMarket,
      setCryptoSymbol: updateCryptoSymbol,
      setSelectedMarket: updateSelectedMarket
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