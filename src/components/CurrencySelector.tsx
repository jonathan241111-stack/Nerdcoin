import { useState } from 'react';
import { DollarSign, Euro, PoundSterling, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { useCrypto } from '../context/CryptoContext';

const CURRENCIES = [
  { code: 'USD', symbol: '$', icon: DollarSign, name: 'US Dollar' },
  { code: 'EUR', symbol: '€', icon: Euro, name: 'Euro' },
  { code: 'GBP', symbol: '£', icon: PoundSterling, name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
];

export function CurrencySelector() {
  const { currency, setCurrency } = useCrypto();
  const [isOpen, setIsOpen] = useState(false);

  const selectedCurrency = CURRENCIES.find(c => c.code === currency) || CURRENCIES[1];
  const Icon = selectedCurrency.icon;

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5"
      >
        {Icon ? <Icon className="h-4 w-4" /> : <span className="font-semibold">{selectedCurrency.symbol}</span>}
        <span className="hidden sm:inline font-medium">{currency}</span>
        <ChevronDown className="h-3 w-3 opacity-50" />
      </Button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
            <div className="py-1">
              {CURRENCIES.map((curr) => {
                const CurrIcon = curr.icon;
                return (
                  <button
                    key={curr.code}
                    onClick={() => {
                      setCurrency(curr.code);
                      setIsOpen(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                      currency === curr.code ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {CurrIcon ? (
                      <CurrIcon className="h-5 w-5 flex-shrink-0" />
                    ) : (
                      <span className="h-5 w-5 flex items-center justify-center font-bold text-lg flex-shrink-0">
                        {curr.symbol}
                      </span>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium">{curr.code}</div>
                      <div className="text-xs opacity-60 truncate">{curr.name}</div>
                    </div>
                    {currency === curr.code && (
                      <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
