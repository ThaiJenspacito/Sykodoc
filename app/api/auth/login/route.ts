import { NextRequest, NextResponse } from 'next/server';
import { authAdapter, issueSessionToken } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: unknown;
      password?: unknown;
    };

    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'E-Mail und Passwort sind erforderlich.' },
        { status: 400 }
      );
    }

    const user = await authAdapter.authenticate(email, password);
    if (!user) {
      return NextResponse.json(
        { error: 'E-Mail oder Passwort stimmen nicht überein.' },
        { status: 401 }
      );
    }

    const { token, expiresAt } = issueSessionToken(user);
    return NextResponse.json({ user, token, expiresAt });
  } catch {
    return NextResponse.json(
      { error: 'Anmeldung derzeit nicht möglich.' },
      { status: 500 }
    );
  }
}
