'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AudioLines,
  Pause,
  Play,
  Plus,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  BarChart3,
  FileDown,
} from 'lucide-react';
import { getInterviewLanguage } from '@/lib/i18n/languages';
import type { InterviewSession, LifeStageProgress } from '@/lib/server/store';
import { exportSessionToPdf } from '@/lib/export/session-pdf';
import { useLocale } from '@/components/providers/locale-provider';
import { SessionGuard, useAuth } from '@/components/providers/auth-provider';
import { SiteHeader } from '@/components/layout/site-header';
import { MobileWorkspaceNav } from '@/components/layout/mobile-workspace-nav';
import { StartInterviewForm } from '@/components/interview/start-interview-form';
import { LifeStagesBar } from '@/components/interview/life-stages-bar';
import { ReportCard } from '@/components/interview/report-card';
import { VoiceDictationField } from '@/components/dictation/voice-dictation-field';
import { GoogleDriveBackupPanel } from '@/components/drive/google-drive-backup-panel';
import {
  JourneyProgressDashboard,
  type JourneySessionOption,
} from '@/components/analytics/journey-progress-dashboard';
import { ReadAloudButton } from '@/components/accessibility/read-aloud-button';

interface SessionSummary {
  token: string;
  name: string;
  age: number;
  interviewLang: string;
  konfrontation: string;
  status: 'active' | 'paused' | 'completed';
  reportStatus: string;
  fortschritt: LifeStageProgress[];
  messageCount: number;
  turnWordCounts?: number[];
  voiceTurns?: number;
  dictationTurns?: number;
  textTurns?: number;
  updatedAt: string;
}

