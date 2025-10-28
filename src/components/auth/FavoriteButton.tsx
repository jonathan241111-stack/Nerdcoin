import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Star, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { addToFavorites, removeFromFavorites } from '../../lib/firebase';
import { AuthModal } from './AuthModal';

interface FavoriteButtonProps {
  cryptoSymbol: string;
}

export function FavoriteButton({ cryptoSymbol }: FavoriteButtonProps) {
  const { currentUser, userData, refreshUserData } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    if (userData?.favorites) {
      setIsFavorite(userData.favorites.includes(cryptoSymbol));
    }
  }, [userData, cryptoSymbol]);

  const handleToggleFavorite = async () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    setIsLoading(true);
    
    try {
      if (isFavorite) {
        await removeFromFavorites(currentUser.uid, cryptoSymbol);
      } else {
        await addToFavorites(currentUser.uid, cryptoSymbol);
      }
      
      // Refresh user data to update favorites
      await refreshUserData();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={handleToggleFavorite}
        className={`h-8 w-8 p-0 ${isFavorite ? 'bg-yellow-50' : ''}`}
        disabled={isLoading}
        title={isFavorite ? "Verwijder uit favorieten" : "Voeg toe aan favorieten"}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Star className={`h-4 w-4 ${isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
        )}
      </Button>
      
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </>
  );
}