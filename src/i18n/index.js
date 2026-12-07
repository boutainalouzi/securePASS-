import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.js';
import fr from './locales/fr.js';
import ar from './locales/ar.js';
import es from './locales/es.js';
import de from './locales/de.js';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', flag: 'EN' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', flag: 'FR' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', flag: 'AR' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', flag: 'ES' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr', flag: 'DE' },
];

export const STORAGE_LANG_KEY = 'securepass_lang';

export function getSavedLanguage() {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access failures
  }
  return 'en';
}

export function applyDocumentDirection(langCode) {
  if (typeof document === 'undefined') return;
  const lang = SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || SUPPORTED_LANGUAGES[0];
  document.documentElement.lang = lang.code;
  document.documentElement.dir = lang.dir;
}

const initialLang = getSavedLanguage();
applyDocumentDirection(initialLang);

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
    ar: { translation: ar },
    es: { translation: es },
    de: { translation: de },
  },
  lng: initialLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  applyDocumentDirection(lng);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lng);
    } catch {
      // Ignore storage access failures
    }
  }
});

export default i18n;
