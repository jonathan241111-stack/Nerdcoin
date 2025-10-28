import { useState, useEffect } from 'react';
import { Activity, BarChart2 } from 'lucide-react';
import { calculateRSI, getRSIWarningLevel } from '../lib/technical-analysis';
import type { PriceData } from '../types';

interface RSIIndicatorProps {
  data: PriceData[];
  className?: string;
  showVolumePercentage?: boolean;
}

export function RSIIndicator({ data, className = '', showVolumePercentage = false }: RSIIndicatorProps) {
  const [rsi, setRsi] = useState<number>(50);
  const [volumeChange, setVolumeChange] = useState<number>(0);
  const [warning, setWarning] = useState({
    level: 'normal',
    message: 'Berekenen...',
    color: 'text-gray-600'
  });

  useEffect(() => {
    try {
      if (!Array.isArray(data) || data.length < 10) {
        setRsi(50);
        setVolumeChange(0);
        setWarning({
          level: 'normal',
          message: `Verzamelen data... (${data?.length || 0}/10 datapunten) - ${Math.max(0, 10 - (data?.length || 0))} meer nodig`,
          color: 'text-gray-600'
        });
        return;
      }

      // Controleer of we echte data hebben
      const hasRealData = data.some(d => 
        d.source === 'live-api' || d.source === 'recent-cache'
      );
      
      if (!hasRealData) {
        setRsi(50);
        setVolumeChange(0);
        setWarning({
          level: 'normal',
          message: `Wachten op echte marktdata... (${data?.length || 0}/10) - Alleen echte prijzen`,
          color: 'text-orange-600'
        });
        return;
      }
      const prices = data
        .map(d => {
          if (!d || typeof d !== 'object') return null;
          return d.price || d.geckoPrice || d.krakenPrice || d.averagePrice;
        })
        .filter((p): p is number => 
          p !== null && 
          p !== undefined && 
          typeof p === 'number' && 
          !isNaN(p) && 
          isFinite(p) && 
          p > 0
        );

      if (prices.length >= 14) {
        const rsiValue = calculateRSI(prices);
        
        if (isFinite(rsiValue) && !isNaN(rsiValue) && rsiValue >= 0 && rsiValue <= 100) {
          setRsi(rsiValue);
          setWarning(getRSIWarningLevel(rsiValue));
        } else {
          setRsi(50);
          setWarning({
            level: 'normal',
            message: 'RSI berekening onbetrouwbaar - wachten op meer data (minimaal 14 datapunten)',
            color: 'text-orange-600'
          });
        }

        // Veilige volume change berekening met meer data
        if (prices.length >= 2) {
          try {
            const currentPrice = prices[prices.length - 1];
            const dayAgoIndex = Math.max(0, prices.length - 24);
            const dayAgoPrice = prices[dayAgoIndex];
            
            if (isFinite(currentPrice) && currentPrice > 0 && 
                isFinite(dayAgoPrice) && dayAgoPrice > 0 && 
                dayAgoPrice !== currentPrice) {
              
              const change = ((currentPrice - dayAgoPrice) / dayAgoPrice) * 100;
              if (isFinite(change) && !isNaN(change)) {
                setVolumeChange(Math.max(-99, Math.min(999, change)));
              } else {
                setVolumeChange(0);
              }
            } else {
              setVolumeChange(0);
            }
          } catch (error) {
            console.warn('Volume change calculation error:', error);
            setVolumeChange(0);
          }
        } else {
          setVolumeChange(0);
        }
      } else {
        setRsi(50);
        setVolumeChange(0);
        setWarning({
          level: 'normal',
          message: `Verzamelen betrouwbare data... (${prices.length}/14)`,
          color: 'text-blue-600'
        });
      }
    } catch (error) {
      console.error('RSI Indicator error:', error);
      setRsi(50);
      setVolumeChange(0);
      setWarning({
        level: 'normal',
        message: 'Fout bij RSI berekening - wachten op nieuwe data',
        color: 'text-red-600'
      });
    }
  }, [data]);

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4" />
          <span className="font-medium">RSI: {rsi.toFixed(1)}</span>
        </div>
        {showVolumePercentage && (
          <div className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            <span className={`font-medium ${
              volumeChange > 5 ? 'text-green-600' : 
              volumeChange < -5 ? 'text-red-600' : 
              'text-gray-500'
            }`}>
              Volume: {volumeChange > 0 ? '+' : ''}{volumeChange.toFixed(2)}%
            </span>
          </div>
        )}
      </div>
      <div className={`text-sm ${warning.color}`}>
        {warning.message}
      </div>
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            rsi >= 70 ? 'bg-red-500' :
            rsi >= 60 ? 'bg-orange-500' :
            rsi <= 30 ? 'bg-green-500' :
            rsi <= 40 ? 'bg-emerald-500' :
            'bg-blue-500'
          }`}
          style={{ width: `${Math.min(100, Math.max(0, rsi))}%` }}
        />
      </div>
    </div>
  );
}