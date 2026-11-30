import { NextRequest, NextResponse } from 'next/server';
import { resolveUiLocaleForInterview } from '@/lib/i18n/languages';
import { requireAuthUser } from '@/lib/server/auth';
import {
  generateCharacterReport,
  generateOpeningQuestion,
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

  try {
    const body = (await req.json()) as {
      action?: unknown;
      interviewLang?: unknown;
    };
    const action = body.action;

    if (action === 'set_language') {
      const nextLang =
        typeof body.interviewLang === 'string'
          ? resolveUiLocaleForInterview(body.interviewLang)
          : session.interviewLang;

      if (session.interviewLang !== nextLang) {
        session.interviewLang = nextLang;
        // If no user messages have been sent yet, localize the opening greeting too
        if (
          session.messages.length === 1 &&
          session.messages[0]?.role === 'assistant'
        ) {
          const localizedOpening = await generateOpeningQuestion({
            name: session.name,
            age: session.age,
            gender: session.gender,
            interviewLang: nextLang,
          });
          session.messages[0] = {
            ...session.messages[0],
            text: localizedOpening,
          };
        }
        saveSession(session);
      }
      return NextResponse.json({ session });
    }

    if (action === 'pause') {
      if (session.status === 'active') {
        session.status = 'paused';
        session.snapshotPending = true;
        saveSession(session);
        // Simulate brief snapshot completion while paused
        setTimeout(() => {
          const current = getOwnedSession(token, user.id);
          if (current && current.snapshotPending) {
            current.snapshotPending = false;
            saveSession(current);
          }
        }, 3200);
      }
      return NextResponse.json({ session });
    }

    if (action === 'resume') {
      if (session.status === 'paused') {
        session.status = 'active';
        session.snapshotPending = false;
        saveSession(session);
      }
      return NextResponse.json({ session });
    }

    if (action === 'complete') {
      session.status = 'completed';
      session.snapshotPending = false;
      session.reportStatus = 'pending';
      saveSession(session);

      try {
        session.reportContent = await generateCharacterReport(session);
        session.reportStatus = 'ready';
      } catch {
        session.reportStatus = 'failed';
      }
      saveSession(session);
      return NextResponse.json({ session });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Action failed' }, { status: 500 });
  }
}
