import { describe, it, expect } from 'vitest';
import {
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  getRSIWarningLevel,
  getTrendStrength
} from '@/lib/technical-analysis';

describe('technical-analysis', () => {
  const mockPrices = [100, 102, 98, 103, 99, 105, 101, 106];

  describe('calculateRSI', () => {
    it('calculates RSI correctly', () => {
      const rsi = calculateRSI(mockPrices);
      expect(rsi).toBeGreaterThan(0);
      expect(rsi).toBeLessThan(100);
    });

    it('handles insufficient data', () => {
      const rsi = calculateRSI([100]);
      expect(rsi).toBe(50);
    });
  });

  describe('calculateMACD', () => {
    it('calculates MACD components', () => {
      const macd = calculateMACD(mockPrices);
      expect(typeof macd.macd).toBe('number');
      expect(typeof macd.signal).toBe('number');
      expect(typeof macd.histogram).toBe('number');
    });
  });

  describe('calculateBollingerBands', () => {
    it('calculates Bollinger Bands correctly', () => {
      const bb = calculateBollingerBands(mockPrices);
      expect(bb.upper).toBeGreaterThan(bb.middle);
      expect(bb.lower).toBeLessThan(bb.middle);
      expect(bb.middle).toBe(mockPrices.reduce((a, b) => a + b, 0) / mockPrices.length);
    });
  });

  describe('getRSIWarningLevel', () => {
    it('identifies overbought conditions', () => {
      const warning = getRSIWarningLevel(80);
      expect(warning.level).toBe('extreme');
      expect(warning.message).toContain('EXTREME OVERBOUGHT');
      expect(warning.color).toBe('text-red-600');
    });

    it('identifies oversold conditions', () => {
      const warning = getRSIWarningLevel(20);
      expect(warning.level).toBe('extreme');
      expect(warning.message).toContain('EXTREME OVERSOLD');
      expect(warning.color).toBe('text-green-600');
    });
  });

  describe('getTrendStrength', () => {
    it('identifies strong uptrend', () => {
      const trend = getTrendStrength([100, 102, 104, 107, 110]);
      expect(trend.direction).toBe('up');
      expect(trend.strength).toBe('strong');
      expect(trend.message).toContain('Sterke uptrend');
    });

    it('identifies sideways movement', () => {
      const trend = getTrendStrength([100, 100.5, 99.8, 100.2, 100.1]);
      expect(trend.direction).toBe('sideways');
      expect(trend.strength).toBe('weak');
      expect(trend.message).toContain('Zijwaartse beweging');
    });
  });
});