import { NextRequest, NextResponse } from 'next/server';
import { authAdapter, issueSessionToken } from '@/lib/server/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: unknown;
      password?: unknown;
      displayName?: unknown;
    };

    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const displayName =
      typeof body.displayName === 'string' ? body.displayName.trim() : '';

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: 'Bitte eine gültige E-Mail-Adresse angeben.' },
        { status: 400 }
      );
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: 'Das Passwort muss mindestens 8 Zeichen lang sein.' },
        { status: 400 }
      );
    }

    const safeName = displayName || email.split('@')[0] || 'Mitglied';
    const user = await authAdapter.register(email, password, safeName);
    const { token, expiresAt } = issueSessionToken(user);

    return NextResponse.json({ user, token, expiresAt }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
      return NextResponse.json(
        { error: 'Diese E-Mail-Adresse ist bereits registriert.' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Registrierung derzeit nicht möglich.' },
      { status: 500 }
    );
  }
}
