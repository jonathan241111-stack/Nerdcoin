import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Settings, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { saveUserSettings } from '../lib/firebase';

export function UserSettings() {
  const { currentUser, userData, refreshUserData } = useAuth();
  const [defaultCrypto, setDefaultCrypto] = useState('BTC');
  const [refreshInterval, setRefreshInterval] = useState('30');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (userData?.settings) {
      setDefaultCrypto(userData.settings.defaultCrypto || 'BTC');
      setRefreshInterval(userData.settings.refreshInterval?.toString() || '30');
      setAutoRefresh(userData.settings.autoRefresh !== false);
      setTheme(userData.settings.theme || 'light');
    }
  }, [userData]);

  const handleSaveSettings = async () => {
    if (!currentUser) return;
    
    setIsLoading(true);
    setIsSaved(false);
    
    try {
      const settings = {
        defaultCrypto,
        refreshInterval: parseInt(refreshInterval, 10),
        autoRefresh,
        theme
      };
      
      await saveUserSettings(currentUser.uid, settings);
      await refreshUserData();
      
      setIsSaved(true);
      
      // Reset saved indicator after 3 seconds
      setTimeout(() => {
        setIsSaved(false);
      }, 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Settings className="h-5 w-5 text-gray-600" />
          Persoonlijke Instellingen
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Standaard Crypto
            </label>
            <Input
              type="text"
              value={defaultCrypto}
              onChange={(e) => setDefaultCrypto(e.target.value.toUpperCase())}
              placeholder="BTC"
              className="h-9"
              maxLength={10}
            />
            <p className="text-xs text-gray-500 mt-1">
              Deze crypto wordt standaard geladen bij het openen van de app
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ververs Interval (seconden)
            </label>
            <Input
              type="number"
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(e.target.value)}
              placeholder="30"
              className="h-9"
              min="5"
              max="300"
            />
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="autoRefresh"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="autoRefresh" className="ml-2 block text-sm text-gray-700">
              Automatisch verversen
            </label>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Thema
            </label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={theme === 'light' ? 'default' : 'outline'}
                onClick={() => setTheme('light')}
                className="flex-1"
              >
                Licht
              </Button>
              <Button
                type="button"
                variant={theme === 'dark' ? 'default' : 'outline'}
                onClick={() => setTheme('dark')}
                className="flex-1"
              >
                Donker
              </Button>
            </div>
          </div>
          
          <Button
            onClick={handleSaveSettings}
            disabled={isLoading}
            className="w-full mt-4"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Opslaan...
              </>
            ) : isSaved ? (
              <>
                <Save className="h-4 w-4 mr-2 text-green-500" />
                Opgeslagen!
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Instellingen opslaan
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}