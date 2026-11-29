import { NextRequest, NextResponse } from 'next/server';
import { issueRealtimeToken, requireAuthUser } from '@/lib/server/auth';
import { getInterviewLanguage } from '@/lib/i18n/languages';
import { getOwnedSession } from '@/lib/server/store';

/**
 * Serverseitiger Realtime-Session- & Token-Endpunkt für den Live-Talk.
 *
 * Stellt ein kurzlebiges, signiertes Sitzungstoken und die Audio-Konfiguration bereit.
 *
 * TODO (Optionaler WebRTC / Externer Realtime-Provider):
 * Falls zusätzlich ein externer WebRTC-SDP-Endpunkt (z. B. LiveKit / OpenAI Realtime /
 * eigener Sykodoc-Voice-Server unter `process.env.SYKODOC_BACKEND_URL`) eingebunden werden
 * soll, kann hier das serverseitige Ephemeral-Token bzw. ICE-Server-Setup zurückgegeben werden.
 */
export async function POST(req: NextRequest) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      interviewToken?: unknown;
      locale?: unknown;
    };

    const interviewToken =
      typeof body.interviewToken === 'string' ? body.interviewToken.trim() : '';
    const session = interviewToken ? getOwnedSession(interviewToken, user.id) : null;

    if (!session) {
      return NextResponse.json(
        { error: 'Keine aktive Interview-Sitzung gefunden.' },
        { status: 404 }
      );
    }

    const { token: realtimeToken, expiresAt } = issueRealtimeToken(user);
    const lang = getInterviewLanguage(session.interviewLang);

    return NextResponse.json({
      realtimeToken,
      expiresAt,
      transport: 'server-audio-turn',
      interviewToken: session.token,
      interviewLang: lang.code,
      bcp47: lang.bcp47,
      dir: lang.dir,
      voice: {
        provider: 'gemini-tts',
        voiceName: 'Kore',
        sampleRateHz: 24000,
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Live-Talk-Sitzung konnte nicht initialisiert werden.' },
      { status: 500 }
    );
  }
}
