import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchBitvavoPrice, fetchBinancePrice, fetchCoinGeckoPrice, fetchKrakenPrice, fetchMarketData } from '@/lib/api';

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  describe('fetchBitvavoPrice', () => {
    it('fetches price successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ price: '40000.00' }),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const price = await fetchBitvavoPrice('BTC-EUR');
      expect(price).toBe(40000);
    });

    it('handles invalid price data', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ price: 'invalid' }),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const price = await fetchBitvavoPrice('BTC-EUR');
      expect(price).toBeNull();
    });

    it('handles API errors gracefully', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));
      const price = await fetchBitvavoPrice('BTC-EUR');
      expect(price).toBeNull();
    });
  });

  describe('fetchBinancePrice', () => {
    it('fetches price successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ price: '41000.00' }),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const price = await fetchBinancePrice('BTC');
      expect(price).toBe(41000);
    });

    it('handles unknown symbols', async () => {
      const price = await fetchBinancePrice('UNKNOWN');
      expect(price).toBeNull();
    });

    it('handles API errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('API error'));
      const price = await fetchBinancePrice('BTC');
      expect(price).toBeNull();
    });
  });

  describe('fetchKrakenPrice', () => {
    it('fetches price successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          result: {
            'XXBTZEUR': {
              c: ['39500.00']
            }
          }
        }),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const price = await fetchKrakenPrice('BTC');
      expect(price).toBe(39500);
    });

    it('handles missing data', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ result: {} }),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const price = await fetchKrakenPrice('BTC');
      expect(price).toBeNull();
    });
  });

  describe('fetchCoinGeckoPrice', () => {
    it('fetches price successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ bitcoin: { eur: 40000 } }),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const price = await fetchCoinGeckoPrice('BTC');
      expect(price).toBe(40000);
    });

    it('handles unknown symbols', async () => {
      const price = await fetchCoinGeckoPrice('UNKNOWN');
      expect(price).toBeNull();
    });

    it('handles invalid response data', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ bitcoin: { eur: 'invalid' } }),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const price = await fetchCoinGeckoPrice('BTC');
      expect(price).toBeNull();
    });
  });

  describe('fetchMarketData', () => {
    it('aggregates data from multiple sources', async () => {
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ price: '40000.00' }),
          headers: new Headers({ 'content-type': 'application/json' })
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ bitcoin: { eur: 40100 } }),
          headers: new Headers({ 'content-type': 'application/json' })
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ price: '40200.00' }),
          headers: new Headers({ 'content-type': 'application/json' })
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            result: {
              'XXBTZEUR': {
                c: ['40300.00']
              }
            }
          }),
          headers: new Headers({ 'content-type': 'application/json' })
        });

      const data = await fetchMarketData('BTC-EUR');
      expect(data.price).toBe(40000);
      expect(data.geckoPrice).toBe(40100);
      expect(data.binancePrice).toBe(40200);
      expect(data.krakenPrice).toBe(40300);
      expect(data.averagePrice).toBe(40150);
    });

    it('handles partial data availability', async () => {
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ price: '40000.00' }),
          headers: new Headers({ 'content-type': 'application/json' })
        })
        .mockRejectedValueOnce(new Error('Network error'))
        .mockRejectedValueOnce(new Error('API error'))
        .mockRejectedValueOnce(new Error('Service unavailable'));

      const data = await fetchMarketData('BTC-EUR');
      expect(data.price).toBe(40000);
      expect(data.geckoPrice).toBeNull();
      expect(data.binancePrice).toBeNull();
      expect(data.krakenPrice).toBeNull();
      expect(data.averagePrice).toBe(40000);
    });

    it('handles complete failure gracefully', async () => {
      (global.fetch as jest.Mock)
        .mockRejectedValue(new Error('Network error'));

      const data = await fetchMarketData('BTC-EUR');
      expect(data.price).toBeNull();
      expect(data.geckoPrice).toBeNull();
      expect(data.binancePrice).toBeNull();
      expect(data.krakenPrice).toBeNull();
      expect(data.averagePrice).toBeNull();
    });
  });
});