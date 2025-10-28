import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { createChart, ColorType, IChartApi } from 'lightweight-charts';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, ZoomIn, ZoomOut } from 'lucide-react';
import type { PriceData } from '@/types';

interface CandlestickChartProps {
  data: PriceData[];
  showBitvavo: boolean;
  showGecko: boolean;
  onToggleBitvavo: () => void;
  onToggleGecko: () => void;
}

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export function CandlestickChart({
  data,
  showBitvavo,
  showGecko,
  onToggleBitvavo,
  onToggleGecko
}: CandlestickChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chart, setChart] = useState<IChartApi | null>(null);
  const [isPortrait, setIsPortrait] = useState(window.innerHeight > window.innerWidth);

  // Convert price data to candle format with proper timestamp handling
  const processData = (priceData: PriceData[]): CandleData[] => {
    if (priceData.length < 2) return [];

    // Sort data by timestamp first
    const sortedData = [...priceData].sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    return sortedData.reduce((candles: CandleData[], current, index, array) => {
      if (index === 0) return candles;

      const previous = array[index - 1];
      const currentPrice = current.price || current.geckoPrice || current.averagePrice || 0;
      const previousPrice = previous.price || previous.geckoPrice || previous.averagePrice || 0;

      // Ensure unique timestamps by adding index for same-time data points
      const timestamp = new Date(current.timestamp);
      const formattedTime = format(timestamp, 'yyyy-MM-dd');

      const candle: CandleData = {
        time: formattedTime,
        open: previousPrice,
        close: currentPrice,
        high: Math.max(previousPrice, currentPrice),
        low: Math.min(previousPrice, currentPrice)
      };

      // Only add if we have a valid time and prices
      if (candle.time && candle.open > 0 && candle.close > 0) {
        return [...candles, candle];
      }
      return candles;
    }, []);
  };

  useEffect(() => {
    const handleResize = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
      if (chart) {
        chart.applyOptions({
          height: isPortrait ? 400 : 300
        });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [chart, isPortrait]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chartInstance = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: document.documentElement.classList.contains('dark') ? '#1e1e2d' : 'white' },
        textColor: document.documentElement.classList.contains('dark') ? '#e0e0e0' : '#333',
      },
      width: chartContainerRef.current.clientWidth,
      height: isPortrait ? 400 : 300,
      grid: {
        vertLines: { color: document.documentElement.classList.contains('dark') ? '#2a2a3c' : '#f0f0f0' },
        horzLines: { color: document.documentElement.classList.contains('dark') ? '#2a2a3c' : '#f0f0f0' },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        mode: 1,
        vertLine: {
          width: 1,
          color: '#2962FF',
          style: 0,
        },
        horzLine: {
          width: 1,
          color: '#2962FF',
          style: 0,
        },
      },
    });

    // Add candlestick series
    const candlestickSeries = chartInstance.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    // Add line series for real-time price
    const lineSeries = chartInstance.addLineSeries({
      color: '#2962FF',
      lineWidth: 2,
    });

    // Process and sort data
    const candleData = processData(data);
    if (candleData.length > 0) {
      // Ensure unique and sorted timestamps
      const uniqueCandleData = candleData.reduce((acc: CandleData[], curr) => {
        const exists = acc.find(item => item.time === curr.time);
        if (!exists) {
          return [...acc, curr];
        }
        return acc;
      }, []);

      uniqueCandleData.sort((a, b) => {
        const aTime = new Date(a.time).getTime();
        const bTime = new Date(b.time).getTime();
        return aTime - bTime;
      });

      candlestickSeries.setData(uniqueCandleData);
    }

    // Process and sort line data
    const lineData = data
      .filter(d => d.price || d.geckoPrice || d.averagePrice)
      .map(d => ({
        time: format(new Date(d.timestamp), 'yyyy-MM-dd'),
        value: d.price || d.geckoPrice || d.averagePrice || 0
      }))
      .reduce((acc: { time: string; value: number }[], curr) => {
        const exists = acc.find(item => item.time === curr.time);
        if (!exists) {
          return [...acc, curr];
        }
        return acc;
      }, [])
      .sort((a, b) => {
        const aTime = new Date(a.time).getTime();
        const bTime = new Date(b.time).getTime();
        return aTime - bTime;
      });

    if (lineData.length > 0) {
      lineSeries.setData(lineData);
    }

    setChart(chartInstance);

    const handleResize = () => {
      if (chartContainerRef.current) {
        chartInstance.applyOptions({
          width: chartContainerRef.current.clientWidth
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chartInstance.remove();
    };
  }, [data, isPortrait]);

  const handleZoomIn = () => {
    if (chart) {
      const timeScale = chart.timeScale();
      timeScale.zoom(0.5);
    }
  };

  const handleZoomOut = () => {
    if (chart) {
      const timeScale = chart.timeScale();
      timeScale.zoom(-0.5);
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex gap-2">
            <Button
              onClick={onToggleBitvavo}
              variant="outline"
              size="sm"
              className={`h-8 px-2 ${showBitvavo ? 'bg-blue-50' : ''}`}
            >
              {showBitvavo ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              <span className="ml-1 text-xs">Bitvavo</span>
            </Button>
            <Button
              onClick={onToggleGecko}
              variant="outline"
              size="sm"
              className={`h-8 px-2 ${showGecko ? 'bg-green-50' : ''}`}
            >
              {showGecko ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              <span className="ml-1 text-xs">CoinGecko</span>
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleZoomIn}
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              onClick={handleZoomOut}
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div ref={chartContainerRef} className="w-full" />

        <div className="text-xs text-gray-500 text-center mt-2">
          Swipe of gebruik de zoom knoppen om te navigeren
        </div>
      </CardContent>
    </Card>
  );
}