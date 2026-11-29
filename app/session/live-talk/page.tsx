'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { InterviewSession } from '@/lib/server/store';
import { useLocale } from '@/components/providers/locale-provider';
import { SessionGuard, useAuth } from '@/components/providers/auth-provider';
import { SiteHeader } from '@/components/layout/site-header';
import { MobileWorkspaceNav } from '@/components/layout/mobile-workspace-nav';
import { LiveTalkStage } from '@/components/live-talk/live-talk-stage';
import { StartInterviewForm } from '@/components/interview/start-interview-form';

function ProtectedLiveTalkContent() {
  const { t } = useLocale();
  const { activeSession, setActiveSession, authFetch } = useAuth();

  // Falls noch keine aktive Sitzung im Speicher liegt, prüfe ob eine laufende Sitzung existiert
  useEffect(() => {
    if (activeSession) return;
    let cancelled = false;

    authFetch('/api/sessions')
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          sessions?: Array<{ token: string; status: string }>;
        };
        const latest = data.sessions?.find((s) => s.status !== 'completed');
        if (!latest || cancelled) return;
        const detailRes = await authFetch(`/api/sessions/${latest.token}`);
        if (!detailRes.ok || cancelled) return;
        const detail = (await detailRes.json()) as { session?: InterviewSession };
        if (detail.session && !cancelled) {
          setActiveSession(detail.session);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeSession, authFetch, setActiveSession]);

  return (
    <div className="min-h-dvh flex flex-col pb-20 md:pb-10">
      <SiteHeader variant="protected" />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        {activeSession ? (
          <LiveTalkStage
            session={activeSession}
            onSessionChange={(next) => setActiveSession(next)}
          />
        ) : (
          <div className="space-y-6">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h1 className="font-display text-3xl font-medium text-[#1c2422]">
                  {t('live.needSessionTitle')}
                </h1>
                <p className="text-sm leading-relaxed text-[#54625e] max-w-xl">
                  {t('live.needSessionBody')}
                </p>
              </div>
              <Link
                href="/session"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1c2422]/15 bg-white/80 px-4 text-sm font-medium text-[#1c2422] hover:bg-white whitespace-nowrap shrink-0"
              >
                <span>{t('live.goToSetup')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <StartInterviewForm
              onStarted={(created) => setActiveSession(created)}
            />
          </div>
        )}
      </main>

      <MobileWorkspaceNav />
    </div>
  );
}

export default function ProtectedLiveTalkPage() {
  return (
    <SessionGuard>
      <ProtectedLiveTalkContent />
    </SessionGuard>
  );
}
