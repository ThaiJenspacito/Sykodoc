import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/server/auth';
import { getOwnedSession, saveSession } from '@/lib/server/store';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { token } = await context.params;
  const session = getOwnedSession(token, user.id);
  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  try {
    const body = (await req.json()) as { email?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 120) : '';
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    // TODO (Mail-Versand): E-Mail-Adresse ausschließlich für einmalige Report-Benachrichtigung
    // über deinen Transactional-Mail-Dienst (z. B. Postmark/Resend/SMTP) verarbeiten und danach löschen.
    session.notifyEmail = email;
    saveSession(session);

    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: 'Could not save email' }, { status: 500 });
  }
}
