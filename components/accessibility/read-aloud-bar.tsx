'use client';

import React, { useEffect } from 'react';
import { Gauge, Pause, Play, Square, Volume2 } from 'lucide-react';
import {
  getReadAloudCopy,
  readAloudEngine,
  useReadAloud,
} from '@/lib/accessibility/read-aloud';
import { useLocale } from '@/components/providers/locale-provider';

/**
 * Calm, unobtrusive frosted-glass playback bar that only appears while
 * Read-Aloud is active. Supports Pause/Resume, speed toggle, Stop, and Escape key.
 */
export function ReadAloudBar() {
  const { locale } = useLocale();
  const state = useReadAloud();
  const copy = getReadAloudCopy(locale);

  const isVisible =
    state.supported && (state.status === 'speaking' || state.status === 'paused');

  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        readAloudEngine.stop();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible]);

  if (!isVisible) return null;

  const isSpeaking = state.status === 'speaking';
  const speedText =
    state.rate === 0.85
      ? copy.speedCalm
      : state.rate === 1.15
      ? copy.speedBrisk
      : copy.speedNormal;

  return (
    <aside
      role="region"
      aria-label={copy.controlsRegion}
      className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 md:bottom-5"
    >
      <div className="glass-panel rounded-2xl border border-[#2c4a43]/20 bg-white/88 px-3.5 py-2.5 shadow-lg backdrop-blur-md flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2c4a43]/10 text-[#2c4a43]"
          >
            <Volume2 className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p
              role="status"
              aria-live="polite"
              className="truncate text-xs font-semibold text-[#1c2422]"
            >
              {state.activeTitle || (isSpeaking ? copy.speaking : copy.paused)}
            </p>
            <p className="text-[11px] text-[#54625e] tabular-nums">
              {isSpeaking ? copy.speaking : copy.paused}
              {state.totalChunks > 1
                ? ` · ${Math.min(state.chunkIndex + 1, state.totalChunks)} / ${state.totalChunks}`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => readAloudEngine.cycleRate()}
            aria-label={`${copy.speedLabel}: ${speedText}`}
            title={`${copy.speedLabel}: ${speedText}`}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#1c2422]/12 bg-white/80 px-2.5 text-xs font-mono font-medium text-[#1c2422] hover:bg-white transition-colors cursor-pointer"
          >
            <Gauge className="h-3.5 w-3.5 text-[#54625e]" aria-hidden="true" />
            <span>{state.rate}×</span>
          </button>

          <button
            type="button"
            onClick={() =>
              isSpeaking ? readAloudEngine.pause() : readAloudEngine.resume()
            }
            aria-label={isSpeaking ? copy.pause : copy.resume}
            title={isSpeaking ? copy.pause : copy.resume}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#2c4a43] text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer"
          >
            {isSpeaking ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => readAloudEngine.stop()}
            aria-label={copy.stop}
            title={copy.stop}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#8c3d32]/25 bg-white/85 text-[#7a3127] hover:bg-[#8c3d32]/10 transition-colors cursor-pointer"
          >
            <Square className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
