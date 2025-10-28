import { useState, useRef, useEffect } from 'react';
import { useSwipeable } from 'react-swipeable';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from 'recharts';
import { PriceData } from '@/types';
import { Button } from './ui/button';
import { 
  Eye, 
  EyeOff, 
  ZoomIn, 
  ZoomOut,
  LineChart as LineChartIcon
} from 'lucide-react';
import { format } from 'date-fns';

interface MobileChartProps {
  data: PriceData[];
  showBitvavo: boolean;
  showGecko: boolean;
  onToggleBitvavo: () => void;
  onToggleGecko: () => void;
}

export function MobileChart({
  data,
  showBitvavo,
  showGecko,
  onToggleBitvavo,
  onToggleGecko
}: MobileChartProps) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [visibleDataPoints, setVisibleDataPoints] = useState(50);
  const [startIndex, setStartIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0); 
  const [isPortrait, setIsPortrait] = useState(true);

  // Ensure data is valid
  const validData = data.filter(d => {
    // Check if timestamp is valid
    if (!d.timestamp) return false;
    
    // Check if at least one price is valid
    const hasValidPrice = 
      (d.price !== null && d.price !== undefined && !isNaN(d.price)) ||
      (d.geckoPrice !== null && d.geckoPrice !== undefined && !isNaN(d.geckoPrice)) ||
      (d.averagePrice !== null && d.averagePrice !== undefined && !isNaN(d.averagePrice));
    
    return hasValidPrice;
  });

  // Ensure we have valid data
  useEffect(() => {
    if (validData.length === 0) {
      setVisibleDataPoints(50);
      setStartIndex(0);
    }
  }, [validData]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const isPortraitNow = window.innerHeight > window.innerWidth;
      setIsPortrait(isPortraitNow);
      
      if (containerRef.current && containerRef.current.offsetWidth) {
        setChartWidth(containerRef.current.offsetWidth);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-adjust startIndex when new data comes in
  useEffect(() => {
    if (validData.length > visibleDataPoints) {
      setStartIndex(validData.length - visibleDataPoints);
    }
  }, [validData.length, visibleDataPoints]);

  const handlers = useSwipeable({
    onSwipedLeft: () => { 
      const maxStartIndex = Math.max(0, validData.length - visibleDataPoints);
      setStartIndex(prev => Math.min(prev + 5, maxStartIndex));
    },
    onSwipedRight: () => {
      setStartIndex(prev => Math.max(0, prev - 5));
    },
    preventDefaultTouchmoveEvent: true,
    trackMouse: true
  });

  const handleZoomIn = () => {
    setZoomLevel(prev => {
      const newZoom = Math.min(prev * 1.2, 3);
      const newVisiblePoints = Math.max(5, Math.floor(visibleDataPoints / 1.2));
      setVisibleDataPoints(newVisiblePoints);
      // Adjust startIndex to keep the right side of the chart fixed
      const maxStartIndex = Math.max(0, validData.length - newVisiblePoints);
      setStartIndex(Math.min(startIndex, maxStartIndex));
      return newZoom;
    });
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => {
      const newZoom = Math.max(prev / 1.2, 0.5);
      const newVisiblePoints = Math.min(validData.length, Math.floor(visibleDataPoints * 1.2));
      setVisibleDataPoints(newVisiblePoints);
      // Adjust startIndex to keep the right side of the chart fixed
      const maxStartIndex = Math.max(0, validData.length - newVisiblePoints);
      setStartIndex(Math.min(startIndex, maxStartIndex));
      return newZoom;
    });
  };

  const visibleData = validData.slice(startIndex, startIndex + visibleDataPoints);

  const formatXAxis = (timestamp: string) => {
    try { 
      const date = new Date(timestamp);
      // Check if date is valid before formatting - handle both string and number timestamps
      if (isNaN(date.getTime()) || !timestamp) {
        return '';
      }
      return format(date, 'HH:mm');
    } catch (error) {
      console.warn('Error formatting timestamp:', error);
      return '';
    }
  };

  const formatTooltip = (value: number) => {
    if (typeof value !== 'number') return '-';
    const sign = value < 0 ? '-' : '';
    return `${sign}€${Math.abs(value).toLocaleString('nl-NL', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })}`;
  };

  const formatYAxis = (value: number) => {
    if (typeof value !== 'number') return '';
    const sign = value < 0 ? '-' : '';
    return `${sign}€${Math.abs(value).toLocaleString('nl-NL', { 
      minimumFractionDigits: 0, 
      maximumFractionDigits: 0 
    })}`;
  };

  if (!validData.length) {
    return (
      <div className="w-full h-[300px] flex items-center justify-center bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <LineChartIcon className="h-8 w-8 mx-auto mb-2" />
          <p>Wachten op data...</p>
        </div>
      </div>
    );
  }

  // Calculate Y-axis domain with balanced padding
  let yDomain: [number, number] = [0, 100];
  
  if (visibleData.length > 0) {
    const allPrices = visibleData.flatMap(d => {
      const validPrices = [];
      if (d.price !== null && d.price !== undefined && !isNaN(d.price)) validPrices.push(d.price);
      if (d.geckoPrice !== null && d.geckoPrice !== undefined && !isNaN(d.geckoPrice)) validPrices.push(d.geckoPrice);
      return validPrices;
    });
    
    if (allPrices.length > 0) {
      const minPrice = Math.min(...allPrices);
      const maxPrice = Math.max(...allPrices);
      const midPrice = (minPrice + maxPrice) / 2;
      const range = Math.max(maxPrice - minPrice, maxPrice * 0.01); // Ensure non-zero range
      const padding = Math.max(range * 0.2, 1); // At least 1 euro padding

      // Center the domain around the middle price point
      yDomain = [
        midPrice - padding,
        midPrice + padding
      ];
    }
  }

  return (
    <div className="w-full space-y-2" ref={containerRef}>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center px-2">
          <div className="flex gap-1">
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
          <div className="flex gap-1">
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
      </div>
      
      {!visibleData.length && (
        <div className="w-full h-[250px] flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
          <div className="text-center text-gray-500 dark:text-gray-400">
            <LineChart className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>Wachten op data...</p>
          </div>
        </div>
      )}

      {visibleData.length > 0 && <div 
        {...handlers} 
        className="touch-pan-y relative"
        style={{ height: isPortrait ? '250px' : '200px', width: '100%', overflow: 'hidden' }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={visibleData}
            margin={{
              top: 5,
              right: 30,
              bottom: 5,
              left: 20
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="timestamp"
              stroke="currentColor"
              tick={{ fill: 'currentColor', fontSize: 10 }}
              tickFormatter={(value) => typeof value === 'string' ? formatXAxis(value) : ''}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="currentColor"
              tick={{ fill: 'currentColor', fontSize: 10 }}
              domain={yDomain}
              tickFormatter={formatYAxis}
              width={80}
            />
            <Tooltip
              formatter={formatTooltip}
              labelFormatter={(value) => typeof value === 'string' ? formatXAxis(value) : ''}
              contentStyle={{
                backgroundColor: 'var(--background)',
                border: '1px solid var(--border)',
                color: 'var(--foreground)',
                borderRadius: '0.5rem',
                fontSize: '12px'
              }}
            />
            <Legend />
            {showBitvavo && (
              <Line
                type="monotone"
                dataKey="price"
                stroke="#8884d8"
                strokeWidth={2}
                dot={false}
                name="Bitvavo"
                connectNulls
                isAnimationActive={true}
                animationDuration={300}
              />
            )}
            {showGecko && (
              <Line
                type="monotone"
                dataKey="geckoPrice"
                stroke="#82ca9d"
                strokeWidth={2}
                dot={false}
                name="CoinGecko"
                connectNulls
                isAnimationActive={true}
                animationDuration={300}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>}

      <div className="text-xs text-gray-500 text-center">
        ← Swipe om te navigeren →
      </div>
    </div>
  );
}