function ProtectedWorkspaceContent() {
  const { locale, t } = useLocale();
  const { user, authFetch, activeSession, setActiveSession } = useAuth();
  const router = useRouter();

  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [section, setSection] = useState<'interview' | 'journey' | 'privacy'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'privacy') return 'privacy';
      if (params.get('tab') === 'journey') return 'journey';
    }
    return 'interview';
  });
  const [journeyToken, setJourneyToken] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [usedDictation, setUsedDictation] = useState(false);
  const [sending, setSending] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const loadSessions = useCallback(async () => {
    try {
      const res = await authFetch('/api/sessions');
      if (!res.ok) return;
      const data = (await res.json()) as { sessions?: SessionSummary[] };
      setSessions(data.sessions ?? []);
    } catch {
      // Non-blocking refresh
    }
  }, [authFetch]);

  // Synchronize active session language whenever the user switches the UI language
  const activeToken = activeSession?.token ?? null;
  const activeStatus = activeSession?.status ?? null;
  const activeLang = activeSession?.interviewLang ?? null;

  useEffect(() => {
    if (!activeToken || activeStatus === 'completed' || !activeLang) return;
    if (activeLang === locale) return;

    let cancelled = false;
    authFetch(`/api/sessions/${activeToken}/action`, {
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
          setActiveSession(data.session);
          loadSessions();
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeLang, activeStatus, activeToken, authFetch, loadSessions, locale, setActiveSession]);

  useEffect(() => {
    let cancelled = false;
    authFetch('/api/sessions')
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { sessions?: SessionSummary[] };
        if (!cancelled) {
          setSessions(data.sessions ?? []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authFetch]);

  // Poll briefly while snapshotPending is true during pause
  useEffect(() => {
    if (!activeSession?.snapshotPending) return;
    const token = activeSession.token;
    const timer = window.setInterval(async () => {
      try {
        const res = await authFetch(`/api/sessions/${token}`);
        if (!res.ok) return;
        const data = (await res.json()) as { session?: InterviewSession };
        if (data.session) {
          setActiveSession(data.session);
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 2500);
    return () => window.clearInterval(timer);
  }, [activeSession?.snapshotPending, activeSession?.token, authFetch, setActiveSession]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeSession?.messages.length, sending]);

  const openExistingSession = async (token: string, stayInSection = false) => {
    setSendError(null);
    try {
      const res = await authFetch(`/api/sessions/${token}`);
      if (!res.ok) return;
      const data = (await res.json()) as { session?: InterviewSession };
      if (data.session) {
        setActiveSession(data.session);
        if (!stayInSection) {
          setSection('interview');
        }
      }
    } catch {
      // Ignore transient error
    }
  };

  const handleStarted = (session: InterviewSession, mode: 'text' | 'voice') => {
    setActiveSession(session);
    loadSessions();
    if (mode === 'voice') {
      router.push('/session/live-talk');
    }
  };

  const handleSendMessage = async () => {
    if (!activeSession || !draft.trim() || sending) return;
    const messageText = draft.trim();
    const via = usedDictation ? 'dictation' : 'text';

    setDraft('');
    setUsedDictation(false);
    setSendError(null);
    setSending(true);

    // Optimistische Anzeige der Nutzernachricht
    const optimisticSession: InterviewSession = {
      ...activeSession,
      interviewLang: locale,
      messages: [
        ...activeSession.messages,
        {
          id: `temp_${Date.now()}`,
          role: 'user',
          text: messageText,
          createdAt: new Date().toISOString(),
          via,
        },
      ],
    };
    setActiveSession(optimisticSession);

    try {
      const res = await authFetch(`/api/sessions/${activeSession.token}/message`, {
        method: 'POST',
        body: JSON.stringify({
          text: messageText,
          via,
          interviewLang: locale,
        }),
      });

      const data = (await res.json()) as {
        session?: InterviewSession;
        error?: string;
      };

      if (!res.ok || !data.session) {
        setActiveSession(activeSession);
        setDraft(messageText);
        setSendError(data.error || t('msg.sendError'));
        return;
      }

      setActiveSession(data.session);
      loadSessions();
    } catch {
      setActiveSession(activeSession);
      setDraft(messageText);
      setSendError(t('msg.sendError'));
    } finally {
      setSending(false);
    }
  };

  const handleSessionAction = async (action: 'pause' | 'resume' | 'complete') => {
    if (!activeSession || actionBusy) return;
    setActionBusy(true);
    setSendError(null);
    try {
      const res = await authFetch(`/api/sessions/${activeSession.token}/action`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      const data = (await res.json()) as { session?: InterviewSession };
      if (res.ok && data.session) {
        setActiveSession(data.session);
        loadSessions();
      }
    } finally {
      setActionBusy(false);
    }
  };

  const langMeta = activeSession
    ? getInterviewLanguage(locale || activeSession.interviewLang)
    : null;

  return (
    <div className="min-h-dvh flex flex-col pb-20 md:pb-10">
      <SiteHeader variant="protected" />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
          {/* Desktop Sidebar: Sitzungsliste & Datenschutz-Schnellzugriff */}
          <aside className="hidden lg:flex flex-col gap-5 sticky top-24">
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold tracking-wide text-[#54625e]">
                  {t('workspace.activeSessions')}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSession(null);
                    setSection('interview');
                  }}
                  aria-label={t('btn.new')}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg hover:bg-[#1c2422]/[0.06] text-[#2c4a43] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {sessions.length === 0 ? (
                <p className="text-xs leading-relaxed text-[#54625e]">
                  {t('workspace.noSessions')}
                </p>
              ) : (
                <ul className="space-y-2">
                  {sessions.map((item) => {
                    const selected = activeSession?.token === item.token;
                    const statusLabel =
                      item.status === 'completed'
                        ? t('workspace.statusCompleted')
                        : item.status === 'paused'
                        ? t('workspace.statusPaused')
                        : t('workspace.statusActive');

                    return (
                      <li key={item.token}>
                        <button
                          type="button"
                          onClick={() => openExistingSession(item.token)}
                          className={`w-full rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#2c4a43] text-[#f8faf9]'
                              : 'hover:bg-white/80 text-[#1c2422]'
                          }`}
                        >
                          <p className="text-sm font-medium truncate">
                            {item.name}
                          </p>
                          <p
                            className={`text-xs mt-0.5 ${
                              selected ? 'text-[#f8faf9]/80' : 'text-[#54625e]'
                            }`}
                          >
                            {statusLabel} · {item.interviewLang.toUpperCase()}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#2c4a43]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#1c2422]">
                  {user?.displayName}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#54625e]">
                {t('auth.privacyBody')}
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setJourneyToken(activeSession?.token ?? sessions[0]?.token ?? null);
                    setSection(section === 'journey' ? 'interview' : 'journey');
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-xs font-medium transition-colors cursor-pointer ${
                    section === 'journey'
                      ? 'bg-[#2c4a43] text-[#f8faf9]'
                      : 'border border-[#1c2422]/12 bg-white/75 text-[#1c2422] hover:bg-white'
                  }`}
                >
                  <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Journey Dashboard</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSection(section === 'privacy' ? 'interview' : 'privacy')
                  }
                  className="text-left text-xs font-medium text-[#2c4a43] hover:underline cursor-pointer px-1"
                >
                  {section === 'privacy'
                    ? t('workspace.tabInterview')
                    : `${t('nav.know')} & Backup`}
                </button>
              </div>
            </div>
          </aside>

          {/* Hauptbereich */}
          <div className="min-w-0 space-y-6">
            {section === 'journey' ? (
              <JourneyProgressDashboard
                variant="workspace"
                sessions={sessions.map((s): JourneySessionOption => {
                  const full =
                    activeSession && activeSession.token === s.token
                      ? activeSession
                      : null;
                  return {
                    token: s.token,
                    name: s.name,
                    interviewLang: s.interviewLang,
                    status: s.status,
                    fortschritt: full ? full.fortschritt : s.fortschritt,
                    messages: full ? full.messages : undefined,
                    turnWordCounts: s.turnWordCounts,
                    voiceTurns: s.voiceTurns,
                    dictationTurns: s.dictationTurns,
                    textTurns: s.textTurns,
                  };
                })}
                selectedToken={journeyToken ?? activeSession?.token ?? null}
                onSelectToken={(tok) => {
                  setJourneyToken(tok);
                  openExistingSession(tok, true);
                }}
                onBackToInterview={() => setSection('interview')}
              />
            ) : section === 'privacy' ? (
              <div className="space-y-6">
                <section className="glass-panel rounded-3xl p-6 sm:p-9 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="font-display text-3xl font-medium text-[#1c2422]">
                      {t('daten.title')}
                    </h1>
                    <ReadAloudButton
                      id="workspace-privacy-info"
                      text={[
                        t('daten.title'),
                        t('daten.1'),
                        t('know.title'),
                        t('know.1'),
                        t('know.2'),
                        t('know.5'),
                      ].join('\n')}
                      title={t('daten.title')}
                      variant="compact"
                    />
                  </div>
                  <p className="text-base leading-relaxed text-[#1c2422]/90">
                    {t('daten.1')}
                  </p>
                  <div className="border-t border-[#1c2422]/10 pt-5 space-y-3">
                    <h2 className="font-display text-2xl font-medium text-[#1c2422]">
                      {t('know.title')}
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed text-[#54625e]">
                      <li>{t('know.1')}</li>
                      <li>{t('know.2')}</li>
                      <li>{t('know.5')}</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('interview')}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2c4a43] px-5 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer"
                  >
                    {t('workspace.tabInterview')}
                  </button>
                </section>

                <GoogleDriveBackupPanel
                  scope="user"
                  variant="glass"
                  onRestored={loadSessions}
                />
              </div>
            ) : !activeSession ? (
              <StartInterviewForm onStarted={handleStarted} />
            ) : (
              <>
                {/* Kopfzeile des aktiven Interviews */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div className="space-y-1">
                    <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1c2422]">
                      {t('interview.heading')}
                    </h1>
                    <p className="text-sm text-[#54625e]">
                      {activeSession.name} · {langMeta?.label} ·{' '}
                      {activeSession.konfrontation === 'sanft'
                        ? t('konf.sanft')
                        : activeSession.konfrontation === 'hart'
                        ? t('konf.hart')
                        : t('konf.mittel')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setJourneyToken(activeSession.token);
                        setSection('journey');
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1c2422]/15 bg-white/80 px-4 text-sm font-medium text-[#1c2422] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BarChart3 className="h-4 w-4 text-[#2c4a43]" aria-hidden="true" />
                      <span>Journey</span>
                    </button>

                    {activeSession.status !== 'completed' && (
                      <Link
                        href="/session/live-talk"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2c4a43]/30 bg-white/80 px-4 text-sm font-medium text-[#2c4a43] hover:bg-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <AudioLines className="h-4 w-4" aria-hidden="true" />
                        <span>{t('live.switchToVoice')}</span>
                      </Link>
                    )}
                  </div>
                </div>

                {/* 6 Lebensabschnitte */}
                <LifeStagesBar stages={activeSession.fortschritt} />

                {/* Gesprächsverlauf (RTL-sensitiv bei Arabisch) */}
                <section
                  aria-label={t('interview.heading')}
                  className="glass-panel rounded-3xl p-4 sm:p-7 space-y-5"
                >
                  <div
                    dir={langMeta?.dir ?? 'ltr'}
                    className="space-y-5 max-h-[52dvh] overflow-y-auto pr-1"
                  >
                    {activeSession.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col gap-1 ${
                          msg.role === 'user' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div className="flex items-center gap-2 px-1">
                          <span className="text-xs font-medium text-[#54625e]">
                            {msg.role === 'assistant'
                              ? t('role.assistant')
                              : t('role.user')}
                          </span>
                          <ReadAloudButton
                            id={`session-msg-${msg.id}`}
                            text={msg.text}
                            speechLang={langMeta?.bcp47}
                            title={
                              msg.role === 'assistant'
                                ? t('role.assistant')
                                : t('role.user')
                            }
                            variant="compact"
                          />
                        </div>
                        <div
                          className={`max-w-[90%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-base leading-relaxed whitespace-pre-wrap ${
                            msg.role === 'assistant'
                              ? 'bg-white/90 border border-[#1c2422]/8 text-[#1c2422]'
                              : 'bg-[#2c4a43] text-[#f8faf9]'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}

                    {sending && (
                      <div className="flex flex-col items-start gap-1">
                        <span className="text-xs font-medium text-[#54625e] px-1">
                          {t('role.assistant')}
                        </span>
                        <div className="rounded-2xl bg-white/75 border border-[#1c2422]/8 px-4 py-3 text-sm italic text-[#54625e]">
                          {t('msg.pending')}
                        </div>
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>

                  {/* Denkhinweis bei Pause ("Der Computer denkt über dich nach …") */}
                  {activeSession.snapshotPending && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="rounded-xl bg-[#e6ece9]/75 px-4 py-2.5 text-sm text-[#2c4a43]"
                    >
                      {t('think.pause')}
                    </p>
                  )}

                  {sendError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-[#8c3d32]/25 bg-[#8c3d32]/8 px-4 py-2.5 text-sm text-[#7a3127]"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{sendError}</span>
                    </div>
                  )}

                  {/* Eingabefeld mit wiederverwendbarer Spracheingabe */}
                  {activeSession.status !== 'completed' && (
                    <div className="border-t border-[#1c2422]/8 pt-4">
                      <VoiceDictationField
                        id="sykobot-answer-input"
                        value={draft}
                        onChange={(next, meta) => {
                          setDraft(next);
                          if (meta?.usedDictation) setUsedDictation(true);
                        }}
                        onSubmit={handleSendMessage}
                        speechLang={langMeta?.bcp47 ?? 'de-DE'}
                        dir={langMeta?.dir ?? 'ltr'}
                        disabled={sending || activeSession.status === 'paused'}
                      />
                    </div>
                  )}

                  {/* Sekundäre Steuerung: Pause / Fortsetzen / Auswertung / Neue Session */}
                  <div className="flex flex-wrap items-center gap-2.5 border-t border-[#1c2422]/8 pt-4">
                    {activeSession.status === 'active' && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleSessionAction('pause')}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1c2422]/12 bg-white/80 px-4 text-sm font-medium text-[#1c2422] hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Pause className="h-4 w-4 text-[#54625e]" aria-hidden="true" />
                        <span>{t('btn.pause')}</span>
                      </button>
                    )}

                    {activeSession.status === 'paused' && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleSessionAction('resume')}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2c4a43] px-4 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>{t('btn.resume')}</span>
                      </button>
                    )}

                    {activeSession.status !== 'completed' &&
                      activeSession.messages.length >= 3 && (
                        <button
                          type="button"
                          disabled={actionBusy || sending}
                          onClick={() => handleSessionAction('complete')}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2c4a43]/30 bg-white/80 px-4 text-sm font-medium text-[#2c4a43] hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>{t('btn.finishNow')}</span>
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() =>
                        exportSessionToPdf(activeSession, {
                          assistantLabel: t('role.assistant'),
                          stageLabels: {
                            geburt: t('abschnitt.geburt'),
                            kleinkind: t('abschnitt.kleinkind'),
                            vorschule: t('abschnitt.vorschule'),
                            schule: t('abschnitt.schule'),
                            pubertaet: t('abschnitt.pubertaet'),
                            eltern: t('abschnitt.eltern'),
                          },
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2c4a43]/30 bg-white/80 px-4 text-sm font-medium text-[#2c4a43] hover:bg-white transition-colors cursor-pointer"
                    >
                      <FileDown className="h-4 w-4" aria-hidden="true" />
                      <span>Export PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSession(null)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1c2422]/12 bg-white/80 px-4 text-sm font-medium text-[#54625e] hover:text-[#1c2422] hover:bg-white transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>{t('btn.new')}</span>
                    </button>
                  </div>
                </section>

                {/* Report-Karte nach Abschluss */}
                {activeSession.status === 'completed' && (
                  <ReportCard session={activeSession} />
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <MobileWorkspaceNav
        activeSection={section === 'privacy' ? 'privacy' : 'interview'}
        onSelectInterview={() => setSection('interview')}
        onSelectPrivacy={() => setSection('privacy')}
      />
    </div>
  );
}

export default function ProtectedSessionPage() {
  return (
    <SessionGuard>
      <ProtectedWorkspaceContent />
    </SessionGuard>
  );
}
