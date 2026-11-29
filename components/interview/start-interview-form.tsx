'use client';

import React, { useState } from 'react';
import { MessageSquare, AudioLines, AlertCircle } from 'lucide-react';
import {
  INTERVIEW_LANGUAGES,
  resolveUiLocaleForInterview,
} from '@/lib/i18n/languages';
import type { InterviewSession, KonfrontationLevel } from '@/lib/server/store';
import { useLocale } from '@/components/providers/locale-provider';
import { useAuth } from '@/components/providers/auth-provider';

interface StartInterviewFormProps {
  onStarted: (session: InterviewSession, mode: 'text' | 'voice') => void;
}

export function StartInterviewForm({ onStarted }: StartInterviewFormProps) {
  const { locale, setLocale, t } = useLocale();
  const { authFetch, user } = useAuth();

  const [name, setName] = useState(user?.displayName ?? '');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [interviewLang, setInterviewLang] = useState<string>(locale);
  const [konfrontation, setKonfrontation] = useState<KonfrontationLevel>('mittel');
  const [forschungConsent, setForschungConsent] = useState(false);

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submittingMode, setSubmittingMode] = useState<'text' | 'voice' | null>(null);

  const handleLangChange = (code: string) => {
    setInterviewLang(code);
    // Bewahrt die Beta-Regel: UI läuft auf DE oder EN, Gespräch in jeder der 13 Sprachen
    setLocale(resolveUiLocaleForInterview(code));
  };

  const submitStart = async (mode: 'text' | 'voice') => {
    setFieldError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFieldError(t('name.missing'));
      return;
    }

    const parsedAge = parseInt(age, 10);
    if (!parsedAge || parsedAge < 10 || parsedAge > 120) {
      setFieldError(t('age.missing'));
      return;
    }

    setSubmittingMode(mode);
    try {
      const res = await authFetch('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({
          name: trimmedName,
          age: parsedAge,
          gender: gender.trim(),
          interviewLang,
          konfrontation,
          forschungConsent,
        }),
      });

      const data = (await res.json()) as {
        session?: InterviewSession;
        error?: string;
      };

      if (!res.ok || !data.session) {
        setFieldError(data.error || t('msg.sendError'));
        return;
      }

      onStarted(data.session, mode);
    } catch {
      setFieldError(t('msg.sendError'));
    } finally {
      setSubmittingMode(null);
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-5 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <h2 className="font-display text-3xl font-medium tracking-tight text-[#1c2422]">
          {t('form.title')}
        </h2>
        <p className="text-sm leading-relaxed text-[#54625e] max-w-2xl">
          {t('form.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="syko-name"
            className="block text-sm font-medium text-[#1c2422]"
          >
            {t('field.name')}
          </label>
          <input
            id="syko-name"
            type="text"
            maxLength={60}
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('name.placeholder')}
            className="w-full min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/80 px-3.5 text-base text-[#1c2422] placeholder:text-[#54625e]/70 focus:border-[#2c4a43]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="syko-age"
            className="block text-sm font-medium text-[#1c2422]"
          >
            {t('field.age')}
          </label>
          <input
            id="syko-age"
            type="number"
            inputMode="numeric"
            min={10}
            max={120}
            step={1}
            autoComplete="off"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder={t('age.placeholder')}
            className="w-full min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/80 px-3.5 text-base tabular-nums text-[#1c2422] placeholder:text-[#54625e]/70 focus:border-[#2c4a43]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="syko-gender"
            className="block text-sm font-medium text-[#1c2422]"
          >
            {t('field.gender')}
          </label>
          <input
            id="syko-gender"
            type="text"
            maxLength={40}
            autoComplete="off"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            placeholder={t('gender.placeholder')}
            className="w-full min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/80 px-3.5 text-base text-[#1c2422] placeholder:text-[#54625e]/70 focus:border-[#2c4a43]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="syko-lang"
            className="block text-sm font-medium text-[#1c2422]"
          >
            {t('field.language')}
          </label>
          <select
            id="syko-lang"
            value={interviewLang}
            onChange={(e) => handleLangChange(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/80 px-3.5 text-base text-[#1c2422] focus:border-[#2c4a43]"
          >
            {INTERVIEW_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="syko-konfrontation"
            className="block text-sm font-medium text-[#1c2422]"
          >
            {t('field.konfrontation')}
          </label>
          <div
            id="syko-konfrontation"
            role="radiogroup"
            aria-label={t('field.konfrontation')}
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
          >
            {(
              [
                { value: 'sanft', label: t('konf.sanft') },
                { value: 'mittel', label: t('konf.mittel') },
                { value: 'hart', label: t('konf.hart') },
              ] as const
            ).map((option) => {
              const selected = konfrontation === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setKonfrontation(option.value)}
                  className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#2c4a43] bg-[#2c4a43] text-[#f8faf9]'
                      : 'border-[#1c2422]/12 bg-white/75 text-[#1c2422] hover:bg-white'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[#54625e]">{t('name.hint')}</p>

      {/* Authentische Opt-in-Einwilligung aus interview.sikodoc.de (Standard: aus) */}
      <label className="flex items-start gap-3.5 rounded-2xl border border-[#1c2422]/10 bg-white/55 p-4 cursor-pointer">
        <input
          type="checkbox"
          checked={forschungConsent}
          onChange={(e) => setForschungConsent(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-[#2c4a43] rounded"
        />
        <span className="text-sm leading-relaxed text-[#1c2422]/90">
          {t('daten.consent')}
        </span>
      </label>

      {fieldError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-[#8c3d32]/25 bg-[#8c3d32]/8 px-4 py-3 text-sm text-[#7a3127]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{fieldError}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 pt-1 sm:flex-row">
        <button
          type="button"
          disabled={submittingMode !== null}
          onClick={() => submitStart('text')}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-[#2c4a43] px-5 py-3 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer disabled:opacity-55"
        >
          <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {submittingMode === 'text' ? t('btn.starting') : t('btn.start')}
          </span>
        </button>

        <button
          type="button"
          disabled={submittingMode !== null}
          onClick={() => submitStart('voice')}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2.5 rounded-xl border border-[#2c4a43]/30 bg-white/80 px-5 py-3 text-sm font-medium text-[#2c4a43] hover:bg-white transition-colors cursor-pointer disabled:opacity-55"
        >
          <AudioLines className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {submittingMode === 'voice'
              ? t('btn.starting')
              : t('btn.startVoice')}
          </span>
        </button>
      </div>
    </div>
  );
}
