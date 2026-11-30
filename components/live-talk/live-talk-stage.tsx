'use client';

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Link from 'next/link';
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Square,
  Send,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  MessageSquare,
  AlertCircle,
} from 'lucide-react';
import {
  DEFAULT_VOICE_PROFILE,
  isVoiceProfile,
  RealtimeVoiceClient,
  type LiveTalkState,
  type LiveTalkTurnResponse,
  type VoiceProfile,
} from '@/lib/realtime/voice-client';
import { getInterviewLanguage } from '@/lib/i18n/languages';
import type { InterviewSession } from '@/lib/server/store';
import type { TranslationKey } from '@/lib/i18n/dictionaries';
import { useLocale } from '@/components/providers/locale-provider';
import { useAuth } from '@/components/providers/auth-provider';
import { LifeStagesBar } from '@/components/interview/life-stages-bar';
import { ReportCard } from '@/components/interview/report-card';
import { VoiceDictationField } from '@/components/dictation/voice-dictation-field';
import { VoiceSelector } from '@/components/live-talk/voice-selector';
import { ReadAloudButton } from '@/components/accessibility/read-aloud-button';
import { readAloudEngine } from '@/lib/accessibility/read-aloud';

interface LiveTalkStageProps {
  session: InterviewSession;
  onSessionChange: (next: InterviewSession) => void;
}

const VOICE_PREF_STORAGE_KEY = 'sykodoc_live_talk_voice';
const voicePrefListeners = new Set<() => void>();
const inMemoryVoicePrefs = new Map<string, VoiceProfile>();

function getScopedVoiceKey(userId?: string): string {
  return userId ? `${VOICE_PREF_STORAGE_KEY}:${userId}` : VOICE_PREF_STORAGE_KEY;
}

