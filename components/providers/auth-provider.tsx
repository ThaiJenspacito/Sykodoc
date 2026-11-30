'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { InterviewSession } from '@/lib/server/store';
import { useLocale } from './locale-provider';

export interface ClientUser {
  id: string;
  email: string;
  displayName: string;
  provider?: 'credentials' | 'google' | 'line';
  createdAt: string;
}

interface AuthContextValue {
  user: ClientUser | null;
  token: string | null;
  isAuthenticated: boolean;
  activeSession: InterviewSession | null;
  setActiveSession: (session: InterviewSession | null) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ ok: boolean; error?: string }>;
  completeOAuthTicket: (ticket: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Hält das signierte Bearer-Token streng im Arbeitsspeicher (niemals in localStorage
 * oder sessionStorage) und stellt eine saubere Schnittstelle für Route-Guards bereit.
 *
 * TODO (Auth.js / Clerk / Supabase Auth):
 * Bei produktiver Anbindung hier `useSession()` (Auth.js), `useAuth()` (Clerk)
 * oder `supabase.auth.onAuthStateChange` anbinden.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<InterviewSession | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        user?: ClientUser;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.user || !data.token) {
        return { ok: false, error: data.error };
      }
      setUser(data.user);
      setToken(data.token);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Verbindung zum Server fehlgeschlagen.' };
    }
  }, []);

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, displayName }),
        });
        const data = (await res.json()) as {
          user?: ClientUser;
          token?: string;
          error?: string;
        };
        if (!res.ok || !data.user || !data.token) {
          return { ok: false, error: data.error };
        }
        setUser(data.user);
        setToken(data.token);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Verbindung zum Server fehlgeschlagen.' };
      }
    },
    []
  );

  const completeOAuthTicket = useCallback(async (ticket: string) => {
    try {
      const res = await fetch('/api/auth/oauth/exchange', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket }),
      });
      const data = (await res.json()) as {
        user?: ClientUser;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.user || !data.token) {
        return { ok: false, error: data.error };
      }
      setUser(data.user);
      setToken(data.token);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Verbindung zum Server fehlgeschlagen.' };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setActiveSession(null);
  }, []);

  const authFetch = useCallback(
    async (input: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers ?? {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (init?.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(input, { ...init, headers });
      if (res.status === 401) {
        setUser(null);
        setToken(null);
      }
      return res;
    },
    [token]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        activeSession,
        setActiveSession,
        login,
        register,
        completeOAuthTicket,
        logout,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

/**
 * Route-Guard für geschützte Bereiche (`/session`, `/session/live-talk`).
 * Verhindert unautorisierten Zugriff und leitet ruhig zur Login-Ansicht weiter.
 */
export function SessionGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, token, authFetch } = useAuth();
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loginTarget =
      pathname && pathname.startsWith('/') && pathname !== '/session'
        ? `/login?next=${encodeURIComponent(pathname)}`
        : '/login';

    if (!isAuthenticated || !token) {
      router.replace(loginTarget);
      return;
    }

    authFetch('/api/auth/me')
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setVerified(true);
        } else {
          router.replace(loginTarget);
        }
      })
      .catch(() => {
        if (!cancelled) router.replace(loginTarget);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token, authFetch, router, pathname]);

  if (!isAuthenticated || !verified) {
    return (
      <div className="min-h-[60dvh] flex items-center justify-center px-6">
        <div className="glass-panel rounded-2xl px-6 py-5 text-sm text-[#54625e]">
          {t('auth.guardLoading')}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
