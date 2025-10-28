import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, LanguageCode, languages } from '../locales';
import { TranslationKeys } from '../locales/en';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationKeys;
  languages: typeof languages;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const stored = localStorage.getItem('language');
    if (stored && stored in translations) {
      return stored as LanguageCode;
    }
    const browserLang = navigator.language.split('-')[0];
    return (browserLang in translations ? browserLang : 'en') as LanguageCode;
  });

  const setLanguage = (lang: LanguageCode) => {
    const validLanguages: LanguageCode[] = ['en', 'nl', 'de', 'es', 'fr'];
    if (!validLanguages.includes(lang)) {
      console.error('Invalid language code:', lang);
      return;
    }

    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const value: LanguageContextType = {
    language,
    setLanguage,
    t: translations[language],
    languages,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
