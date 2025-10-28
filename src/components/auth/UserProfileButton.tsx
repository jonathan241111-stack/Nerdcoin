import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { User as UserIcon, LogOut, Settings, Star, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { logoutUser } from '../../lib/firebase';
import { AuthModal } from './AuthModal';
import { useNavigate } from 'react-router-dom';
import { t } from '../../lib/translations';

export function UserProfileButton() {
  const { currentUser, userData } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    setShowDropdown(false);
  };

  if (!currentUser) {
    return (
      <>
        <Button 
          onClick={() => setShowAuthModal(true)}
          className="flex items-center gap-2"
        >
          <UserIcon className="h-4 w-4" />
          {t.auth.login}
        </Button>
        
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
        />
      </>
    );
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        className="flex items-center gap-2"
        onClick={() => setShowDropdown(!showDropdown)}
      >
        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
          {currentUser.displayName?.charAt(0) || currentUser.email?.charAt(0) || 'U'}
        </div>
        <span className="max-w-[100px] truncate">
          {currentUser.displayName || currentUser.email?.split('@')[0]}
        </span>
        <ChevronDown className="h-4 w-4" />
      </Button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
              {currentUser.displayName}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
              {currentUser.email}
            </p>
          </div>
          
          <div className="p-2">
            <button
              className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
              onClick={() => {
                setShowDropdown(false);
                navigate('/profile');
              }}
            >
              <Settings className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              {t.auth.profileSettings}
            </button>
            
            <button
              className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
              onClick={() => {
                setShowDropdown(false);
                navigate('/profile');
              }}
            >
              <Star className="h-4 w-4 text-yellow-500" />
              {t.favorites.title}
              {userData?.favorites?.length > 0 && (
                <span className="ml-auto bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-medium px-2 py-0.5 rounded-full">
                  {userData.favorites.length}
                </span>
              )}
            </button>
            
            <button
              className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-red-600 dark:text-red-400"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              {t.auth.logout}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}