import { NextRequest, NextResponse } from 'next/server';
import { resolveUiLocaleForInterview } from '@/lib/i18n/languages';
import { transcribeAudioClip } from '@/lib/server/interview-engine';

const ALLOWED_AUDIO_MIME_PREFIXES = [
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/mp3',
];

/**
 * Server-side speech-to-text endpoint for VoiceDictationField fallback
 * when a browser's Web Speech API does not support Thai (th-TH), Chinese (zh-CN),
 * or Web SpeechRecognition altogether.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      audioBase64?: unknown;
      audioMimeType?: unknown;
      lang?: unknown;
    };

    const audioBase64 =
      typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    if (!audioBase64) {
      return NextResponse.json({ error: 'Audio is required' }, { status: 400 });
    }

    if (audioBase64.length > 8_000_000) {
      return NextResponse.json(
        { error: 'Audio clip too long' },
        { status: 413 }
      );
    }

    const rawMime =
      typeof body.audioMimeType === 'string'
        ? body.audioMimeType.toLowerCase()
        : 'audio/webm';
    const baseMime = rawMime.split(';')[0].trim();
    const safeMime = ALLOWED_AUDIO_MIME_PREFIXES.includes(baseMime)
      ? baseMime
      : 'audio/webm';

    const rawLang = typeof body.lang === 'string' ? body.lang : 'en';
    const locale = resolveUiLocaleForInterview(rawLang);

    const transcript = await transcribeAudioClip(audioBase64, safeMime, locale);
    return NextResponse.json({ transcript, locale });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Audio transcription failed';
    console.error('[api/transcribe] error:', detail);
    return NextResponse.json(
      { error: 'Audio transcription failed', detail },
      { status: 500 }
    );
  }
}
