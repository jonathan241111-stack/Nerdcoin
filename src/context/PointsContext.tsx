import { createContext, useContext, useState, ReactNode } from 'react';
import type { UserPoints, PointTransaction, PointProduct } from '@/types';

interface PointsContextType {
  points: UserPoints;
  addPoints: (amount: number, type: 'earn' | 'purchase', description: string) => void;
  spendPoints: (amount: number, description: string) => boolean;
  canAfford: (amount: number) => boolean;
  products: PointProduct[];
}

const PointsContext = createContext<PointsContextType | undefined>(undefined);

const INITIAL_PRODUCTS: PointProduct[] = [
  {
    id: 'basic-report',
    name: 'Basis Rapport',
    points: 100,
    description: 'Basis marktanalyse rapport met technische indicatoren',
    icon: '📊'
  },
  {
    id: 'premium-report',
    name: 'Premium Rapport',
    points: 250,
    description: 'Uitgebreid rapport met AI analyse en handelssignalen',
    icon: '📈'
  },
  {
    id: 'expert-report',
    name: 'Expert Rapport',
    points: 500,
    description: 'Complete marktanalyse met nieuws impact en voorspellingen',
    icon: '🔮'
  }
];

export function PointsProvider({ children }: { children: ReactNode }) {
  const [points, setPoints] = useState<UserPoints>(() => {
    // DEVELOPMENT MODE: Onbeperkte punten voor testing
    if (import.meta.env.DEV || window.location.hostname === 'localhost') {
      return {
        total: 999999, // Onbeperkte punten in development
        history: [{
          id: 'dev-mode',
          amount: 999999,
          type: 'earn',
          description: 'Development Mode - Onbeperkte punten',
          timestamp: new Date().toISOString()
        }]
      };
    }
    
    const savedPoints = localStorage.getItem('cryptoPoints');
    if (savedPoints) {
      try {
        return JSON.parse(savedPoints);
      } catch (e) {
        console.error('Failed to parse saved points', e);
      }
    }
    
    // Default initial state
    return {
      total: 100, // Start with 100 free points
      history: [{
        id: 'welcome',
        amount: 100,
        type: 'earn',
        description: 'Welkomstbonus',
        timestamp: new Date().toISOString()
      }]
    };
  });

  const addPoints = (amount: number, type: 'earn' | 'purchase', description: string) => {
    if (amount <= 0) return;

    const transaction: PointTransaction = {
      id: crypto.randomUUID(),
      amount,
      type,
      description,
      timestamp: new Date().toISOString()
    };

    const newPoints = {
      total: points.total + amount,
      history: [transaction, ...points.history]
    };
    
    setPoints(newPoints);
    localStorage.setItem('cryptoPoints', JSON.stringify(newPoints));
  };

  const spendPoints = (amount: number, description: string): boolean => {
    // DEVELOPMENT MODE: Altijd toestaan in development
    if (import.meta.env.DEV || window.location.hostname === 'localhost') {
      console.log(`🔧 DEV MODE: Spending ${amount} points for: ${description}`);
      return true; // Altijd succesvol in development
    }
    
    if (amount <= 0 || points.total < amount) return false;

    const transaction: PointTransaction = {
      id: crypto.randomUUID(),
      amount: -amount,
      type: 'spend',
      description,
      timestamp: new Date().toISOString()
    };

    const newPoints = {
      total: points.total - amount,
      history: [transaction, ...points.history]
    };
    
    setPoints(newPoints);
    localStorage.setItem('cryptoPoints', JSON.stringify(newPoints));

    return true;
  };

  const canAfford = (amount: number): boolean => {
    // DEVELOPMENT MODE: Kan altijd alles betalen in development
    if (import.meta.env.DEV || window.location.hostname === 'localhost') {
      return true;
    }
    
    return points.total >= amount;
  };

  return (
    <PointsContext.Provider value={{
      points,
      addPoints,
      spendPoints,
      canAfford,
      products: INITIAL_PRODUCTS
    }}>
      {children}
    </PointsContext.Provider>
  );
}

export function usePoints() {
  const context = useContext(PointsContext);
  if (context === undefined) {
    throw new Error('usePoints must be used within a PointsProvider');
  }
  return context;
}