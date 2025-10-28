import { Button } from './ui/button';
import { usePoints } from '../context/PointsContext';
import { Coins, History } from 'lucide-react';
import { useState } from 'react';

export function PointsDisplay() {
  const { points } = usePoints();
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        className="flex items-center gap-2"
        onClick={() => setShowHistory(!showHistory)}
      >
        <Coins className="h-4 w-4 text-yellow-500" />
        <span className="font-bold">
          {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
            '∞' : points.total}
        </span>
        <History className="h-4 w-4" />
      </Button>

      {showHistory && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-2">Punten Geschiedenis</h3>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {points.history.map(transaction => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded"
                >
                  <div>
                    <p className="text-sm font-medium">{transaction.description}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(transaction.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <span className={`font-bold ${
                    transaction.type === 'spend' ? 'text-red-500' : 'text-green-500'
                  }`}>
                    {transaction.type === 'spend' ? '-' : '+'}
                    {Math.abs(transaction.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}