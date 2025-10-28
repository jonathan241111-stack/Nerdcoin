import { en } from './en';
import { nl } from './nl';
import { de } from './de';
import { es } from './es';
import { fr } from './fr';

export const translations = {
  en,
  nl,
  de,
  es,
  fr,
};

export const languages = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
] as const;

export type LanguageCode = keyof typeof translations;