function subscribeVoicePref(listener: () => void) {
  voicePrefListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key.startsWith(VOICE_PREF_STORAGE_KEY)) {
      inMemoryVoicePrefs.clear();
      listener();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    voicePrefListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function readStoredVoiceProfile(userId?: string): VoiceProfile {
  const scopedKey = getScopedVoiceKey(userId);
  const cached = inMemoryVoicePrefs.get(scopedKey);
  if (cached) return cached;

  try {
    const scopedSaved = window.localStorage.getItem(scopedKey);
    if (isVoiceProfile(scopedSaved)) {
      inMemoryVoicePrefs.set(scopedKey, scopedSaved);
      return scopedSaved;
    }
    if (userId) {
      const globalSaved = window.localStorage.getItem(VOICE_PREF_STORAGE_KEY);
      if (isVoiceProfile(globalSaved)) {
        inMemoryVoicePrefs.set(scopedKey, globalSaved);
        return globalSaved;
      }
    }
  } catch {
    // Storage may be restricted in privacy modes
  }

  return DEFAULT_VOICE_PROFILE;
}

function writeStoredVoiceProfile(next: VoiceProfile, userId?: string) {
  const scopedKey = getScopedVoiceKey(userId);
  inMemoryVoicePrefs.set(scopedKey, next);
  inMemoryVoicePrefs.set(VOICE_PREF_STORAGE_KEY, next);

  try {
    window.localStorage.setItem(VOICE_PREF_STORAGE_KEY, next);
    if (userId) {
      window.localStorage.setItem(scopedKey, next);
    }
  } catch {
    // Non-critical UI preference
  }

  for (const listener of voicePrefListeners) {
    listener();
  }
}

function getServerVoiceSnapshot(): VoiceProfile {
  return DEFAULT_VOICE_PROFILE;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export function LiveTalkStage({
  session,
  onSessionChange,
}: LiveTalkStageProps) {
  const { locale, t } = useLocale();
  const { user, authFetch } = useAuth();
  const userId = user?.id;

  const [state, setState] = useState<LiveTalkState>('disconnected');
  const voiceProfile = useSyncExternalStore(
    subscribeVoicePref,
    useCallback(() => readStoredVoiceProfile(userId), [userId]),
    getServerVoiceSnapshot
  );
  const [muted, setMuted] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(true);
  const [fallbackText, setFallbackText] = useState('');

  const clientRef = useRef<RealtimeVoiceClient | null>(null);
  const onSessionChangeRef = useRef(onSessionChange);

  useEffect(() => {
    onSessionChangeRef.current = onSessionChange;
  }, [onSessionChange]);

  const langMeta = getInterviewLanguage(locale || session.interviewLang);
  const isConnected = state !== 'disconnected' && state !== 'error';

  // Synchronize session language whenever the user changes the UI language switcher
  useEffect(() => {
    if (session.status === 'completed' || session.interviewLang === locale) {
      return;
    }
    let cancelled = false;
    authFetch(`/api/sessions/${session.token}/action`, {
      method: 'POST',
      body: JSON.stringify({
        action: 'set_language',
        interviewLang: locale,
      }),
    })
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { session?: InterviewSession };
        if (data.session && !cancelled) {
          onSessionChangeRef.current(data.session);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [authFetch, locale, session.interviewLang, session.status, session.token]);

  // Sitzungstimer läuft nur bei aktiver Verbindung
  useEffect(() => {
    if (!isConnected) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isConnected]);

  // Client sauber beenden beim Verlassen der Ansicht
  useEffect(() => {
    return () => {
      clientRef.current?.stop();
      clientRef.current = null;
    };
  }, []);

  const ensureClient = useCallback(() => {
    if (!clientRef.current) {
      clientRef.current = new RealtimeVoiceClient(authFetch, {
        onStateChange: (next) => setState(next),
        onAudioLevel: (level) => setAudioLevel(level),
        onTurnComplete: (turn: LiveTalkTurnResponse) => {
          setErrorMsg(null);
          onSessionChangeRef.current(turn.session);
        },
        onError: (msg) => setErrorMsg(msg),
      });
    }
    clientRef.current.setVoiceProfile(voiceProfile);
    clientRef.current.setInterviewLang(locale);
    return clientRef.current;
  }, [authFetch, locale, voiceProfile]);

  useEffect(() => {
    clientRef.current?.setVoiceProfile(voiceProfile);
  }, [voiceProfile]);

  useEffect(() => {
    clientRef.current?.setInterviewLang(locale);
  }, [locale]);

  const handleVoiceChange = (next: VoiceProfile) => {
    writeStoredVoiceProfile(next, userId);
    clientRef.current?.setVoiceProfile(next);
  };

  const handleStart = async () => {
    readAloudEngine.stop();
    setErrorMsg(null);
    setElapsedSeconds(0);
    const client = ensureClient();
    client.setVoiceProfile(voiceProfile);
    client.setInterviewLang(locale);
    await client.start(session.token);
  };

  const handleStop = () => {
    clientRef.current?.stop();
    setMuted(false);
    setAudioLevel(0);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    clientRef.current?.setMuted(next);
  };

  const handleInterrupt = () => {
    clientRef.current?.interrupt();
  };

  const handleSendSpokenTurn = async () => {
    setErrorMsg(null);
    await clientRef.current?.submitSpokenTurn();
  };

  const handleFallbackSend = async () => {
    const text = fallbackText.trim();
    if (!text) return;
    setErrorMsg(null);
    setFallbackText('');
    const client = ensureClient();
    await client.submitTextFallback(session.token, text);
  };

  const stateLabelKey = `live.state.${state}` as TranslationKey;
  const ringScale =
    state === 'listening' && !muted
      ? 1 + Math.min(0.14, audioLevel * 0.16)
      : state === 'speaking'
      ? 1.06
      : 1;

  if (session.status === 'completed') {
    return (
      <div className="space-y-6">
        <LifeStagesBar stages={session.fortschritt} />
        <ReportCard session={session} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Ruhiger Kopfbereich + Moduswechsel */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1c2422]">
            {t('live.title')}
          </h1>
          <p className="text-sm text-[#54625e] max-w-2xl">
            {t('live.subtitle')}
          </p>
        </div>
        <Link
          href="/session"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1c2422]/12 bg-white/75 px-4 text-sm font-medium text-[#1c2422] hover:bg-white transition-colors whitespace-nowrap shrink-0"
        >
          <MessageSquare className="h-4 w-4 text-[#2c4a43]" aria-hidden="true" />
          <span>{t('live.switchToText')}</span>
        </Link>
      </div>

      {/* Synchronisierte 6 Lebensabschnitte */}
      <LifeStagesBar stages={session.fortschritt} compact />

      {/* Zentrale Live-Talk Milchglas-Bühne */}
      <section
        aria-label={t('live.title')}
        className="glass-panel rounded-3xl p-6 sm:p-10 flex flex-col items-center text-center space-y-8"
      >
        {/* Expliziter Datenschutz- & Mikrofon-Hinweis */}
        <div className="w-full max-w-xl rounded-2xl border border-[#1c2422]/10 bg-white/65 px-4 py-3.5 text-left flex items-start gap-3">
          <ShieldCheck
            className="h-5 w-5 text-[#2c4a43] mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[#1c2422]">
              {t('live.consentTitle')}
            </p>
            <p className="text-xs leading-relaxed text-[#54625e]">
              {t('live.consentBody')}
            </p>
          </div>
        </div>

        {/* Live-Talk Einstellungen: Radio-Button-Gruppe für Stimmauswahl */}
        <VoiceSelector
          value={voiceProfile}
          onChange={handleVoiceChange}
          locale={locale}
        />

        {/* Ruhiger konzentrischer Atemring (nur transform & opacity) */}
        <div className="relative flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56">
          <div
            aria-hidden="true"
            style={{
              transform: `scale(${ringScale})`,
              opacity: isConnected ? 0.55 : 0.25,
            }}
            className="absolute inset-0 rounded-full border border-[#2c4a43]/25 bg-[#2c4a43]/[0.06] transition-[transform,opacity] duration-200 ease-out"
          />
          <div
            aria-hidden="true"
            style={{
              transform: `scale(${1 + (ringScale - 1) * 0.6})`,
            }}
            className="absolute inset-5 rounded-full border border-[#2c4a43]/20 bg-white/75 backdrop-blur-md transition-transform duration-200 ease-out"
          />
          <div className="relative z-10 flex flex-col items-center gap-1.5 px-4">
            <span
              role="status"
              aria-live="polite"
              className="text-base font-medium text-[#1c2422]"
            >
              {t(stateLabelKey)}
            </span>
            <span className="font-mono text-xs tabular-nums text-[#54625e]">
              {isConnected
                ? formatDuration(elapsedSeconds)
                : `${session.name} · ${langMeta.label}`}
            </span>
            {muted && isConnected && (
              <span className="text-xs text-[#8c3d32]">
                {t('live.mutedNote')}
              </span>
            )}
          </div>
        </div>

        {state === 'listening' && !muted && (
          <p className="text-sm text-[#54625e] max-w-md leading-relaxed">
            {t('live.listeningHint')}
          </p>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="w-full max-w-lg flex items-center gap-2.5 rounded-xl border border-[#8c3d32]/25 bg-[#8c3d32]/8 px-4 py-3 text-left text-sm text-[#7a3127]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Haupt-Steuerung (große Touch-Ziele >= 48px) */}
        <div className="flex flex-wrap items-center justify-center gap-3 w-full max-w-xl">
          {!isConnected ? (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-2xl bg-[#2c4a43] px-7 py-3 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>{t('live.btnStart')}</span>
            </button>
          ) : (
            <>
              {state === 'listening' && (
                <button
                  type="button"
                  onClick={handleSendSpokenTurn}
                  disabled={muted}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#2c4a43] px-6 py-3 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer disabled:opacity-45"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{t('live.btnSendTurn')}</span>
                </button>
              )}

              {(state === 'speaking' || state === 'thinking') && (
                <button
                  type="button"
                  onClick={handleInterrupt}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#2c4a43]/35 bg-white px-5 py-3 text-sm font-medium text-[#2c4a43] hover:bg-[#f6f7f5] transition-colors cursor-pointer"
                >
                  <Square className="h-4 w-4" aria-hidden="true" />
                  <span>{t('live.btnInterrupt')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? t('live.btnUnmute') : t('live.btnMute')}
                aria-pressed={muted}
                className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium transition-colors cursor-pointer ${
                  muted
                    ? 'border-[#8c3d32]/35 bg-[#8c3d32]/10 text-[#7a3127]'
                    : 'border-[#1c2422]/15 bg-white/85 text-[#1c2422] hover:bg-white'
                }`}
              >
                {muted ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4 text-[#2c4a43]" aria-hidden="true" />
                )}
                <span>{muted ? t('live.btnUnmute') : t('live.btnMute')}</span>
              </button>

              <button
                type="button"
                onClick={handleStop}
                aria-label={t('live.btnStop')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#8c3d32]/25 bg-white/85 px-5 py-3 text-sm font-medium text-[#7a3127] hover:bg-[#8c3d32]/8 transition-colors cursor-pointer"
              >
                <PhoneOff className="h-4 w-4" aria-hidden="true" />
                <span>{t('live.btnStop')}</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* Stiller Text- & Diktier-Fallback */}
      <section className="glass-panel rounded-2xl p-4 sm:p-6 space-y-3">
        <h2 className="text-sm font-medium text-[#1c2422]">
          {t('live.fallbackTitle')}
        </h2>
        <VoiceDictationField
          id="live-talk-fallback"
          value={fallbackText}
          onChange={(next) => setFallbackText(next)}
          onSubmit={handleFallbackSend}
          speechLang={langMeta.bcp47}
          dir={langMeta.dir}
          disabled={state === 'thinking' || state === 'speaking'}
          showHint={false}
          rows={2}
        />
      </section>

      {/* Einklappbares Gesprächsprotokoll */}
      <section className="glass-panel rounded-2xl p-4 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          aria-expanded={showTranscript}
          className="flex min-h-[44px] w-full items-center justify-between text-left text-sm font-medium text-[#1c2422] cursor-pointer"
        >
          <span>
            {showTranscript
              ? t('live.hideTranscript')
              : t('live.showTranscript')}
          </span>
          {showTranscript ? (
            <ChevronUp className="h-4 w-4 text-[#54625e]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#54625e]" aria-hidden="true" />
          )}
        </button>

        {showTranscript && (
          <div
            dir={langMeta.dir}
            className="space-y-4 border-t border-[#1c2422]/8 pt-4 max-h-[360px] overflow-y-auto pr-1"
          >
            {session.messages.map((msg) => (
              <div
                key={msg.id}
                className={`space-y-1 ${
                  msg.role === 'user' ? 'text-right' : 'text-left'
                }`}
              >
                <div
                  className={`flex items-center gap-2 ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <p className="text-xs font-medium text-[#54625e]">
                    {msg.role === 'assistant'
                      ? t('role.assistant')
                      : t('role.user')}
                  </p>
                  <ReadAloudButton
                    id={`live-msg-${msg.id}`}
                    text={msg.text}
                    speechLang={langMeta.bcp47}
                    title={
                      msg.role === 'assistant'
                        ? t('role.assistant')
                        : t('role.user')
                    }
                    variant="compact"
                  />
                </div>
                <p
                  className={`inline-block max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed text-left ${
                    msg.role === 'assistant'
                      ? 'bg-white/85 border border-[#1c2422]/8 text-[#1c2422]'
                      : 'bg-[#2c4a43] text-[#f8faf9]'
                  }`}
                >
                  {msg.text}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
