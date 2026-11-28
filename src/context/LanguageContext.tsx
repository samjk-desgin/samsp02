import React, { createContext, useContext, useEffect, useState } from 'react';
import { arDictionary } from '../i18n/ar';
import { enDictionary } from '../i18n/en';
import { TranslationDictionary } from '../i18n/types';
import { BilingualText, Language } from '../types/socialSecurity';

interface LanguageContextValue {
  language: Language;
  dir: 'rtl' | 'ltr';
  t: TranslationDictionary;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  pickText: (bilingual: BilingualText) => string;
  formatNumber: (value: number, fractionDigits?: number) => string;
  formatCurrency: (value: number) => string;
  formatPercent: (rate: number) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'socialytics_language';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'ar') {
        return saved;
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
    return 'ar';
  });

  const dir: 'rtl' | 'ltr' = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage access errors
    }
  }, [language, dir]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const t = language === 'ar' ? arDictionary : enDictionary;

  const pickText = (bilingual: BilingualText) =>
    language === 'ar' ? bilingual.ar : bilingual.en;

  const formatNumber = (value: number, fractionDigits = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(value);
  };

  const formatCurrency = (value: number) => {
    const formatted = formatNumber(value, 2);
    return language === 'ar' ? `${formatted} د.أ` : `${formatted} JOD`;
  };

  const formatPercent = (rate: number) => {
    const pct = (rate * 100).toFixed(1).replace(/\.0$/, '');
    return `${pct}%`;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        dir,
        t,
        setLanguage,
        toggleLanguage,
        pickText,
        formatNumber,
        formatCurrency,
        formatPercent,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
