'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Globe,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { useLocale } from '@/components/providers/locale-provider';
import { useAuth } from '@/components/providers/auth-provider';
import { SiteHeader, SiteFooter } from '@/components/layout/site-header';

type OAuthProvider = 'google' | 'line';

function resolveSafeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return '/session';
  }
  const allowedPrefixes = ['/admin', '/session'];
  return allowedPrefixes.some(
    (prefix) => raw === prefix || raw.startsWith(`${prefix}/`)
  )
    ? raw
    : '/session';
}

function LoginPageContent() {
  const { t } = useLocale();
  const { isAuthenticated, login, register, completeOAuthTicket } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = resolveSafeNextPath(searchParams.get('next'));

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [configHintUrl, setConfigHintUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [oauthBusy, setOauthBusy] = useState<OAuthProvider | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(nextPath);
    }
  }, [isAuthenticated, nextPath, router]);

  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      const origin = event.origin || '';
      const isTrustedOrigin =
        origin === window.location.origin ||
        origin.endsWith('.run.app') ||
        origin.includes('localhost');
      if (!isTrustedOrigin) return;

      const payload = event.data as
        | { type?: string; ticket?: string; error?: string }
        | null
        | undefined;
      if (!payload || typeof payload !== 'object') return;

      if (payload.type === 'SYKODOC_OAUTH_SUCCESS' && payload.ticket) {
        setError(null);
        setConfigHintUrl(null);
        const result = await completeOAuthTicket(payload.ticket);
        setOauthBusy(null);
        if (!result.ok) {
          setError(result.error || t('auth.errorGeneric'));
          return;
        }
        router.push(nextPath);
      } else if (payload.type === 'SYKODOC_OAUTH_ERROR') {
        setOauthBusy(null);
        setError(payload.error || t('auth.errorGeneric'));
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [completeOAuthTicket, nextPath, router, t]);

  const handleOAuthStart = async (provider: OAuthProvider) => {
    setError(null);
    setConfigHintUrl(null);
    setOauthBusy(provider);

    try {
      const res = await fetch(`/api/auth/oauth/${provider}/url`, {
        method: 'GET',
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        url?: string;
        configured?: boolean;
        callbackUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setOauthBusy(null);
        setError(
          data.configured === false
            ? t('auth.oauthNotConfigured')
            : data.error || t('auth.errorGeneric')
        );
        if (data.callbackUrl) {
          setConfigHintUrl(data.callbackUrl);
        }
        return;
      }

      const width = 540;
      const height = 660;
      const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
      const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));

      const popup = window.open(
        data.url,
        `sykodoc_oauth_${provider}`,
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );

      if (!popup) {
        setOauthBusy(null);
        setError(t('auth.popupBlocked'));
        return;
      }

      // Reset busy state if user closes the popup manually without finishing
      const closedPoll = window.setInterval(() => {
        if (popup.closed) {
          window.clearInterval(closedPoll);
          setOauthBusy((current) => (current === provider ? null : current));
        }
      }, 600);
    } catch {
      setOauthBusy(null);
      setError(t('auth.errorGeneric'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfigHintUrl(null);
    setSubmitting(true);

    try {
      const result =
        mode === 'register'
          ? await register(email, password, displayName)
          : await login(email, password);

      if (!result.ok) {
        setError(result.error || t('auth.errorGeneric'));
        return;
      }

      router.push(nextPath);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader variant="public" />

      <main className="flex-1 mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid w-full max-w-4xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Hauptformular */}
          <section className="glass-panel rounded-3xl p-6 sm:p-9 lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1c2422]">
                {t('auth.title')}
              </h1>
              <p className="text-sm leading-relaxed text-[#54625e]">
                {t('auth.subtitle')}
              </p>
            </div>

            {/* Popup-basierte OAuth-Anmeldung: Google Auth & LINE Login */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={submitting || oauthBusy !== null}
                onClick={() => handleOAuthStart('google')}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#1c2422]/15 bg-white/85 px-4 py-2.5 text-sm font-medium text-[#1c2422] hover:bg-white transition-colors cursor-pointer disabled:opacity-55"
              >
                <Globe className="h-4 w-4 text-[#2c4a43] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {oauthBusy === 'google'
                    ? t('auth.oauthConnecting')
                    : t('auth.continueGoogle')}
                </span>
                <ExternalLink
                  className="h-3.5 w-3.5 text-[#54625e] shrink-0"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                disabled={submitting || oauthBusy !== null}
                onClick={() => handleOAuthStart('line')}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#06c755]/35 bg-[#06c755]/[0.09] px-4 py-2.5 text-sm font-medium text-[#144d2a] hover:bg-[#06c755]/[0.15] transition-colors cursor-pointer disabled:opacity-55"
              >
                <MessageCircle
                  className="h-4 w-4 text-[#059b43] shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {oauthBusy === 'line'
                    ? t('auth.oauthConnecting')
                    : t('auth.continueLine')}
                </span>
                <ExternalLink
                  className="h-3.5 w-3.5 text-[#144d2a]/70 shrink-0"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="relative flex items-center py-0.5">
              <div className="flex-1 border-t border-[#1c2422]/10" />
              <span className="px-3 text-xs font-medium text-[#54625e]">
                {t('auth.orContinueWith')}
              </span>
              <div className="flex-1 border-t border-[#1c2422]/10" />
            </div>

            {/* Modus-Umschalter: Konto anlegen / Anmelden */}
            <div
              role="tablist"
              aria-label={t('auth.title')}
              className="grid grid-cols-2 rounded-xl bg-[#1c2422]/[0.05] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setConfigHintUrl(null);
                }}
                className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#1c2422] shadow-xs'
                    : 'text-[#54625e] hover:text-[#1c2422]'
                }`}
              >
                {t('auth.tabRegister')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setConfigHintUrl(null);
                }}
                className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#1c2422] shadow-xs'
                    : 'text-[#54625e] hover:text-[#1c2422]'
                }`}
              >
                {t('auth.tabLogin')}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-display-name"
                    className="block text-sm font-medium text-[#1c2422]"
                  >
                    {t('auth.displayName')}
                  </label>
                  <input
                    id="auth-display-name"
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t('auth.displayNamePlaceholder')}
                    className="w-full min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/85 px-3.5 text-base text-[#1c2422] placeholder:text-[#54625e]/70 focus:border-[#2c4a43]"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-[#1c2422]"
                >
                  {t('auth.email')}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  className="w-full min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/85 px-3.5 text-base text-[#1c2422] placeholder:text-[#54625e]/70 focus:border-[#2c4a43]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-[#1c2422]"
                >
                  {t('auth.password')}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={
                    mode === 'register' ? 'new-password' : 'current-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('auth.passwordPlaceholder')}
                  className="w-full min-h-[44px] rounded-xl border border-[#1c2422]/15 bg-white/85 px-3.5 text-base text-[#1c2422] placeholder:text-[#54625e]/70 focus:border-[#2c4a43]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="space-y-1.5 rounded-xl border border-[#8c3d32]/25 bg-[#8c3d32]/8 px-4 py-3 text-sm text-[#7a3127]"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                  {configHintUrl && (
                    <p className="ps-6 font-mono text-xs break-all text-[#7a3127]/90">
                      Callback: {configHintUrl}
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || oauthBusy !== null}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#2c4a43] px-5 py-3 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer disabled:opacity-55"
              >
                <span>
                  {submitting
                    ? t('auth.submitting')
                    : mode === 'register'
                    ? t('auth.submitRegister')
                    : t('auth.submitLogin')}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </section>

          {/* Vertraulichkeits-Hinweis */}
          <aside className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2.5 text-[#2c4a43]">
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[#1c2422]">
                {t('auth.privacyTitle')}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#54625e]">
              {t('auth.privacyBody')}
            </p>

            <div className="border-t border-[#1c2422]/8 pt-4 space-y-2 text-xs leading-relaxed text-[#54625e]">
              <p>{t('know.1')}</p>
              <p>{t('know.5')}</p>
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <LoginPageContent />
    </Suspense>
  );
}
