'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Lock, LogOut } from 'lucide-react';
import { useLocale } from '@/components/providers/locale-provider';
import { useAuth } from '@/components/providers/auth-provider';
import { LanguageSwitcher } from './language-switcher';

interface SiteHeaderProps {
  variant?: 'public' | 'protected';
}

export function SiteHeader({ variant = 'public' }: SiteHeaderProps) {
  const { t } = useLocale();
  const { isAuthenticated, user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-30 glass-nav border-b">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          href={variant === 'protected' ? '/session' : '/'}
          className="font-display text-2xl font-semibold tracking-tight text-[#1c2422] whitespace-nowrap shrink-0"
        >
          {t('brand.name')}
        </Link>

        {/* Zone 2: Concise single-line text links */}
        {variant === 'public' ? (
          <nav
            aria-label="Hauptnavigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#54625e]"
          >
            <Link
              href="/#how"
              className="hover:text-[#1c2422] transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.how')}
            </Link>
            <Link
              href="/#machine"
              className="hover:text-[#1c2422] transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.machine')}
            </Link>
            <Link
              href="/#know"
              className="hover:text-[#1c2422] transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.know')}
            </Link>
            <Link
              href="/#privacy"
              className="hover:text-[#1c2422] transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.privacy')}
            </Link>
          </nav>
        ) : (
          <nav
            aria-label="Bereichsnavigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#54625e]"
          >
            <Link
              href="/session"
              className={`transition-colors whitespace-nowrap shrink-0 ${
                pathname === '/session'
                  ? 'text-[#1c2422] underline underline-offset-8 decoration-[#2c4a43]/50'
                  : 'hover:text-[#1c2422]'
              }`}
            >
              {t('workspace.tabInterview')}
            </Link>
            <Link
              href="/session/live-talk"
              className={`transition-colors whitespace-nowrap shrink-0 ${
                pathname === '/session/live-talk'
                  ? 'text-[#1c2422] underline underline-offset-8 decoration-[#2c4a43]/50'
                  : 'hover:text-[#1c2422]'
              }`}
            >
              {t('workspace.tabLiveTalk')}
            </Link>
            <Link
              href="/"
              className="hover:text-[#1c2422] transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.backHome')}
            </Link>
            <span
              aria-hidden="true"
              className="h-3.5 w-px bg-[#1c2422]/15"
            />
            <Link
              href="/admin"
              aria-label="Admin"
              className={`inline-flex items-center gap-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                pathname === '/admin'
                  ? 'text-[#1c2422] underline underline-offset-8 decoration-[#2c4a43]/50'
                  : 'text-[#54625e]/75 hover:text-[#1c2422]'
              }`}
            >
              <Lock className="h-3 w-3 opacity-75" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          </nav>
        )}

        {/* Zone 3: Language toggle + Single Primary Action */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <LanguageSwitcher />
          {variant === 'public' ? (
            <Link
              href={isAuthenticated ? '/session' : '/login'}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2c4a43] px-4 py-2 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? t('nav.workspace') : t('nav.login')}
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              aria-label={t('nav.logout')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1c2422]/12 bg-white/70 px-3.5 py-2 text-sm font-medium text-[#1c2422] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-4 w-4 text-[#54625e]" aria-hidden="true" />
              <span className="hidden sm:inline">
                {user?.displayName ? `${t('nav.logout')}` : t('nav.logout')}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useLocale();
  return (
    <footer className="border-t border-[#1c2422]/8 py-10 mt-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 text-sm text-[#54625e] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{t('footer.note')}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Link href="/#know" className="hover:text-[#1c2422] transition-colors">
            {t('nav.know')}
          </Link>
          <Link href="/#privacy" className="hover:text-[#1c2422] transition-colors">
            {t('nav.privacy')}
          </Link>
          <Link href="/login" className="hover:text-[#1c2422] transition-colors">
            {t('nav.login')}
          </Link>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block h-3 w-px bg-[#1c2422]/15"
          />
          <Link
            href="/admin"
            aria-label="Admin"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-[#54625e]/70 hover:text-[#1c2422] transition-colors"
          >
            <Lock className="h-3 w-3 opacity-70" aria-hidden="true" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
