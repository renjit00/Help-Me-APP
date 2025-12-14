import { useEffect, useState } from 'react';
import { I18nManager } from 'react-native';
import en from '@/localization/en.json';
import ar from '@/localization/ar.json';

export type Language = 'en' | 'ar';

interface I18nContextType {
  language: Language;
  t: (key: string, params?: Record<string, string | number>) => string;
  isRTL: boolean;
  setLanguage: (lang: Language) => void;
}

const translations = {
  en,
  ar,
};

let currentLanguage: Language = 'en';
let listeners: Array<() => void> = [];

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

export function useI18n(): I18nContextType {
  const [language, setLanguageState] = useState<Language>(currentLanguage);
  const [isRTL, setIsRTL] = useState<boolean>(I18nManager.isRTL);

  useEffect(() => {
    const unsubscribe = subscribe(() => {
      setLanguageState(currentLanguage);
      setIsRTL(I18nManager.isRTL);
    });
    return unsubscribe;
  }, []);

  const setLanguage = (lang: Language) => {
    if (currentLanguage === lang) return;
    
    currentLanguage = lang;
    const isRTLNew = lang === 'ar';
    
    I18nManager.forceRTL(isRTLNew);
    notifyListeners();
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let value: any = translations[language];

    for (const k of keys) {
      value = value?.[k];
    }

    if (!value || typeof value !== 'string') {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }

    if (params) {
      let result = value;
      for (const [paramKey, paramValue] of Object.entries(params)) {
        result = result.replace(`{{${paramKey}}}`, String(paramValue));
      }
      return result;
    }

    return value;
  };

  return {
    language,
    t,
    isRTL,
    setLanguage,
  };
}
