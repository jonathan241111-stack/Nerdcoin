import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  'USD': '$',
  'EUR': '€',
  'GBP': '£',
  'JPY': '¥',
  'BRL': 'R$',
  'AUD': 'A$',
  'CAD': 'C$',
  'CHF': 'Fr',
  'CNY': '¥',
};

export function formatPrice(price: number | null | undefined, currency: string = 'EUR'): string {
  if (price === null || price === undefined || isNaN(price)) {
    return '-';
  }

  const symbol = CURRENCY_SYMBOLS[currency.toUpperCase()] || currency;
  const formatted = new Intl.NumberFormat('nl-NL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: price < 1 ? 6 : 2,
  }).format(price);

  return `${symbol}${formatted}`;
}

export function getCurrencySymbol(currency: string): string {
  return CURRENCY_SYMBOLS[currency.toUpperCase()] || currency;
}