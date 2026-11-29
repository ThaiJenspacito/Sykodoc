'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, AudioLines, Shield, SlidersHorizontal } from 'lucide-react';
import { useLocale } from '@/components/providers/locale-provider';

interface MobileWorkspaceNavProps {
  activeSection?: 'interview' | 'privacy';
  onSelectPrivacy?: () => void;
  onSelectInterview?: () => void;
}

export function MobileWorkspaceNav({
  activeSection = 'interview',
  onSelectPrivacy,
  onSelectInterview,
}: MobileWorkspaceNavProps) {
  const pathname = usePathname();
  const { t } = useLocale();

  const isLiveTalk = pathname === '/session/live-talk';
  const isAdmin = pathname === '/admin';
  const isInterview = pathname === '/session' && activeSection === 'interview';
  const isPrivacy = pathname === '/session' && activeSection === 'privacy';

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 glass-nav border-t md:hidden"
    >
      <div className="grid h-16 grid-cols-4 items-center px-2">
        {pathname === '/session' && onSelectInterview ? (
          <button
            type="button"
            onClick={onSelectInterview}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
              isInterview ? 'text-[#2c4a43]' : 'text-[#54625e]'
            }`}
          >
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
            <span className="truncate">{t('workspace.tabInterview')}</span>
          </button>
        ) : (
          <Link
            href="/session"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              isInterview ? 'text-[#2c4a43]' : 'text-[#54625e]'
            }`}
          >
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
            <span className="truncate">{t('workspace.tabInterview')}</span>
          </Link>
        )}

        <Link
          href="/session/live-talk"
          className={`flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            isLiveTalk ? 'text-[#2c4a43]' : 'text-[#54625e]'
          }`}
        >
          <AudioLines className="h-5 w-5" aria-hidden="true" />
          <span className="truncate">{t('workspace.tabLiveTalk')}</span>
        </Link>

        <Link
          href="/admin"
          className={`flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            isAdmin ? 'text-[#2c4a43]' : 'text-[#54625e]'
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          <span className="truncate">Admin</span>
        </Link>

        {pathname === '/session' && onSelectPrivacy ? (
          <button
            type="button"
            onClick={onSelectPrivacy}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
              isPrivacy ? 'text-[#2c4a43]' : 'text-[#54625e]'
            }`}
          >
            <Shield className="h-5 w-5" aria-hidden="true" />
            <span className="truncate">{t('workspace.tabPrivacy')}</span>
          </button>
        ) : (
          <Link
            href="/session?tab=privacy"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              isPrivacy ? 'text-[#2c4a43]' : 'text-[#54625e]'
            }`}
          >
            <Shield className="h-5 w-5" aria-hidden="true" />
            <span className="truncate">{t('workspace.tabPrivacy')}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
