import { createContext, useContext, useState } from 'react';
import en from '../i18n/en.json';
import hi from '../i18n/hi.json';

const dict = { en, hi };
const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('lang') || 'en'; } catch { return 'en'; }
  });

  const switchLang = (l) => {
    setLang(l);
    try { localStorage.setItem('lang', l); } catch { /* ignore */ }
    document.documentElement.lang = l;
  };

  // Falls back to English, then to the key itself
  const t = (key) => dict[lang]?.[key] ?? dict.en[key] ?? key;

  return <LangContext.Provider value={{ lang, switchLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
