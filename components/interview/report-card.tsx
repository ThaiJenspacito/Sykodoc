'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, FileDown, Mail } from 'lucide-react';
import type { InterviewSession } from '@/lib/server/store';
import type { TranslationKey } from '@/lib/i18n/dictionaries';
import { exportSessionToPdf } from '@/lib/export/session-pdf';
import { useLocale } from '@/components/providers/locale-provider';
import { useAuth } from '@/components/providers/auth-provider';

interface ReportCardProps {
  session: InterviewSession;
}

const subscribeNoop = () => () => {};

export function ReportCard({ session }: ReportCardProps) {
  const { t } = useLocale();
  const { authFetch } = useAuth();

  const origin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => ''
  );
  const reportUrl = origin
    ? `${origin}/report/${session.token}`
    : `/report/${session.token}`;
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState(session.notifyEmail ?? '');
  const [emailSaved, setEmailSaved] = useState(Boolean(session.notifyEmail));
  const [emailError, setEmailError] = useState<string | null>(null);
  const [savingEmail, setSavingEmail] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: user can still copy directly from the readonly input
    }
  };

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    const trimmed = email.trim();
    if (!trimmed) return;

    setSavingEmail(true);
    try {
      const res = await authFetch(`/api/sessions/${session.token}/notify`, {
        method: 'POST',
        body: JSON.stringify({ email: trimmed }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setEmailError(data.error || 'Ungültige E-Mail-Adresse.');
        return;
      }
      setEmailSaved(true);
    } catch {
      setEmailError('Speichern derzeit nicht möglich.');
    } finally {
      setSavingEmail(false);
    }
  };

  const statusKey = `rs.${session.reportStatus}` as TranslationKey;

  return (
    <section
      aria-labelledby="report-card-title"
      className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-2">
        <h2
          id="report-card-title"
          className="font-display text-3xl font-medium text-[#1c2422]"
        >
          {t('report.title')}
        </h2>
        <p className="text-base leading-relaxed text-[#1c2422]/85">
          {t('report.intro')}
        </p>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          type="text"
          readOnly
          value={reportUrl}
          aria-label="Persönlicher Report-Link"
          className="flex-1 min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/85 px-3.5 font-mono text-sm text-[#1c2422]"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1c2422]/15 bg-white px-4 text-sm font-medium text-[#1c2422] hover:bg-[#f6f7f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[#2c4a43]" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4 text-[#54625e]" aria-hidden="true" />
          )}
          <span>{copied ? t('btn.copied') : t('btn.copy')}</span>
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#1c2422]/8 pt-4">
        <p role="status" aria-live="polite" className="text-sm font-medium text-[#2c4a43]">
          {t(statusKey)}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              exportSessionToPdf(session, {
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
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2c4a43]/30 bg-white px-4 text-sm font-medium text-[#2c4a43] hover:bg-[#f6f7f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>Export PDF</span>
          </button>

          {session.reportStatus === 'ready' && (
            <Link
              href={`/report/${session.token}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2c4a43] px-5 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t('report.openLink')}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <form
        onSubmit={handleNotifySubmit}
        className="space-y-3 border-t border-[#1c2422]/8 pt-5"
      >
        <p className="text-sm text-[#54625e]">{t('report.notify')}</p>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailSaved(false);
            }}
            placeholder={t('email.placeholder')}
            aria-label={t('report.notify')}
            className="flex-1 min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/85 px-3.5 text-base text-[#1c2422] placeholder:text-[#54625e]/70"
          />
          <button
            type="submit"
            disabled={savingEmail || !email.trim()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1c2422]/15 bg-white px-4 text-sm font-medium text-[#1c2422] hover:bg-[#f6f7f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Mail className="h-4 w-4 text-[#54625e]" aria-hidden="true" />
            <span>{emailSaved ? t('btn.notified') : t('btn.notify')}</span>
          </button>
        </div>
        {emailError && (
          <p role="alert" className="text-xs text-[#8c3d32]">
            {emailError}
          </p>
        )}
      </form>
    </section>
  );
}
