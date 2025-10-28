import { Button } from './ui/button';
import { usePoints } from '../context/PointsContext';
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { PointProduct } from '../types';

interface ReportPurchaseModalProps {
  onClose: () => void;
  onPurchase: (productId: string) => void;
}

export function ReportPurchaseModal({ onClose, onPurchase }: ReportPurchaseModalProps) {
  const { products, canAfford } = usePoints();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-semibold dark:text-white">Koop Rapport</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-4 space-y-4">
          {products.map(product => (
            <div
              key={product.id}
              className="border dark:border-gray-700 rounded-lg p-4 hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{product.icon}</span>
                  <h3 className="font-semibold dark:text-white">{product.name}</h3>
                </div>
                <span className="font-bold text-yellow-500 dark:text-yellow-400 flex items-center gap-1">
                  {product.points} punten
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{product.description}</p>
              <Button
                onClick={() => onPurchase(product.id)}
                disabled={!canAfford(product.points)}
                className="w-full"
              >
                {canAfford(product.points) ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Koop Rapport
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Onvoldoende Punten
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-b-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Verdien meer punten door advertenties te bekijken of punten te kopen.
          </p>
        </div>
      </div>
    </div>
  );
}