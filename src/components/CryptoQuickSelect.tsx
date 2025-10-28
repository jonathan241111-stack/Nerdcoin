import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCrypto } from '@/context/CryptoContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { X } from 'lucide-react';

interface CryptoQuickSelectProps {
  className?: string;
  maxCoins?: number;
  onSelectCrypto?: (symbol: string) => void;
  selectedCrypto?: string | null;
}

export function CryptoQuickSelect({
  className = '',
  maxCoins = 12,
  onSelectCrypto,
  selectedCrypto: externalSelected
}: CryptoQuickSelectProps) {
  const { cryptoSymbol, setCryptoSymbol } = useCrypto();
  const { currentUser } = useAuth();
  const [quickCoins, setQuickCoins] = useState<string[]>(['BTC', 'ETH']);
  const [sessionId, setSessionId] = useState<string>('');
  const activeSymbol = externalSelected || cryptoSymbol;

  // Generate or retrieve session ID for anonymous users
  useEffect(() => {
    let sid = localStorage.getItem('crypto_session_id');
    if (!sid) {
      sid = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      localStorage.setItem('crypto_session_id', sid);
    }
    setSessionId(sid);
  }, []);

  // Load user preferences from Supabase
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        let query = supabase
          .from('user_crypto_preferences')
          .select('last_selected_crypto, favorite_cryptos');

        if (currentUser) {
          query = query.eq('user_id', currentUser.uid);
        } else if (sessionId) {
          query = query.eq('session_id', sessionId).is('user_id', null);
        } else {
          return;
        }

        const { data, error } = await query.maybeSingle();

        if (error) {
          console.error('Error loading preferences:', error);
          return;
        }

        if (data) {
          const lastCoin = data.last_selected_crypto;
          const favorites = data.favorite_cryptos || [];

          // Always include BTC and ETH, plus last selected coin if different
          const coins = new Set(['BTC', 'ETH']);
          if (lastCoin && lastCoin !== 'BTC' && lastCoin !== 'ETH') {
            coins.add(lastCoin);
          }

          // Add favorites up to maxCoins
          favorites.forEach((coin: string) => {
            if (coins.size < maxCoins && !coins.has(coin)) {
              coins.add(coin);
            }
          });

          setQuickCoins(Array.from(coins));
        }
      } catch (error) {
        console.error('Error in loadPreferences:', error);
      }
    };

    if (sessionId || currentUser) {
      loadPreferences();
    }
  }, [currentUser, sessionId, maxCoins]);

  // Save preference when crypto changes
  useEffect(() => {
    const savePreference = async () => {
      const symbolToSave = externalSelected || cryptoSymbol;
      if (!symbolToSave || (!currentUser && !sessionId)) return;

      try {
        const preferenceData = {
          last_selected_crypto: symbolToSave,
          updated_at: new Date().toISOString(),
        };

        let query = supabase.from('user_crypto_preferences').select('id, favorite_cryptos');

        if (currentUser) {
          query = query.eq('user_id', currentUser.uid);
        } else if (sessionId) {
          query = query.eq('session_id', sessionId).is('user_id', null);
        }

        const { data: existing, error: selectError } = await query.maybeSingle();

        if (selectError) {
          console.error('Error checking existing preference:', selectError);
          return;
        }

        if (existing) {
          // Get current favorites
          const currentFavorites = existing.favorite_cryptos || [];

          // Add the new symbol to favorites if not already there
          const updatedFavorites = [symbolToSave, ...currentFavorites.filter((c: string) => c !== symbolToSave)].slice(0, maxCoins);

          // Update existing preference
          const updateData = currentUser
            ? { ...preferenceData, user_id: currentUser.uid, favorite_cryptos: updatedFavorites }
            : { ...preferenceData, session_id: sessionId, user_id: null, favorite_cryptos: updatedFavorites };

          const { error: updateError } = await supabase
            .from('user_crypto_preferences')
            .update(updateData)
            .eq('id', existing.id);

          if (updateError) {
            console.error('Error updating preference:', updateError);
          }
        } else {
          // Insert new preference with initial favorites
          const initialFavorites = ['BTC', 'ETH', symbolToSave].filter((v, i, a) => a.indexOf(v) === i);

          const insertData = currentUser
            ? { ...preferenceData, user_id: currentUser.uid, favorite_cryptos: initialFavorites }
            : { ...preferenceData, session_id: sessionId, user_id: null, favorite_cryptos: initialFavorites };

          const { error: insertError } = await supabase
            .from('user_crypto_preferences')
            .insert([insertData]);

          if (insertError) {
            console.error('Error inserting preference:', insertError);
          }
        }

        // Update quick coins to include the new selection
        setQuickCoins((prev) => {
          const coins = new Set(['BTC', 'ETH']);
          if (symbolToSave !== 'BTC' && symbolToSave !== 'ETH') {
            coins.add(symbolToSave);
          }
          // Keep previous coins up to maxCoins
          prev.forEach((coin) => {
            if (coins.size < maxCoins && !coins.has(coin)) {
              coins.add(coin);
            }
          });
          return Array.from(coins);
        });
      } catch (error) {
        console.error('Error in savePreference:', error);
      }
    };

    savePreference();
  }, [cryptoSymbol, externalSelected, currentUser, sessionId, maxCoins]);

  const handleCoinSelect = (coin: string) => {
    if (onSelectCrypto) {
      onSelectCrypto(coin);
    } else {
      setCryptoSymbol(coin);
    }
  };

  const handleRemoveCoin = async (coin: string, e: React.MouseEvent) => {
    e.stopPropagation();

    // Don't allow removing BTC or ETH
    if (coin === 'BTC' || coin === 'ETH') return;

    try {
      let query = supabase.from('user_crypto_preferences').select('id, favorite_cryptos');

      if (currentUser) {
        query = query.eq('user_id', currentUser.uid);
      } else if (sessionId) {
        query = query.eq('session_id', sessionId).is('user_id', null);
      }

      const { data: existing } = await query.maybeSingle();

      if (existing) {
        const updatedFavorites = (existing.favorite_cryptos || []).filter((c: string) => c !== coin);

        await supabase
          .from('user_crypto_preferences')
          .update({ favorite_cryptos: updatedFavorites })
          .eq('id', existing.id);

        setQuickCoins(prev => prev.filter(c => c !== coin));
      }
    } catch (error) {
      console.error('Error removing coin:', error);
    }
  };

  return (
    <div className={`flex gap-2 flex-wrap ${className}`}>
      {quickCoins.map((coin) => (
        <Button
          key={coin}
          onClick={() => handleCoinSelect(coin)}
          variant={activeSymbol === coin ? 'default' : 'outline'}
          size="sm"
          className="min-w-[60px] relative group"
        >
          {coin}
          {coin !== 'BTC' && coin !== 'ETH' && (
            <X
              className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => handleRemoveCoin(coin, e)}
            />
          )}
        </Button>
      ))}
    </div>
  );
}
