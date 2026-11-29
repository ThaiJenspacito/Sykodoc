'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, Minus } from 'lucide-react';
import type { LifeStageProgress } from '@/lib/server/store';
import type { TranslationKey } from '@/lib/i18n/dictionaries';
import {
  mapSessionToProgressCategories,
  type ProgressCategoryConfig,
} from '@/lib/server/progress-config';
import { useLocale } from '@/components/providers/locale-provider';

interface LifeStagesBarProps {
  stages: LifeStageProgress[];
  compact?: boolean;
}

/**
 * Zeigt den individuellen Gesprächsfortschritt sowohl als konfigurierbaren
 * segmentierten Ladebalken (aus dem Backend-Admin-Board) als auch mit klaren
 * biografischen Orientierungsabschnitten.
 */
export function LifeStagesBar({ stages, compact = false }: LifeStagesBarProps) {
  const { t } = useLocale();
  const [configCategories, setConfigCategories] = useState<
    ProgressCategoryConfig[] | null
  >(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/progress-config', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          categories?: ProgressCategoryConfig[];
        };
        if (!cancelled && Array.isArray(data.categories)) {
          setConfigCategories(data.categories);
        }
      })
      .catch(() => {
        // Fallback smoothly to default 6-stage display
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const weightedSegments = useMemo(() => {
    if (!configCategories) return null;
    const mapped = mapSessionToProgressCategories(stages, configCategories);
    const visible = mapped.filter((c) => c.visible);
    if (visible.length === 0) return null;
    const totalWeight = visible.reduce((sum, c) => sum + c.weight, 0) || 1;
    let weightedFill = 0;
    for (const c of visible) {
      const fill = Math.min(c.material / c.threshold, 1);
      weightedFill += (c.weight / totalWeight) * fill;
    }
    return {
      items: visible,
      totalWeight,
      pct: Math.round(weightedFill * 100),
    };
  }, [configCategories, stages]);

  if (!stages || stages.length === 0) return null;

  const doneCount = stages.filter(
    (s) => s.status === 'abgedeckt' || s.status === 'nicht_erhebbar'
  ).length;
  const fallbackPct = Math.round((doneCount / stages.length) * 100);
  const displayPct = weightedSegments ? weightedSegments.pct : fallbackPct;

  return (
    <section
      aria-label={`${t('fortschritt.aria')}: ${displayPct} %`}
      title={t('fortschritt.hint')}
      className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-xs font-medium tracking-wide text-[#54625e]">
          {t('fortschritt.aria')}
        </p>
        <span className="font-mono text-sm font-medium tabular-nums text-[#2c4a43]">
          {displayPct} %
        </span>
      </div>

      {/* Dynamisch im Backend konfigurierbarer gewichteter Segment-Ladebalken */}
      {weightedSegments && (
        <div className="flex h-7 w-full overflow-hidden rounded-lg border border-[#1c2422]/10 bg-[#1c2422]/[0.05]">
          {weightedSegments.items.map((seg) => {
            const fillPct = Math.min(seg.material / seg.threshold, 1) * 100;
            const basisPct = (seg.weight / weightedSegments.totalWeight) * 100;
            const displayLabel = seg.stageKey
              ? t(`abschnitt.${seg.stageKey}` as TranslationKey)
              : seg.name;
            return (
              <div
                key={seg.id}
                style={{ flexBasis: `${basisPct}%` }}
                className="relative flex h-full items-center justify-center border-r border-white/70 last:border-r-0 transition-[flex-basis] duration-300"
              >
                <span
                  style={{
                    width: `${fillPct}%`,
                    backgroundColor: seg.color,
                  }}
                  className="absolute inset-y-0 left-0 opacity-85 transition-[width] duration-500"
                />
                <span className="relative z-10 truncate px-1.5 text-[10px] font-semibold text-[#1c2422]">
                  {displayLabel}
                </span>
              </div>
            );
          })}
        </div>
      )}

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
        <p className="text-xs leading-relaxed text-[#54625e]">
          {t('fortschritt.hint')}
        </p>
      )}
    </section>
  );
}
