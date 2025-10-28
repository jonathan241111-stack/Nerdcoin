import React from 'react';
import { Globe } from 'lucide-react';
import { Button } from './ui/button';

export function LanguageSwitcher() {
  const currentLang = import.meta.env.VITE_APP_LANG || 'nl';
  const currentPath = window.location.pathname;

  const switchLanguage = () => {
    const targetLang = currentLang === 'en' ? 'nl' : 'en';
    const baseUrl = window.location.origin;
    const newUrl = `${baseUrl}/${targetLang}${currentPath}`;

    localStorage.setItem('lastPath', currentPath);

    window.location.href = newUrl;
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={switchLanguage}
      className="flex items-center gap-2"
    >
      <Globe className="w-4 h-4" />
      <span className="text-lg">{currentLang === 'en' ? '🇬🇧' : '🇳🇱'}</span>
      <span className="hidden sm:inline">
        {currentLang === 'en' ? 'English' : 'Nederlands'}
      </span>
    </Button>
  );
}
