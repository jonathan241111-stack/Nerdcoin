import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { usePoints } from '@/context/PointsContext';
import { X, Coins, Play, CheckCircle } from 'lucide-react';

interface AdModalProps {
  onClose: () => void;
}

export function AdModal({ onClose }: AdModalProps) {
  const { addPoints } = usePoints();
  const [isWatching, setIsWatching] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleWatchAd = () => {
    setIsWatching(true);
    
    // Simulate ad progress
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 10;
        if (newProgress >= 100) {
          clearInterval(interval);
          setIsCompleted(true);
          addPoints(25, 'earn', 'Advertentie bekeken');
          return 100;
        }
        return newProgress;
      });
    }, 300);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-semibold dark:text-white">Verdien Punten</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="hover:bg-gray-100 dark:hover:bg-gray-700"
            disabled={isWatching && !isCompleted}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-6">
          {!isWatching ? (
            <div className="text-center space-y-4">
              <Coins className="h-16 w-16 text-yellow-500 mx-auto" />
              <h3 className="text-lg font-semibold dark:text-white">
                {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
                  'DEV MODE - Gratis Punten' : 'Bekijk een advertentie'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
                  'In development mode krijg je gratis punten voor testing.' : 
                  'Bekijk een korte advertentie om 25 punten te verdienen. Deze punten kun je gebruiken voor premium analyses.'}
              </p>
              <Button
                onClick={handleWatchAd}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white"
              >
                <Play className="h-4 w-4 mr-2" />
                {(import.meta.env.DEV || window.location.hostname === 'localhost') ? 
                  'Krijg Gratis Punten (DEV)' : 'Bekijk Advertentie'}
              </Button>
            </div>
          ) : isCompleted ? (
            <div className="text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
              <h3 className="text-lg font-semibold dark:text-white">Gefeliciteerd!</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Je hebt 25 punten verdiend door het bekijken van de advertentie.
              </p>
              <Button
                onClick={onClose}
                className="w-full bg-green-500 hover:bg-green-600 text-white"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Sluit Venster
              </Button>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="relative mx-auto w-32 h-32 rounded-full border-4 border-gray-200 flex items-center justify-center">
                <div 
                  className="absolute inset-0 rounded-full border-4 border-yellow-500"
                  style={{ 
                    clipPath: `polygon(50% 50%, 50% 0%, ${progress <= 25 ? 50 + progress * 2 : 100}% 0%, ${
                      progress <= 50 ? (progress <= 25 ? 100 : 100) : 100
                    }% ${progress <= 50 ? (progress - 25) * 4 : 100}%, ${
                      progress <= 75 ? (progress <= 50 ? 100 : 100 - (progress - 50) * 4) : 0
                    }% 100%, ${progress <= 75 ? 0 : 0}% ${progress <= 75 ? 100 : 100 - (progress - 75) * 4}%, ${
                      progress <= 25 ? 0 : 0
                    }% ${progress <= 25 ? 0 : 0}%)` 
                  }}
                />
                <span className="text-xl font-bold">{progress}%</span>
              </div>
              <h3 className="text-lg font-semibold dark:text-white">Advertentie wordt afgespeeld</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Even geduld, je verdient 25 punten na het bekijken.
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                <div 
                  className="bg-yellow-500 h-2.5 rounded-full" 
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}