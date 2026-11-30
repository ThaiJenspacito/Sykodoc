'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, ArrowDown, ShieldCheck } from 'lucide-react';
import heroRoomImg from '@/src/assets/images/sykodoc_hero_room_1795964929391.jpg';
import stillnessGlassImg from '@/src/assets/images/sykodoc_stillness_glass_1795964931552.jpg';
import { useLocale } from '@/components/providers/locale-provider';
import { useAuth } from '@/components/providers/auth-provider';
import { SiteHeader, SiteFooter } from '@/components/layout/site-header';
import { ReadAloudButton } from '@/components/accessibility/read-aloud-button';
import { getReadAloudCopy } from '@/lib/accessibility/read-aloud';

export default function HomePage() {
  const { locale, t } = useLocale();
  const { isAuthenticated } = useAuth();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [stillnessImgFailed, setStillnessImgFailed] = useState(false);

  const startHref = isAuthenticated ? '/session' : '/login';
  const readCopy = getReadAloudCopy(locale);

  const howText = [
    t('how.title'),
    t('how.1'),
    t('how.2'),
    t('how.3'),
    t('how.4'),
  ].join('\n');

  const machineText = [
    t('machine.title'),
    t('machine.1'),
    t('machine.2'),
    t('machine.3'),
  ].join('\n');

  const knowText = [
    t('know.title'),
    t('know.1'),
    t('know.2'),
    t('know.3'),
    t('know.4'),
    t('know.5'),
  ].join('\n');

  const privacyText = [
    t('daten.title'),
    t('daten.1'),
    t('daten.consentCaption'),
    t('daten.consent'),
  ].join('\n');

  const fullPageText = [
    t('intro.title'),
    t('intro.sub'),
    howText,
    machineText,
    knowText,
    privacyText,
  ].join('\n\n');

  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader variant="public" />

      <main className="flex-1">
        {/* Hero Section: Balanced 2-column split on desktop, crisp mobile-first stack */}
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-3xl p-6 sm:p-10 lg:col-span-7 flex flex-col justify-between gap-8"
            >
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-[#54625e]">
                  {t('intro.meta')}
                </p>

                <h1
                  style={{ textWrap: 'balance' }}
                  className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-medium leading-[1.12] tracking-tight text-[#1c2422]"
                >
                  {t('intro.title')}
                </h1>

                <p className="text-base sm:text-lg leading-relaxed text-[#1c2422]/85 max-w-[62ch]">
                  {t('intro.sub')}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center pt-2">
                <Link
                  href={startHref}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#2c4a43] px-6 py-3 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors"
                >
                  <span>{t('intro.ctaPrimary')}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>

                <a
                  href="#start-cta"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#1c2422]/12 bg-white/70 px-5 py-3 text-sm font-medium text-[#1c2422] hover:bg-white transition-colors"
                >
                  <span>{t('intro.jump')}</span>
                  <ArrowDown className="h-4 w-4 shrink-0 text-[#54625e]" aria-hidden="true" />
                </a>

                <ReadAloudButton
                  id="landing-full-page"
                  text={fullPageText}
                  title={t('intro.title')}
                  label={readCopy.readPage}
                  variant="button"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative min-h-[260px] sm:min-h-[340px] lg:col-span-5 overflow-hidden rounded-3xl border border-[#1c2422]/10 bg-[#e6ece9]"
            >
              {!heroImgFailed ? (
                <Image
                  src={heroRoomImg}
                  alt="Ruhiger, lichtdurchfluteter Gesprächsraum in Alabaster- und Naturtönen"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#e6ece9] to-[#f6f7f5] p-8 text-center">
                  <span className="font-display text-2xl text-[#2c4a43]">
                    {t('brand.name')}
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* 01. So funktioniert es */}
        <section
          id="how"
          className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 scroll-mt-20"
        >
          <div className="glass-panel rounded-3xl p-6 sm:p-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1c2422]">
                01. {t('how.title')}
              </h2>
              <ReadAloudButton
                id="landing-how"
                text={howText}
                title={t('how.title')}
                variant="compact"
              />
            </div>

            <ol className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
              {(['how.1', 'how.2', 'how.3', 'how.4'] as const).map(
                (key, index) => (
                  <li
                    key={key}
                    className="flex items-start gap-4 border-t border-[#1c2422]/8 pt-5"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#2c4a43] pt-1 shrink-0">
                      0{index + 1}
                    </span>
                    <p className="text-base leading-relaxed text-[#1c2422]/90">
                      {t(key)}
                    </p>
                  </li>
                )
              )}
            </ol>
          </div>
        </section>

        {/* 02. Du sprichst mit einer Maschine + 03. Wichtig zu wissen */}
        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <article
              id="machine"
              className="glass-panel rounded-3xl p-6 sm:p-9 lg:col-span-5 space-y-6 scroll-mt-20"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="font-display text-3xl font-medium tracking-tight text-[#1c2422]">
                  02. {t('machine.title')}
                </h2>
                <ReadAloudButton
                  id="landing-machine"
                  text={machineText}
                  title={t('machine.title')}
                  variant="compact"
                />
              </div>
              <div className="space-y-4 text-base leading-relaxed text-[#1c2422]/90">
                <p>{t('machine.1')}</p>
                <p>{t('machine.2')}</p>
                <p className="font-medium text-[#1c2422]">{t('machine.3')}</p>
              </div>
            </article>

            <article
              id="know"
              className="glass-panel rounded-3xl p-6 sm:p-9 lg:col-span-7 space-y-6 scroll-mt-20"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="font-display text-3xl font-medium tracking-tight text-[#1c2422]">
                  03. {t('know.title')}
                </h2>
                <ReadAloudButton
                  id="landing-know"
                  text={knowText}
                  title={t('know.title')}
                  variant="compact"
                />
              </div>
              <ul className="space-y-4 text-base leading-relaxed text-[#1c2422]/90">
                {(['know.1', 'know.2', 'know.3', 'know.4', 'know.5'] as const).map(
                  (key, idx) => (
                    <li
                      key={key}
                      className={
                        idx > 0
                          ? 'border-t border-[#1c2422]/8 pt-4'
                          : ''
                      }
                    >
                      {t(key)}
                    </li>
                  )
                )}
              </ul>
            </article>
          </div>
        </section>

        {/* 04. Was mit deinem Gespräch passiert */}
        <section
          id="privacy"
          className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14 scroll-mt-20"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="relative min-h-[240px] lg:col-span-5 overflow-hidden rounded-3xl border border-[#1c2422]/10 bg-[#e6ece9]">
              {!stillnessImgFailed ? (
                <Image
                  src={stillnessGlassImg}
                  alt="Sanftes Morgenlicht durch geriffeltes Milchglas auf hellem Kalkstein"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  referrerPolicy="no-referrer"
                  onError={() => setStillnessImgFailed(true)}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-[#e6ece9] to-[#f6f7f5] p-8">
                  <ShieldCheck className="h-10 w-10 text-[#2c4a43]/50" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="glass-panel rounded-3xl p-6 sm:p-10 lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1c2422]">
                    04. {t('daten.title')}
                  </h2>
                  <ReadAloudButton
                    id="landing-privacy"
                    text={privacyText}
                    title={t('daten.title')}
                    variant="compact"
                  />
                </div>
                <p className="text-base leading-relaxed text-[#1c2422]/90">
                  {t('daten.1')}
                </p>
              </div>

              <div className="border-t border-[#1c2422]/10 pt-5 space-y-2">
                <p className="text-xs font-medium tracking-wide text-[#54625e]">
                  {t('daten.consentCaption')}
                </p>
                <p className="text-sm leading-relaxed text-[#54625e]">
                  {t('daten.consent')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Ruhiger Abschluss-Einstieg ("Direkt zum Start") */}
        <section
          id="start-cta"
          className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 scroll-mt-20"
        >
          <div className="glass-panel rounded-3xl p-6 sm:p-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-display text-3xl font-medium text-[#1c2422]">
                {t('form.title')}
              </h2>
              <p className="text-base leading-relaxed text-[#54625e]">
                {t('form.subtitle')}
              </p>
            </div>

            <Link
              href={startHref}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#2c4a43] px-6 py-3 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {isAuthenticated ? t('nav.workspace') : t('nav.login')}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
