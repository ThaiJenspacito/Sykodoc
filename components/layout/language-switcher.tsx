'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useLocale } from '@/components/providers/locale-provider';
import {
  INTERVIEW_LANGUAGES,
  getInterviewLanguage,
} from '@/lib/i18n/languages';

/**
 * Ruhiger, barrierefreier Sprachumschalter für alle 13 Sykodoc-Sprachpakete
 * (inkl. Deutsch, English, ไทย, العربية mit automatischer RTL-Umschaltung).
 */
export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const current = getInterviewLanguage(locale);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('lang.switchAria')}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1c2422]/12 bg-white/75 px-3 py-2 text-xs sm:text-sm font-medium text-[#1c2422] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Globe className="h-4 w-4 text-[#2c4a43] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{current.label}</span>
        <span className="sm:hidden">{current.shortLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#54625e] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('lang.switchAria')}
          className="absolute end-0 mt-2 w-64 sm:w-[360px] max-h-[70dvh] overflow-y-auto rounded-2xl border border-[#1c2422]/12 bg-[#f8faf9]/95 backdrop-blur-md p-2 shadow-lg z-50 grid grid-cols-1 sm:grid-cols-2 gap-1"
        >
          {INTERVIEW_LANGUAGES.map((lang) => {
            const active = lang.code === locale;
            const showEnglishHint =
              lang.englishName.toLowerCase() !== lang.label.toLowerCase() &&
              /[^\u0000-\u024F]/.test(lang.label);
            return (
              <li key={lang.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    setLocale(lang.code);
                    setOpen(false);
                  }}
                  dir={lang.dir}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2c4a43] text-[#f8faf9] font-medium'
                      : 'text-[#1c2422] hover:bg-[#1c2422]/[0.06]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`font-mono text-[11px] uppercase shrink-0 ${
                        active ? 'text-[#f8faf9]/80' : 'text-[#54625e]'
                      }`}
                    >
                      {lang.shortLabel}
                    </span>
                    <span className="truncate">
                      {lang.label}
                      {showEnglishHint && (
                        <span
                          className={`ms-1.5 text-[11px] font-normal ${
                            active ? 'text-[#f8faf9]/75' : 'text-[#54625e]'
                          }`}
                        >
                          {lang.englishName.split(' ')[0]}
                        </span>
                      )}
                    </span>
                  </span>
                  {active && (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
