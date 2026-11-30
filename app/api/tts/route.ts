import { NextRequest, NextResponse } from 'next/server';
import { resolveUiLocaleForInterview } from '@/lib/i18n/languages';
import {
  synthesizeCalmSpeech,
  type VoiceProfile,
} from '@/lib/server/interview-engine';

/**
 * Server-side TTS endpoint used by the Read-Aloud engine whenever the browser
 * does not have a local OS/Web Speech Synthesis voice installed for the active
 * locale (especially common for Thai `th-TH` and Chinese `zh-CN` on desktop).
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      text?: unknown;
      lang?: unknown;
      voiceProfile?: unknown;
    };

    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    if (!rawText) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const text = rawText.slice(0, 600);
    const rawLang = typeof body.lang === 'string' ? body.lang : 'en';
    const locale = resolveUiLocaleForInterview(rawLang);
    const voiceProfile: VoiceProfile =
      body.voiceProfile === 'calm_male' ? 'calm_male' : 'gentle_female';

    const result = await synthesizeCalmSpeech(text, locale, voiceProfile);
    if (!result) {
      return NextResponse.json(
        { error: 'Speech synthesis unavailable' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      locale,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Speech synthesis failed';
    console.error('[api/tts] synthesis error:', detail);
    return NextResponse.json(
      { error: 'Speech synthesis failed', detail },
      { status: 500 }
    );
  }
}
