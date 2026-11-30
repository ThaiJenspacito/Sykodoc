import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { resolveUiLocaleForInterview } from '@/lib/i18n/languages';
import { requireAuthUser } from '@/lib/server/auth';
import {
  generateCharacterReport,
  runInterviewTurn,
} from '@/lib/server/interview-engine';
import { getOwnedSession, saveSession } from '@/lib/server/store';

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

  if (session.status !== 'active') {
    return NextResponse.json(
      { error: 'Session is not active.' },
      { status: 409 }
    );
  }

  try {
    const body = (await req.json()) as {
      text?: unknown;
      via?: unknown;
      interviewLang?: unknown;
    };
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 4000) : '';
    const via: 'text' | 'dictation' | 'voice' =
      body.via === 'dictation' || body.via === 'voice' ? body.via : 'text';

    if (typeof body.interviewLang === 'string' && body.interviewLang.trim()) {
      session.interviewLang = resolveUiLocaleForInterview(body.interviewLang);
    }

    if (!text) {
      return NextResponse.json({ error: 'Message text is required.' }, { status: 400 });
    }

    const userMsg = {
      id: `msg_${crypto.randomUUID()}`,
      role: 'user' as const,
      text,
      createdAt: new Date().toISOString(),
      via,
    };
    session.messages.push(userMsg);

    const result = await runInterviewTurn(session, text, { forVoice: false });
    session.fortschritt = result.fortschritt;

    const assistantMsg = {
      id: `msg_${crypto.randomUUID()}`,
      role: 'assistant' as const,
      text: result.reply,
      createdAt: new Date().toISOString(),
      via: 'text' as const,
    };
    session.messages.push(assistantMsg);

    if (result.shouldComplete) {
      session.status = 'completed';
      session.reportStatus = 'pending';
      saveSession(session);
      try {
        session.reportContent = await generateCharacterReport(session);
        session.reportStatus = 'ready';
      } catch {
        session.reportStatus = 'failed';
      }
    }

    saveSession(session);
    return NextResponse.json({ session, assistantMessage: assistantMsg });
  } catch {
    return NextResponse.json(
      { error: 'Antwort konnte nicht verarbeitet werden.' },
      { status: 500 }
    );
  }
}
