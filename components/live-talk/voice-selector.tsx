'use client';

import React from 'react';
import { Volume2 } from 'lucide-react';
import type { UiLocale } from '@/lib/i18n/languages';
import type { VoiceProfile } from '@/lib/realtime/voice-client';

interface VoiceSelectorProps {
  value: VoiceProfile;
  onChange: (next: VoiceProfile) => void;
  locale: UiLocale;
  disabled?: boolean;
}

interface LocalizedVoiceCopy {
  legend: string;
  gentleFemale: string;
  gentleFemaleHint: string;
  calmMale: string;
  calmMaleHint: string;
}

const VOICE_COPY: Record<UiLocale, LocalizedVoiceCopy> = {
  en: {
    legend: 'Assistant Voice',
    gentleFemale: 'Gentle Female',
    gentleFemaleHint: 'Warm, unhurried tone',
    calmMale: 'Calm Male',
    calmMaleHint: 'Steady, grounded tone',
  },
  de: {
    legend: 'Stimme des Assistenten',
    gentleFemale: 'Sanfte weibliche Stimme',
    gentleFemaleHint: 'Warm und entschleunigt',
    calmMale: 'Ruhige männliche Stimme',
    calmMaleHint: 'Gesetzt und geerdet',
  },
  fr: {
    legend: 'Voix de l’assistant',
    gentleFemale: 'Voix féminine douce',
    gentleFemaleHint: 'Ton chaleureux et posé',
    calmMale: 'Voix masculine calme',
    calmMaleHint: 'Ton stable et apaisant',
  },
  es: {
    legend: 'Voz del asistente',
    gentleFemale: 'Voz femenina suave',
    gentleFemaleHint: 'Tono cálido y sereno',
    calmMale: 'Voz masculina tranquila',
    calmMaleHint: 'Tono firme y pausado',
  },
  it: {
    legend: 'Voce dell’assistente',
    gentleFemale: 'Voce femminile dolce',
    gentleFemaleHint: 'Tono caldo e pacato',
    calmMale: 'Voce maschile calma',
    calmMaleHint: 'Tono stabile e disteso',
  },
  pt: {
    legend: 'Voz do assistente',
    gentleFemale: 'Voz feminina suave',
    gentleFemaleHint: 'Tom acolhedor e calmo',
    calmMale: 'Voz masculina calma',
    calmMaleHint: 'Tom firme e sereno',
  },
  nl: {
    legend: 'Stem van de assistent',
    gentleFemale: 'Zachte vrouwelijke stem',
    gentleFemaleHint: 'Warm en rustig',
    calmMale: 'Kalme mannelijke stem',
    calmMaleHint: 'Stabiel en geaard',
  },
  pl: {
    legend: 'Głos asystenta',
    gentleFemale: 'Łagodny głos żeński',
    gentleFemaleHint: 'Ciepły i spokojny ton',
    calmMale: 'Spokojny głos męski',
    calmMaleHint: 'Zrównoważony ton',
  },
  ru: {
    legend: 'Голос ассистента',
    gentleFemale: 'Мягкий женский',
    gentleFemaleHint: 'Тёплый, неспешный тон',
    calmMale: 'Спокойный мужской',
    calmMaleHint: 'Ровный, уверенный тон',
  },
  uk: {
    legend: 'Голос асистента',
    gentleFemale: 'М’який жіночий',
    gentleFemaleHint: 'Теплий і спокійний тон',
    calmMale: 'Спокійний чоловічий',
    calmMaleHint: 'Рівний і врівноважений тон',
  },
  tr: {
    legend: 'Asistan Sesi',
    gentleFemale: 'Yumuşak Kadın Sesi',
    gentleFemaleHint: 'Sıcak ve sakin ton',
    calmMale: 'Sakin Erkek Sesi',
    calmMaleHint: 'Dengeli ve dingin ton',
  },
  th: {
    legend: 'เสียงผู้ช่วย',
    gentleFemale: 'เสียงผู้หญิงนุ่มนวล',
    gentleFemaleHint: 'โทนเสียงอบอุ่น ผ่อนคลาย',
    calmMale: 'เสียงผู้ชายสงบ',
    calmMaleHint: 'โทนเสียงสุขุม มั่นคง',
  },
  zh: {
    legend: '助手语音',
    gentleFemale: '温和女声',
    gentleFemaleHint: '温暖、从容的语调',
    calmMale: '沉稳男声',
    calmMaleHint: '平和、踏实的语调',
  },
  ar: {
    legend: 'صوت المساعد',
    gentleFemale: 'صوت أنثوي هادئ',
    gentleFemaleHint: 'نبرة دافئة ومريحة',
    calmMale: 'صوت ذكري هادئ',
    calmMaleHint: 'نبرة متزنة ومطمئنة',
  },
};

/**
 * Accessible native radio-button group for Live Talk voice selection
 * ('Gentle Female' vs 'Calm Male') with full keyboard arrow navigation.
 */
export function VoiceSelector({
  value,
  onChange,
  locale,
  disabled = false,
}: VoiceSelectorProps) {
  const copy = VOICE_COPY[locale] ?? VOICE_COPY.en;

  const options: Array<{
    id: VoiceProfile;
    label: string;
    hint: string;
  }> = [
    {
      id: 'gentle_female',
      label: copy.gentleFemale,
      hint: copy.gentleFemaleHint,
    },
    {
      id: 'calm_male',
      label: copy.calmMale,
      hint: copy.calmMaleHint,
    },
  ];

  return (
    <fieldset
      disabled={disabled}
      className="w-full max-w-xl rounded-2xl border border-[#1c2422]/10 bg-white/60 p-4 text-left space-y-3"
    >
      <legend className="sr-only">{copy.legend}</legend>

      <div className="flex items-center gap-2 text-sm font-medium text-[#1c2422]">
        <Volume2 className="h-4 w-4 text-[#2c4a43] shrink-0" aria-hidden="true" />
        <span>{copy.legend}</span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {options.map((opt) => {
          const checked = value === opt.id;
          return (
            <label
              key={opt.id}
              className={`flex min-h-[52px] items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer ${
                checked
                  ? 'border-[#2c4a43] bg-[#2c4a43] text-[#f8faf9] shadow-xs'
                  : 'border-[#1c2422]/12 bg-white/80 text-[#1c2422] hover:bg-white'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <input
                type="radio"
                name="live-talk-voice-profile"
                value={opt.id}
                checked={checked}
                onChange={() => onChange(opt.id)}
                className="mt-1 h-4 w-4 shrink-0 accent-[#2c4a43] cursor-pointer"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium leading-tight">
                  {opt.label}
                </span>
                <span
                  className={`block text-xs mt-0.5 leading-snug ${
                    checked ? 'text-[#f8faf9]/80' : 'text-[#54625e]'
                  }`}
                >
                  {opt.hint}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
