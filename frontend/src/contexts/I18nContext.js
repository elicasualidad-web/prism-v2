import { createContext, useContext, useState, useEffect } from 'react';

const I18nContext = createContext();

const LANGUAGES = {
  en: { name: 'English', dir: 'ltr', native: 'English' },
  es: { name: 'Spanish (LATAM)', dir: 'ltr', native: 'Español' },
  pt: { name: 'Portuguese (BR)', dir: 'ltr', native: 'Português' },
  ar: { name: 'Arabic', dir: 'rtl', native: 'العربية' },
  he: { name: 'Hebrew', dir: 'rtl', native: 'עברית' },
  de: { name: 'German', dir: 'ltr', native: 'Deutsch' },
  ja: { name: 'Japanese', dir: 'ltr', native: '日本語' },
  zh: { name: 'Chinese', dir: 'ltr', native: '中文' },
};

// Translation loader — dynamically imports language files
const translationCache = {};
async function loadTranslations(lang) {
  if (translationCache[lang]) return translationCache[lang];
  try {
    const mod = await import(`../i18n/${lang}.json`);
    translationCache[lang] = mod.default || mod;
    return translationCache[lang];
  } catch {
    // Fallback to English
    if (lang !== 'en') {
      const mod = await import('../i18n/en.json');
      translationCache[lang] = mod.default || mod;
      return translationCache[lang];
    }
    return {};
  }
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('prism-lang') || 'en');
  const [translations, setTranslations] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    localStorage.setItem('prism-lang', lang);
    const dir = LANGUAGES[lang]?.dir || 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lang);
    loadTranslations(lang).then(t => { setTranslations(t); setReady(true); });
  }, [lang]);

  // t() function — get translation by dot-path key, fallback to key itself
  const t = (key, params = {}) => {
    const parts = key.split('.');
    let val = translations;
    for (const p of parts) {
      val = val?.[p];
      if (val === undefined) return key; // fallback: return the key
    }
    if (typeof val !== 'string') return key;
    // Replace {{param}} placeholders
    return val.replace(/\{\{(\w+)\}\}/g, (_, k) => params[k] ?? `{{${k}}}`);
  };

  // tRaw() — get any value (including arrays/objects), fallback to null
  const tRaw = (key) => {
    const parts = key.split('.');
    let val = translations;
    for (const p of parts) {
      val = val?.[p];
      if (val === undefined) return null;
    }
    return val ?? null;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t, tRaw, languages: LANGUAGES, ready, dir: LANGUAGES[lang]?.dir || 'ltr' }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
export { LANGUAGES };
