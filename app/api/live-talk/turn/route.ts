import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { resolveUiLocaleForInterview } from '@/lib/i18n/languages';
import { requireAuthUser, verifyRealtimeToken } from '@/lib/server/auth';
import {
  generateCharacterReport,
  runInterviewTurn,
  synthesizeCalmSpeech,
  transcribeAudioClip,
  type VoiceProfile,
} from '@/lib/server/interview-engine';
import { getOwnedSession, saveSession } from '@/lib/server/store';

const ALLOWED_AUDIO_MIME_PREFIXES = [
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/mp3',
];

export async function POST(req: NextRequest) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      realtimeToken?: unknown;
      interviewToken?: unknown;
      interviewLang?: unknown;
      audioBase64?: unknown;
      audioMimeType?: unknown;
      textFallback?: unknown;
      voiceProfile?: unknown;
      voiceGender?: unknown;
    };

    const voiceProfile: VoiceProfile =
      body.voiceProfile === 'calm_male' || body.voiceGender === 'male'
        ? 'calm_male'
        : 'gentle_female';

    const realtimeToken =
      typeof body.realtimeToken === 'string' ? body.realtimeToken.trim() : '';
    if (!verifyRealtimeToken(realtimeToken, user.id)) {
      return NextResponse.json(
        { error: 'Realtime-Sitzung abgelaufen. Bitte neu verbinden.' },
        { status: 401 }
      );
    }

    const interviewToken =
      typeof body.interviewToken === 'string' ? body.interviewToken.trim() : '';
    const session = getOwnedSession(interviewToken, user.id);
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (typeof body.interviewLang === 'string' && body.interviewLang.trim()) {
      session.interviewLang = resolveUiLocaleForInterview(body.interviewLang);
    }

    if (session.status === 'paused') {
      session.status = 'active';
      session.snapshotPending = false;
    }

    let userTranscript =
      typeof body.textFallback === 'string' ? body.textFallback.trim().slice(0, 3000) : '';

    if (!userTranscript && typeof body.audioBase64 === 'string' && body.audioBase64.length > 0) {
      const rawMime =
        typeof body.audioMimeType === 'string' ? body.audioMimeType.toLowerCase() : 'audio/webm';
      const baseMime = rawMime.split(';')[0].trim();
      const safeMime = ALLOWED_AUDIO_MIME_PREFIXES.includes(baseMime)
        ? baseMime
        : 'audio/webm';

      // Guard against oversized payloads (~8MB base64 ceiling)
      if (body.audioBase64.length > 8_000_000) {
        return NextResponse.json(
          { error: 'Audioaufnahme zu lang. Bitte kürzer sprechen.' },
          { status: 413 }
        );
      }

      userTranscript = await transcribeAudioClip(
        body.audioBase64,
        safeMime,
        session.interviewLang
      );
    }

    if (!userTranscript) {
      return NextResponse.json(
        { error: 'Kein gesprochener Inhalt erkannt. Bitte noch einmal ruhig sprechen.' },
        { status: 422 }
      );
    }

    session.messages.push({
      id: `msg_${crypto.randomUUID()}`,
      role: 'user',
      text: userTranscript,
      createdAt: new Date().toISOString(),
      via: 'voice',
    });

    const turnResult = await runInterviewTurn(session, userTranscript, {
      forVoice: true,
    });
    session.fortschritt = turnResult.fortschritt;

    const assistantMsg = {
      id: `msg_${crypto.randomUUID()}`,
      role: 'assistant' as const,
      text: turnResult.reply,
      createdAt: new Date().toISOString(),
      via: 'voice' as const,
    };
    session.messages.push(assistantMsg);

    if (turnResult.shouldComplete) {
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

    let speech: { audioBase64: string; mimeType: string } | null = null;
    try {
      speech = await synthesizeCalmSpeech(
        turnResult.reply,
        session.interviewLang,
        voiceProfile
      );
    } catch (ttsErr) {
      console.error('[live-talk] synthesizeCalmSpeech failed:', ttsErr);
      // If TTS momentarily fails, still return transcript + text cleanly
      speech = null;
    }

    return NextResponse.json({
      userTranscript,
      assistantReply: turnResult.reply,
      audioBase64: speech?.audioBase64 ?? null,
      audioMimeType: speech?.mimeType ?? null,
      session,
    });
  } catch {
    return NextResponse.json(
      { error: 'Sprachbeitrag konnte nicht verarbeitet werden.' },
      { status: 500 }
    );
  }
}
