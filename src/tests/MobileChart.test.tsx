import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileChart } from '@/components/MobileChart';
import type { PriceData } from '@/types';

// Mock Recharts to avoid rendering issues in tests
vi.mock('recharts', () => ({
  ResponsiveContainer: vi.fn(({ children }) => children),
  LineChart: vi.fn(({ children }) => <div data-testid="line-chart">{children}</div>),
  Line: vi.fn(() => null),
  XAxis: vi.fn(() => null),
  YAxis: vi.fn(() => null),
  Tooltip: vi.fn(() => null),
  CartesianGrid: vi.fn(() => null),
  Legend: vi.fn(() => null)
}));

describe('MobileChart', () => {
  const mockData: PriceData[] = [
    {
      timestamp: '10:00',
      price: 40000,
      geckoPrice: 40100,
      binancePrice: 40050,
      krakenPrice: 40025,
      averagePrice: 40043.75
    },
    {
      timestamp: '10:01',
      price: 40100,
      geckoPrice: 40150,
      binancePrice: 40125,
      krakenPrice: 40075,
      averagePrice: 40112.5
    }
  ];

  const mockProps = {
    data: mockData,
    showBitvavo: true,
    showGecko: true,
    onToggleBitvavo: vi.fn(),
    onToggleGecko: vi.fn()
  };

  it('renders chart with data', () => {
    render(<MobileChart {...mockProps} />);
    const bitvavoButton = screen.getByRole('button', { name: /bitvavo/i });
    const geckoButton = screen.getByRole('button', { name: /coingecko/i });
    
    expect(bitvavoButton).toBeInTheDocument();
    expect(geckoButton).toBeInTheDocument();
  });

  it('toggles data visibility', () => {
    render(<MobileChart {...mockProps} />);
    
    const bitvavoButton = screen.getByRole('button', { name: /bitvavo/i });
    const geckoButton = screen.getByRole('button', { name: /coingecko/i });
    
    fireEvent.click(bitvavoButton);
    expect(mockProps.onToggleBitvavo).toHaveBeenCalled();
    
    fireEvent.click(geckoButton);
    expect(mockProps.onToggleGecko).toHaveBeenCalled();
  });
});