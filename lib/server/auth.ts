import crypto from 'crypto';
import type { NextRequest } from 'next/server';

export type AuthProviderKind = 'credentials' | 'google' | 'line';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  provider: AuthProviderKind;
  createdAt: string;
}

interface StoredUser extends AuthUser {
  passwordHash?: string;
  passwordSalt?: string;
  providerUserId?: string;
}

interface OAuthTicketRecord {
  user: AuthUser;
  expiresAt: number;
}

/**
 * Austauschbare Auth-Adapter-Schnittstelle (Credentials + Google OAuth + LINE Auth).
 *
 * TODO (Auth.js / Clerk / Supabase Auth):
 * Ersetze den lokalen In-Memory-Adapter bei Bedarf durch deine produktive Datenbank
 * oder einen Identity-Provider (Auth.js, Clerk, Supabase Auth).
 */
export interface AuthAdapter {
  register(email: string, password: string, displayName: string): Promise<AuthUser>;
  authenticate(email: string, password: string): Promise<AuthUser | null>;
  upsertOAuthUser(params: {
    provider: 'google' | 'line';
    providerUserId: string;
    email?: string;
    displayName: string;
  }): Promise<AuthUser>;
  findById(userId: string): Promise<AuthUser | null>;
}

const globalForAuth = globalThis as unknown as {
  __sykodocUsers?: Map<string, StoredUser>;
  __sykodocOAuthTickets?: Map<string, OAuthTicketRecord>;
  __sykodocSigningKey?: string;
};

function getUserMap(): Map<string, StoredUser> {
  if (!globalForAuth.__sykodocUsers) {
    globalForAuth.__sykodocUsers = new Map<string, StoredUser>();
  }
  return globalForAuth.__sykodocUsers;
}

function getTicketMap(): Map<string, OAuthTicketRecord> {
  if (!globalForAuth.__sykodocOAuthTickets) {
    globalForAuth.__sykodocOAuthTickets = new Map<string, OAuthTicketRecord>();
  }
  return globalForAuth.__sykodocOAuthTickets;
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

function toPublicUser(u: StoredUser): AuthUser {
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    provider: u.provider,
    createdAt: u.createdAt,
  };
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
      provider: 'credentials',
      createdAt: new Date().toISOString(),
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
    };
    users.set(stored.id, stored);
    return toPublicUser(stored);
  },

  async authenticate(email: string, password: string): Promise<AuthUser | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getUserMap();
    for (const user of users.values()) {
      if (
        user.email === normalizedEmail &&
        user.passwordSalt &&
        user.passwordHash
      ) {
        const ok = verifyPassword(password, user.passwordSalt, user.passwordHash);
        if (!ok) return null;
        return toPublicUser(user);
      }
    }
    return null;
  },

  async upsertOAuthUser(params: {
    provider: 'google' | 'line';
    providerUserId: string;
    email?: string;
    displayName: string;
  }): Promise<AuthUser> {
    const users = getUserMap();
    const normalizedEmail = params.email?.trim().toLowerCase();

    // 1. Match by provider + providerUserId first
    for (const existing of users.values()) {
      if (
        existing.provider === params.provider &&
        existing.providerUserId === params.providerUserId
      ) {
        existing.displayName = params.displayName.trim().slice(0, 60) || existing.displayName;
        if (normalizedEmail) existing.email = normalizedEmail;
        return toPublicUser(existing);
      }
    }

    // 2. If verified email matches an existing user, link account safely
    if (normalizedEmail) {
      for (const existing of users.values()) {
        if (existing.email === normalizedEmail) {
          return toPublicUser(existing);
        }
      }
    }

    const fallbackEmail =
      normalizedEmail || `${params.provider}_${params.providerUserId.slice(0, 12)}@oauth.sykodoc.local`;
    const stored: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      email: fallbackEmail,
      displayName: params.displayName.trim().slice(0, 60) || 'Sykodoc User',
      provider: params.provider,
      providerUserId: params.providerUserId,
      createdAt: new Date().toISOString(),
    };
    users.set(stored.id, stored);
    return toPublicUser(stored);
  },

  async findById(userId: string): Promise<AuthUser | null> {
    const user = getUserMap().get(userId);
    if (!user) return null;
    return toPublicUser(user);
  },
};

interface SignedPayload {
  sub?: string;
  email?: string;
  name?: string;
  provider?: AuthProviderKind;
  nonce?: string;
  exp: number;
  purpose: 'session' | 'realtime' | 'oauth_state_google' | 'oauth_state_line';
}

