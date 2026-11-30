import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { en } from './en';
import { es, type Messages } from './es';
import { ko } from './ko';

export type Lang = 'es' | 'en' | 'ko';
export type { Messages };

export const MESSAGES: Record<Lang, Messages> = { es, en, ko };
export const LANGS = Object.keys(MESSAGES) as Lang[];

const LANG_KEY = 'mis-tiempos-lang';

// Idioma guardado; si no hay, el del dispositivo; si no es uno de los nuestros, castellano
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && saved in MESSAGES) return saved as Lang;
  } catch { /* sin almacenamiento */ }
  const device = navigator.languages?.map(l => l.slice(0, 2)).find(l => l in MESSAGES);
  return (device as Lang) || 'es';
}

const I18nContext = createContext<{ t: Messages; lang: Lang; setLang: (l: Lang) => void } | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState(initialLang);
  const t = MESSAGES[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.appName;
  }, [lang, t]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch { /* sin almacenamiento */ }
  };

  return <I18nContext.Provider value={{ t, lang, setLang }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n fuera de I18nProvider');
  return ctx;
}
