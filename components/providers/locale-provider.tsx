'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from 'react';
import { DICTIONARIES, type TranslationKey } from '@/lib/i18n/dictionaries';
import {
  getInterviewLanguage,
  isUiLocale,
  type UiLocale,
} from '@/lib/i18n/languages';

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
    if (isUiLocale(saved)) {
      inMemoryLocale = saved;
      return saved;
    }
  } catch {
    // Storage may be restricted in privacy modes
  }
  return 'en';
}

function getServerLocaleSnapshot(): UiLocale {
  return 'en';
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getClientLocaleSnapshot,
    getServerLocaleSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getInterviewLanguage(locale).dir;
  }, [locale]);

  useEffect(() => {
    const RELOAD_GUARD_KEY = 'sykodoc_chunk_reload_ts';
    const maybeRecoverFromChunkError = (msg: string) => {
      if (
        msg.includes('ChunkLoadError') ||
        msg.includes('Loading chunk') ||
        msg.includes('Failed to fetch dynamically imported module')
      ) {
        try {
          const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
          const now = Date.now();
          if (now - last > 10000) {
            window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
            window.location.reload();
          }
        } catch {
          window.location.reload();
        }
      }
    };

    const onError = (event: ErrorEvent) => {
      const msg = `${event.error?.name || ''} ${event.error?.message || event.message || ''}`;
      maybeRecoverFromChunkError(msg);
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg = `${reason?.name || ''} ${reason?.message || String(reason || '')}`;
      maybeRecoverFromChunkError(msg);
    };

    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, []);

  const setLocale = useCallback((next: UiLocale) => {
    inMemoryLocale = next;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
      document.documentElement.dir = getInterviewLanguage(next).dir;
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
      return DICTIONARIES[locale]?.[key] ?? DICTIONARIES.en[key] ?? key;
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