function signPayload(payload: SignedPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyPayload(
  token: string,
  expectedPurpose: SignedPayload['purpose']
): SignedPayload | null {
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
    ) as SignedPayload;
    if (payload.purpose !== expectedPurpose) return null;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function issueSessionToken(user: AuthUser): { token: string; expiresAt: string } {
  const exp = Date.now() + 1000 * 60 * 60 * 12;
  const token = signPayload({
    sub: user.id,
    email: user.email,
    name: user.displayName,
    provider: user.provider,
    exp,
    purpose: 'session',
  });
  return { token, expiresAt: new Date(exp).toISOString() };
}

export function issueRealtimeToken(user: AuthUser): { token: string; expiresAt: string } {
  const exp = Date.now() + 1000 * 60 * 30;
  const token = signPayload({
    sub: user.id,
    email: user.email,
    name: user.displayName,
    provider: user.provider,
    exp,
    purpose: 'realtime',
  });
  return { token, expiresAt: new Date(exp).toISOString() };
}

export function verifyRealtimeToken(token: string, expectedUserId: string): boolean {
  const payload = verifyPayload(token, 'realtime');
  return Boolean(payload && payload.sub === expectedUserId);
}

export function issueOAuthState(provider: 'google' | 'line'): string {
  return signPayload({
    nonce: crypto.randomBytes(16).toString('hex'),
    exp: Date.now() + 1000 * 60 * 10, // 10 minutes
    purpose: provider === 'google' ? 'oauth_state_google' : 'oauth_state_line',
  });
}

export function verifyOAuthState(state: string, provider: 'google' | 'line'): boolean {
  const purpose = provider === 'google' ? 'oauth_state_google' : 'oauth_state_line';
  return Boolean(verifyPayload(state, purpose));
}

export function issueOAuthExchangeTicket(user: AuthUser): string {
  const map = getTicketMap();
  const now = Date.now();
  // Prune expired tickets
  for (const [key, rec] of map.entries()) {
    if (rec.expiresAt <= now) map.delete(key);
  }
  const ticket = crypto.randomBytes(24).toString('base64url');
  map.set(ticket, { user, expiresAt: now + 60_000 });
  return ticket;
}

export function consumeOAuthExchangeTicket(ticket: string): AuthUser | null {
  const map = getTicketMap();
  const record = map.get(ticket);
  if (!record) return null;
  map.delete(ticket);
  if (Date.now() > record.expiresAt) return null;
  return record.user;
}

export function getAppBaseUrl(req: NextRequest): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/+$/, '');
  }
  return req.nextUrl.origin.replace(/\/+$/, '');
}

export function renderOAuthPopupResultHtml(params: {
  ok: boolean;
  provider: 'google' | 'line';
  ticket?: string;
  error?: string;
}): string {
  const payload = JSON.stringify(
    params.ok
      ? {
          type: 'SYKODOC_OAUTH_SUCCESS',
          provider: params.provider,
          ticket: params.ticket,
        }
      : {
          type: 'SYKODOC_OAUTH_ERROR',
          provider: params.provider,
          error: params.error || 'Authentication failed.',
        }
  );

  // Safe JSON serialization escaping </script>
  const safePayload = payload.replace(/</g, '\\u003c');
  const messageText = params.ok
    ? 'Anmeldung erfolgreich. Dieses Fenster schließt sich automatisch.'
    : 'Anmeldung abgebrochen oder fehlgeschlagen. Du kannst dieses Fenster schließen.';

  return `<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sykodoc Auth</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #f6f7f5; color: #1c2422; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .box { background: rgba(255,255,255,0.85); border: 1px solid rgba(28,36,34,0.1); border-radius: 16px; padding: 24px 28px; max-width: 380px; }
    </style>
  </head>
  <body>
    <div class="box">
      <p>${messageText}</p>
    </div>
    <script>
      (function() {
        var msg = ${safePayload};
        if (window.opener) {
          window.opener.postMessage(msg, '*');
          window.close();
        } else {
          window.location.href = '/login';
        }
      })();
    </script>
  </body>
</html>`;
}

export async function requireAuthUser(req: NextRequest): Promise<AuthUser | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) return null;

  const payload = verifyPayload(rawToken, 'session');
  if (!payload || !payload.sub || !payload.email || !payload.name) return null;

  const existing = await authAdapter.findById(payload.sub);
  if (existing) return existing;

  return {
    id: payload.sub,
    email: payload.email,
    displayName: payload.name,
    provider: payload.provider ?? 'credentials',
    createdAt: new Date().toISOString(),
  };
}
