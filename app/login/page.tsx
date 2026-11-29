'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';
import { useLocale } from '@/components/providers/locale-provider';
import { useAuth } from '@/components/providers/auth-provider';
import { SiteHeader, SiteFooter } from '@/components/layout/site-header';

export default function LoginPage() {
  const { t } = useLocale();
  const { isAuthenticated, login, register } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/session');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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

      router.push('/session');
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
                  className="flex items-center gap-2.5 rounded-xl border border-[#8c3d32]/25 bg-[#8c3d32]/8 px-4 py-3 text-sm text-[#7a3127]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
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
