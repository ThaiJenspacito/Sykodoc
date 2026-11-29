'use client';

import React from 'react';
import { useLocale } from '@/components/providers/locale-provider';
import type { UiLocale } from '@/lib/i18n/languages';

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  const options: Array<{ code: UiLocale; label: string }> = [
    { code: 'de', label: 'DE' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <div
      role="group"
      aria-label={t('lang.switchAria')}
      className={`inline-flex items-center rounded-xl bg-[#1c2422]/[0.05] p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = locale === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLocale(opt.code)}
            aria-pressed={active}
            className={`min-h-[36px] min-w-[40px] px-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-white text-[#1c2422] shadow-xs'
                : 'text-[#54625e] hover:text-[#1c2422]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
