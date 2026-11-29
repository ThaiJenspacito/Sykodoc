'use client';

import React from 'react';
import { Check, Minus } from 'lucide-react';
import type { LifeStageProgress } from '@/lib/server/store';
import type { TranslationKey } from '@/lib/i18n/dictionaries';
import { useLocale } from '@/components/providers/locale-provider';

interface LifeStagesBarProps {
  stages: LifeStageProgress[];
  compact?: boolean;
}

/**
 * Zeigt die 6 biografischen Lebensabschnitte (Geburt, Kleinkind, Vorschule,
 * Schule, Pubertät, Eltern) ruhig und übersichtlich ohne Pill-Überladung.
 * Bewahrt die genaue Bedeutung aus der Beta: Orientierung, keine Aufgabenliste.
 */
export function LifeStagesBar({ stages, compact = false }: LifeStagesBarProps) {
  const { t } = useLocale();

  if (!stages || stages.length === 0) return null;

  const doneCount = stages.filter(
    (s) => s.status === 'abgedeckt' || s.status === 'nicht_erhebbar'
  ).length;
  const pct = Math.round((doneCount / stages.length) * 100);

  return (
    <section
      aria-label={`${t('fortschritt.aria')}: ${pct} %`}
      title={t('fortschritt.hint')}
      className="glass-panel rounded-2xl p-4 sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <p className="text-xs font-medium tracking-wide text-[#54625e]">
          {t('fortschritt.aria')}
        </p>
        <span className="font-mono text-sm font-medium tabular-nums text-[#2c4a43]">
          {pct} %
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {stages.map((stage) => {
          const isDone = stage.status === 'abgedeckt';
          const isEmptyConfirmed = stage.status === 'nicht_erhebbar';
          const fillPct = Math.round(
            Math.max(0, Math.min(1, stage.voll || stage.blass * 0.5)) * 100
          );
          const labelKey = `abschnitt.${stage.key}` as TranslationKey;

          return (
            <div
              key={stage.key}
              className="flex flex-col items-center text-center gap-1.5"
            >
              <div
                className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                  isDone
                    ? 'border-[#2c4a43] bg-[#2c4a43] text-[#f8faf9]'
                    : isEmptyConfirmed
                    ? 'border-[#54625e]/40 bg-[#e6ece9] text-[#54625e]'
                    : fillPct > 0
                    ? 'border-[#2c4a43]/50 bg-[#2c4a43]/12 text-[#2c4a43]'
                    : 'border-[#1c2422]/15 bg-white/70 text-[#54625e]'
                }`}
                aria-hidden="true"
              >
                {isDone ? (
                  <Check className="h-4 w-4" />
                ) : isEmptyConfirmed ? (
                  <Minus className="h-4 w-4" />
                ) : (
                  <span className="font-mono text-[11px] tabular-nums">
                    {fillPct > 0 ? `${fillPct}` : '·'}
                  </span>
                )}
              </div>
              <span
                className={`text-xs leading-tight ${
                  isDone || fillPct > 0
                    ? 'font-medium text-[#1c2422]'
                    : 'text-[#54625e]'
                }`}
              >
                {t(labelKey)}
              </span>
            </div>
          );
        })}
      </div>

      {!compact && (
        <p className="mt-3.5 text-xs leading-relaxed text-[#54625e]">
          {t('fortschritt.hint')}
        </p>
      )}
    </section>
  );
}
