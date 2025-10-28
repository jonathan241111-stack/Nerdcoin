import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { Newspaper, BarChart2, Wallet, TrendingUp } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { UserProfileButton } from './auth/UserProfileButton';
import { CurrencySelector } from './CurrencySelector';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';

export function NavigationHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="w-full bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white hidden sm:block">
              {t.trading.dashboard}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={isActive('/') ? 'default' : 'outline'}
              size="sm"
              onClick={() => navigate('/')}
              className={isActive('/') ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              <BarChart2 className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t.nav.trading}</span>
            </Button>

            <Button
              variant={isActive('/ai-news') ? 'default' : 'outline'}
              size="sm"
              onClick={() => navigate('/ai-news')}
              className={isActive('/ai-news') ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              <Newspaper className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t.nav.aiNews}</span>
            </Button>

            <Button
              variant={isActive('/analysis') ? 'default' : 'outline'}
              size="sm"
              onClick={() => navigate('/analysis')}
              className={isActive('/analysis') ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              <TrendingUp className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t.nav.analysis}</span>
            </Button>

            <Button
              variant={isActive('/assets') ? 'default' : 'outline'}
              size="sm"
              onClick={() => navigate('/assets')}
              className={isActive('/assets') ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              <Wallet className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t.nav.assets}</span>
            </Button>

            <div className="border-l border-gray-300 dark:border-gray-600 h-6 mx-2" />

            <UserProfileButton />
            <CurrencySelector />
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </div>
  );
}
