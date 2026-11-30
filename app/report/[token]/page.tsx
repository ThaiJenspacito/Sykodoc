'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getInterviewLanguage } from '@/lib/i18n/languages';
import type { TranslationKey } from '@/lib/i18n/dictionaries';
import { useLocale } from '@/components/providers/locale-provider';
import { SiteHeader, SiteFooter } from '@/components/layout/site-header';
import { ReadAloudButton } from '@/components/accessibility/read-aloud-button';
import { getReadAloudCopy } from '@/lib/accessibility/read-aloud';

interface PublicReportData {
  token: string;
  name: string;
  age: number;
  interviewLang: string;
  konfrontation: 'sanft' | 'mittel' | 'hart';
  reportStatus: 'none' | 'pending' | 'ready' | 'failed';
  reportContent: string | null;
  updatedAt: string;
}

export default function ReportPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token;
  const { locale, t } = useLocale();
  const readCopy = getReadAloudCopy(locale);

  const [report, setReport] = useState<PublicReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    fetch(`/api/report/${encodeURIComponent(token)}`)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = (await res.json()) as PublicReportData;
        setReport(data);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const langMeta = report ? getInterviewLanguage(report.interviewLang) : null;
  const statusKey = report
    ? (`rs.${report.reportStatus}` as TranslationKey)
    : 'rs.none';

  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader variant="public" />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 space-y-6">
        <Link
          href="/session"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#54625e] hover:text-[#1c2422] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('nav.workspace')}</span>
        </Link>

        {loading ? (
          <div className="glass-panel rounded-3xl p-8 text-sm text-[#54625e]">
            {t('rs.pending')}
          </div>
        ) : notFound || !report ? (
          <div className="glass-panel rounded-3xl p-8 space-y-3">
            <h1 className="font-display text-3xl font-medium text-[#1c2422]">
              {t('report.pageTitle')}
            </h1>
            <p className="text-base text-[#54625e]">{t('report.notFound')}</p>
          </div>
        ) : (
          <article className="glass-panel rounded-3xl p-6 sm:p-10 space-y-7">
            <header className="flex flex-col gap-4 border-b border-[#1c2422]/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#54625e]">
                  {t('report.participantLabel')} {report.name} · {report.age} ·{' '}
                  {t('report.toneLabel')}:{' '}
                  {report.konfrontation === 'sanft'
                    ? t('konf.sanft')
                    : report.konfrontation === 'hart'
                    ? t('konf.hart')
                    : t('konf.mittel')}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1c2422]">
                  {t('report.pageTitle')}
                </h1>
              </div>

              {report.reportStatus === 'ready' && report.reportContent && (
                <ReadAloudButton
                  id={`report-${report.token}`}
                  text={report.reportContent}
                  speechLang={langMeta?.bcp47}
                  title={t('report.pageTitle')}
                  label={readCopy.readReport}
                  variant="button"
                />
              )}
            </header>

            {report.reportStatus !== 'ready' || !report.reportContent ? (
              <p className="text-base leading-relaxed text-[#54625e]">
                {t(statusKey)}
              </p>
            ) : (
              <div
                dir={langMeta?.dir ?? 'ltr'}
                className="space-y-4 text-base leading-relaxed text-[#1c2422]/90 whitespace-pre-wrap"
              >
                {report.reportContent}
              </div>
            )}

            <footer className="border-t border-[#1c2422]/10 pt-5 space-y-2 text-xs leading-relaxed text-[#54625e]">
              <p>{t('know.1')}</p>
              <p>{t('know.4')}</p>
            </footer>
          </article>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
