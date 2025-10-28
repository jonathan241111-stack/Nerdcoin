import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CryptoSelector } from '@/components/CryptoSelector';
import { CryptoProvider } from '@/context/CryptoContext';

describe('CryptoSelector', () => {
  const mockAvailableMarkets = ['BTC', 'ETH', 'SOL'];
  const mockOnError = vi.fn();

  it('renders correctly', () => {
    render(
      <CryptoProvider>
        <CryptoSelector availableMarkets={mockAvailableMarkets} onError={mockOnError} />
      </CryptoProvider>
    );
    
    expect(screen.getByLabelText('📈 Crypto Symbool')).toBeInTheDocument();
  });

  it('filters markets based on input', async () => {
    render(
      <CryptoProvider>
        <CryptoSelector availableMarkets={mockAvailableMarkets} onError={mockOnError} />
      </CryptoProvider>
    );

    const input = screen.getByPlaceholderText('Zoek een crypto...');
    fireEvent.change(input, { target: { value: 'BT' } });
    fireEvent.focus(input);
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'BTC' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'ETH' })).not.toBeInTheDocument();
    });
  });

  it('selects a market when clicked', async () => {
    render(
      <CryptoProvider>
        <CryptoSelector availableMarkets={mockAvailableMarkets} onError={mockOnError} />
      </CryptoProvider>
    );

    const input = screen.getByPlaceholderText('Zoek een crypto...');
    fireEvent.change(input, { target: { value: 'BT' } });
    fireEvent.focus(input);
    
    await waitFor(() => {
      const btcButton = screen.getByRole('button', { name: 'BTC' });
      fireEvent.click(btcButton);
      expect(input).toHaveValue('BTC');
    });
  });
});