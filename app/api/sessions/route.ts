import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/server/auth';
import { isUiLocale } from '@/lib/i18n/languages';
import { generateOpeningQuestion } from '@/lib/server/interview-engine';
import {
  createInterviewSession,
  findResumableSessionByName,
  listUserSessions,
  saveSession,
  type KonfrontationLevel,
} from '@/lib/server/store';

const VALID_KONFRONTATION = new Set<KonfrontationLevel>(['sanft', 'mittel', 'hart']);

export async function GET(req: NextRequest) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const sessions = listUserSessions(user.id).map((s) => {
    const userMessages = s.messages.filter((m) => m.role === 'user');
    const turnWordCounts = userMessages.map((m) => {
      const trimmed = m.text.trim();
      return trimmed ? trimmed.split(/\s+/).length : 0;
    });
    return {
      token: s.token,
      name: s.name,
      age: s.age,
      interviewLang: s.interviewLang,
      konfrontation: s.konfrontation,
      status: s.status,
      reportStatus: s.reportStatus,
      fortschritt: s.fortschritt,
      messageCount: s.messages.length,
      turnWordCounts,
      voiceTurns: userMessages.filter((m) => m.via === 'voice').length,
      dictationTurns: userMessages.filter((m) => m.via === 'dictation').length,
      textTurns: userMessages.filter((m) => !m.via || m.via === 'text').length,
      updatedAt: s.updatedAt,
    };
  });

  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: unknown;
      age?: unknown;
      gender?: unknown;
      interviewLang?: unknown;
      konfrontation?: unknown;
      forschungConsent?: unknown;
      forceNew?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
    const age = typeof body.age === 'number' ? Math.trunc(body.age) : parseInt(String(body.age ?? ''), 10);
    const gender = typeof body.gender === 'string' ? body.gender.trim().slice(0, 40) : '';
    const interviewLang =
      typeof body.interviewLang === 'string' && isUiLocale(body.interviewLang)
        ? body.interviewLang
        : 'en';
    const konfrontation: KonfrontationLevel =
      typeof body.konfrontation === 'string' &&
      VALID_KONFRONTATION.has(body.konfrontation as KonfrontationLevel)
        ? (body.konfrontation as KonfrontationLevel)
        : 'mittel';
    const forschungConsent = Boolean(body.forschungConsent);
    const forceNew = Boolean(body.forceNew);

    if (!name) {
      return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
    }
    if (!Number.isFinite(age) || age < 10 || age > 120) {
      return NextResponse.json({ error: 'Valid age (10–120) is required.' }, { status: 400 });
    }

    // Resume existing session when the exact same name is entered (per Sykodoc beta behavior)
    if (!forceNew) {
      const existing = findResumableSessionByName(user.id, name);
      if (existing) {
        if (existing.status === 'paused') {
          existing.status = 'active';
          existing.snapshotPending = false;
          saveSession(existing);
        }
        return NextResponse.json({ session: existing, resumed: true });
      }
    }

    const openingMessage = await generateOpeningQuestion({
      name,
      age,
      gender,
      interviewLang,
    });

    const session = createInterviewSession({
      userId: user.id,
      name,
      age,
      gender,
      interviewLang,
      konfrontation,
      forschungConsent,
      openingMessage,
    });

    return NextResponse.json({ session, resumed: false }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error && err.message === 'GEMINI_API_KEY_MISSING'
        ? 'Server-Konfiguration für Gemini fehlt.'
        : 'Interview konnte nicht gestartet werden.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
