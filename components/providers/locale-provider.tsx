'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from 'react';
import { DICTIONARIES, type TranslationKey } from '@/lib/i18n/dictionaries';
import type { UiLocale } from '@/lib/i18n/languages';

interface LocaleContextValue {
  locale: UiLocale;
  setLocale: (next: UiLocale) => void;
  t: (key: TranslationKey) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

const UI_LOCALE_PREF_KEY = 'sykodoc_ui_locale';
const localeListeners = new Set<() => void>();
let inMemoryLocale: UiLocale | null = null;

function subscribeLocale(listener: () => void) {
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}

function getClientLocaleSnapshot(): UiLocale {
  if (inMemoryLocale) return inMemoryLocale;
  try {
    const saved = window.localStorage.getItem(UI_LOCALE_PREF_KEY);
    if (saved === 'de' || saved === 'en') {
      inMemoryLocale = saved;
      return saved;
    }
  } catch {
    // Storage may be restricted in privacy modes
  }
  return 'de';
}

function getServerLocaleSnapshot(): UiLocale {
  return 'de';
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getClientLocaleSnapshot,
    getServerLocaleSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: UiLocale) => {
    inMemoryLocale = next;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(UI_LOCALE_PREF_KEY, next);
    } catch {
      // Non-critical UI preference
    }
    for (const listener of localeListeners) {
      listener();
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return DICTIONARIES[locale]?.[key] ?? DICTIONARIES.de[key] ?? key;
    },
    [locale]
  );

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider');
  }
  return ctx;
}
