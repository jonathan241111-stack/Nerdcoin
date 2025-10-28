import { t as enTranslations } from '../translations-en';
import { t as nlTranslations } from '../translations-nl';

const LANG = import.meta.env.VITE_APP_LANG || 'nl';

export const t = LANG === 'en' ? enTranslations : nlTranslations;

export const currentLanguage = LANG;
