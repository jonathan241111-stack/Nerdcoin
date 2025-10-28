import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ArrowLeft, User, Star, Settings as SettingsIcon, History, BarChart2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { UserSettings } from '../components/UserSettings';
import { UserFavorites } from '../components/UserFavorites';
import { AuthModal } from '../components/auth/AuthModal';
import { t } from '../lib/translations';

export default function Profile() {
  const navigate = useNavigate();
  const { currentUser, userData } = useAuth();
  const [activeTab, setActiveTab] = useState<'settings' | 'favorites' | 'history'>('settings');
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (!currentUser) {
    return (
      <div className="p-4 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="hover:bg-gray-100"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t.common.back || 'Back'}
            </Button>
            <Button
              onClick={() => navigate('/assets')}
              variant="outline"
              className="hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <BarChart2 className="h-4 w-4 mr-2" />
              Assets
            </Button>
            <ThemeToggle />
          </div>
          
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="text-center py-8">
                <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-700 mb-2">{t.auth.loginRequired || 'Login Required'}</h2>
                <p className="text-gray-500 mb-6">
                  {t.auth.loginMessage || 'Please login to view your profile'}
                </p>
                <Button
                  onClick={() => setShowAuthModal(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {t.auth.login} / {t.auth.register}
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <AuthModal 
            isOpen={showAuthModal} 
            onClose={() => setShowAuthModal(false)} 
          />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button
            onClick={() => navigate('/')}
            variant="outline"
            className="hover:bg-gray-100"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Terug naar Dashboard
          </Button>
          <Button
            onClick={() => navigate('/assets')}
            variant="outline"
            className="hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <BarChart2 className="h-4 w-4 mr-2" />
            Assets
          </Button>
          <ThemeToggle />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold mb-4">
                    {currentUser.displayName?.charAt(0) || currentUser.email?.charAt(0) || 'U'}
                  </div>
                  <h2 className="text-xl font-bold">{currentUser.displayName}</h2>
                  <p className="text-gray-500 mb-6">{currentUser.email}</p>
                  
                  <div className="w-full space-y-2">
                    <Button
                      variant={activeTab === 'settings' ? 'default' : 'outline'}
                      className="w-full justify-start"
                      onClick={() => setActiveTab('settings')}
                    >
                      <SettingsIcon className="h-4 w-4 mr-2" />
                      {t.settings.title}
                    </Button>
                    
                    <Button
                      variant={activeTab === 'favorites' ? 'default' : 'outline'}
                      className="w-full justify-start"
                      onClick={() => setActiveTab('favorites')}
                    >
                      <Star className="h-4 w-4 mr-2" />
                      {t.favorites.title}
                      {userData?.favorites?.length > 0 && (
                        <span className="ml-auto bg-gray-100 text-gray-800 text-xs font-medium px-2 py-0.5 rounded-full">
                          {userData.favorites.length}
                        </span>
                      )}
                    </Button>
                    
                    <Button
                      variant={activeTab === 'history' ? 'default' : 'outline'}
                      className="w-full justify-start"
                      onClick={() => setActiveTab('history')}
                    >
                      <History className="h-4 w-4 mr-2" />
                      {t.points.history}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="md:col-span-2">
            {activeTab === 'settings' && <UserSettings />}
            {activeTab === 'favorites' && <UserFavorites />}
            {activeTab === 'history' && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <History className="h-5 w-5 text-gray-600" />
                    {t.points.history}
                  </h3>

                  <div className="text-center py-8 text-gray-500">
                    <p>{t.common.comingSoon || 'Coming soon'}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}