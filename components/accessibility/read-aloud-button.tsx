'use client';

import React from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { getInterviewLanguage } from '@/lib/i18n/languages';
import {
  getReadAloudCopy,
  readAloudEngine,
  useReadAloud,
} from '@/lib/accessibility/read-aloud';
import { useLocale } from '@/components/providers/locale-provider';

interface ReadAloudButtonProps {
  /** Unique identifier for this readable block so active state highlights accurately */
  id: string;
  /** Plain text content to read aloud */
  text: string;
  /** Optional BCP-47 speech language (defaults to active UI locale) */
  speechLang?: string;
  /** Short title shown in the floating playback bar */
  title?: string;
  /** Optional custom button label */
  label?: string;
  /** Visual variant: 'button' for sections/pages/reports, 'compact' for individual chat messages */
  variant?: 'button' | 'compact';
  className?: string;
}

/**
 * Calm, keyboard-accessible Read-Aloud control (never auto-plays; strictly click-initiated).
 */
export function ReadAloudButton({
  id,
  text,
  speechLang,
  title,
  label,
  variant = 'button',
  className = '',
}: ReadAloudButtonProps) {
  const { locale } = useLocale();
  const state = useReadAloud();
  const copy = getReadAloudCopy(locale);

  const effectiveLang = speechLang || getInterviewLanguage(locale).bcp47;
  const isActive = state.activeId === id;
  const isSpeaking = isActive && state.status === 'speaking';
  const isPaused = isActive && state.status === 'paused';

  if (!state.supported) {
    return null;
  }

  const handlePrimaryClick = () => {
    if (isSpeaking) {
      readAloudEngine.pause();
    } else if (isPaused) {
      readAloudEngine.resume();
    } else {
      readAloudEngine.speak(id, text, effectiveLang, title || label);
    }
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    readAloudEngine.stop();
  };

  const idleLabel = label || copy.readAloud;
  const ariaLabel = isSpeaking
    ? copy.pause
    : isPaused
    ? copy.resume
    : title
    ? `${idleLabel}: ${title}`
    : idleLabel;

  if (variant === 'compact') {
    return (
      <span className={`inline-flex items-center gap-1 ${className}`}>
        <button
          type="button"
          onClick={handlePrimaryClick}
          aria-label={ariaLabel}
          aria-pressed={isActive}
          title={ariaLabel}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
            isActive
              ? 'bg-[#2c4a43]/12 text-[#2c4a43]'
              : 'text-[#54625e] hover:bg-[#1c2422]/[0.05] hover:text-[#1c2422]'
          }`}
        >
          {isSpeaking ? (
            <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : isPaused ? (
            <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {isSpeaking ? copy.pause : isPaused ? copy.resume : idleLabel}
          </span>
        </button>

        {isActive && (
          <button
            type="button"
            onClick={handleStop}
            aria-label={copy.stop}
            title={copy.stop}
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#54625e] hover:bg-[#8c3d32]/10 hover:text-[#7a3127] transition-colors cursor-pointer"
          >
            <Square className="h-3 w-3 shrink-0" aria-hidden="true" />
          </button>
        )}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={handlePrimaryClick}
        aria-label={ariaLabel}
        aria-pressed={isActive}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          isActive
            ? 'border-[#2c4a43] bg-[#2c4a43] text-[#f8faf9] hover:bg-[#213833]'
            : 'border-[#1c2422]/12 bg-white/75 text-[#1c2422] hover:bg-white'
        }`}
      >
        {isSpeaking ? (
          <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : isPaused ? (
          <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Volume2
            className={`h-4 w-4 shrink-0 ${
              isActive ? 'text-[#f8faf9]' : 'text-[#2c4a43]'
            }`}
            aria-hidden="true"
          />
        )}
        <span>
          {isSpeaking ? copy.pause : isPaused ? copy.resume : idleLabel}
        </span>
      </button>

      {isActive && (
        <button
          type="button"
          onClick={handleStop}
          aria-label={copy.stop}
          title={copy.stop}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#8c3d32]/25 bg-white/85 text-[#7a3127] hover:bg-[#8c3d32]/10 transition-colors cursor-pointer"
        >
          <Square className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
