import crypto from 'crypto';
import type { NextRequest } from 'next/server';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
}

interface StoredUser extends AuthUser {
  passwordHash: string;
  passwordSalt: string;
}

/**
 * Austauschbare Auth-Adapter-Schnittstelle.
 *
 * TODO (Auth.js / Clerk / Supabase Auth):
 * Ersetze den lokalen In-Memory-Adapter durch deinen produktiven Identity-Provider:
 * - Auth.js: `await auth()` aus `@/auth` in `verifyBearerToken` auswerten.
 * - Clerk: `await auth()` aus `@clerk/nextjs/server` nutzen.
 * - Supabase Auth: `supabase.auth.getUser(token)` serverseitig verifizieren.
 */
export interface AuthAdapter {
  register(email: string, password: string, displayName: string): Promise<AuthUser>;
  authenticate(email: string, password: string): Promise<AuthUser | null>;
  findById(userId: string): Promise<AuthUser | null>;
}

const globalForAuth = globalThis as unknown as {
  __sykodocUsers?: Map<string, StoredUser>;
  __sykodocSigningKey?: string;
};

function getUserMap(): Map<string, StoredUser> {
  if (!globalForAuth.__sykodocUsers) {
    globalForAuth.__sykodocUsers = new Map<string, StoredUser>();
  }
  return globalForAuth.__sykodocUsers;
}

function getSigningSecret(): string {
  if (process.env.AUTH_SESSION_SECRET && process.env.AUTH_SESSION_SECRET.length >= 16) {
    return process.env.AUTH_SESSION_SECRET;
  }
  if (!globalForAuth.__sykodocSigningKey) {
    globalForAuth.__sykodocSigningKey = crypto.randomBytes(32).toString('hex');
  }
  return globalForAuth.__sykodocSigningKey;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export const authAdapter: AuthAdapter = {
  async register(email: string, password: string, displayName: string): Promise<AuthUser> {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getUserMap();
    for (const existing of users.values()) {
      if (existing.email === normalizedEmail) {
        throw new Error('EMAIL_EXISTS');
      }
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const stored: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      email: normalizedEmail,
      displayName: displayName.trim().slice(0, 60),
      createdAt: new Date().toISOString(),
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
    };
    users.set(stored.id, stored);

    return {
      id: stored.id,
      email: stored.email,
      displayName: stored.displayName,
      createdAt: stored.createdAt,
    };
  },

  async authenticate(email: string, password: string): Promise<AuthUser | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getUserMap();
    for (const user of users.values()) {
      if (user.email === normalizedEmail) {
        const ok = verifyPassword(password, user.passwordSalt, user.passwordHash);
        if (!ok) return null;
        return {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          createdAt: user.createdAt,
        };
      }
    }
    return null;
  },

  async findById(userId: string): Promise<AuthUser | null> {
    const user = getUserMap().get(userId);
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt,
    };
  },
};

interface SessionTokenPayload {
  sub: string;
  email: string;
  name: string;
  exp: number;
  purpose: 'session' | 'realtime';
}

function signPayload(payload: SessionTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyToken(
  token: string,
  expectedPurpose: 'session' | 'realtime'
): SessionTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionTokenPayload;
    if (payload.purpose !== expectedPurpose) return null;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function issueSessionToken(user: AuthUser): { token: string; expiresAt: string } {
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const token = signPayload({
    sub: user.id,
    email: user.email,
    name: user.displayName,
    exp,
    purpose: 'session',
  });
  return { token, expiresAt: new Date(exp).toISOString() };
}

export function issueRealtimeToken(user: AuthUser): { token: string; expiresAt: string } {
  const exp = Date.now() + 1000 * 60 * 30; // Short-lived 30-minute voice session token
  const token = signPayload({
    sub: user.id,
    email: user.email,
    name: user.displayName,
    exp,
    purpose: 'realtime',
  });
  return { token, expiresAt: new Date(exp).toISOString() };
}

export function verifyRealtimeToken(token: string, expectedUserId: string): boolean {
  const payload = verifyToken(token, 'realtime');
  return Boolean(payload && payload.sub === expectedUserId);
}

export async function requireAuthUser(req: NextRequest): Promise<AuthUser | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) return null;

  const payload = verifyToken(rawToken, 'session');
  if (!payload) return null;

  const existing = await authAdapter.findById(payload.sub);
  if (existing) return existing;

  // Fallback if dev server reloaded memory map while signed token is still valid
  return {
    id: payload.sub,
    email: payload.email,
    displayName: payload.name,
    createdAt: new Date().toISOString(),
  };
}
