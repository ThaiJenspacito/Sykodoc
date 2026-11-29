import { ThinkingLevel, Type } from '@google/genai';
import { getInterviewLanguage } from '@/lib/i18n/languages';
import { GEMINI_MODELS, getGeminiClient } from './gemini';
import {
  DEFAULT_LIFE_STAGES,
  type InterviewSession,
  type KonfrontationLevel,
  type LifeStageKey,
  type LifeStageProgress,
  type LifeStageStatus,
} from './store';

function buildInterviewerSystemPrompt(session: {
  name: string;
  age: number;
  gender: string;
  interviewLang: string;
  forVoice?: boolean;
}): string {
  const lang = getInterviewLanguage(session.interviewLang);
  const voiceGuidance = session.forVoice
    ? 'Halte deine Antworten kurz, ruhig und klar gesprochen (2 bis 3 kurze Sätze), ohne Listen, ohne Sternchen oder Markdown.'
    : 'Halte deine Antworten ruhig, knapp und präzise (2 bis 4 Sätze), ohne therapeutisches Pathos und ohne Aufzählungen.';

  return [
    `Du bist Sykobot, ein sachlicher, ruhiger und aufmerksamer biografischer Interviewer (eine Maschine, ein Sammler — kein Therapeut und kein menschliches Gegenüber).`,
    `Du führst das gesamte Gespräch ausschließlich auf ${lang.label} (Sprachcode: ${lang.code}).`,
    `Gesprächspartner: Name "${session.name}", ungefähres Alter ${session.age}${session.gender ? `, Geschlecht: "${session.gender}"` : ''}.`,
    `Wichtige Haltung:`,
    `- Du vermenschlichst dich nicht und behauptest nicht, Gefühle zu haben oder Therapie zu leisten.`,
    `- Du sammelst konkrete Erinnerungen, Szenen, Beziehungen und Eindrücke aus Kindheit und Jugend entlang der 6 Lebensabschnitte: Geburt (geburt), Kleinkind (kleinkind), Vorschule (vorschule), Schule (schule), Pubertät (pubertaet) und Eltern/Familie (eltern).`,
    `- Frage jeweils nur eine ruhige, offene Anschlussfrage oder greife das Gesagte kurz und präzise auf. Wenn die Person zu einem Abschnitt nichts erinnert, akzeptiere das ohne Druck als erledigt und leite ruhig weiter.`,
    `- Du kennst keinen Auswertungsalgorithmus und erklärst auch keine Bewertungskriterien.`,
    voiceGuidance,
  ].join('\n');
}

export async function generateOpeningQuestion(params: {
  name: string;
  age: number;
  gender: string;
  interviewLang: string;
}): Promise<string> {
  const ai = getGeminiClient();
  const lang = getInterviewLanguage(params.interviewLang);

  const response = await ai.models.generateContent({
    model: GEMINI_MODELS.dialogue,
    contents: `Eröffne das biografische Interview mit ${params.name} in ${lang.label}. Begrüße knapp, sachlich und ruhig, erinnere kurz daran, dass man einfach frei erzählen darf, und stelle eine erste offene Frage zu den frühesten Erinnerungen oder zur Familie/Kindheit.`,
    config: {
      systemInstruction: buildInterviewerSystemPrompt(params),
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return (
    response.text?.trim() ||
    `Hallo ${params.name}. Erzähl gern einfach drauflos — was fällt dir als Erstes ein, wenn du an deine Kindheit und deine Familie zurückdenkst?`
  );
}

interface StageUpdateResult {
  reply: string;
  fortschritt: LifeStageProgress[];
  shouldComplete: boolean;
}

export async function runInterviewTurn(
  session: InterviewSession,
  userText: string,
  options?: { forVoice?: boolean }
): Promise<StageUpdateResult> {
  const ai = getGeminiClient();
  const lang = getInterviewLanguage(session.interviewLang);

  const historyLines = session.messages
    .slice(-14)
    .map((m) => `${m.role === 'assistant' ? 'Sykobot' : session.name}: ${m.text}`)
    .join('\n');

  const currentStageSummary = session.fortschritt
    .map((s) => `${s.key}: voll=${s.voll.toFixed(2)}, blass=${s.blass.toFixed(2)}, status=${s.status}`)
    .join('; ');

  const prompt = [
    `Bisheriger Gesprächsverlauf:`,
    historyLines,
    `${session.name}: ${userText}`,
    ``,
    `Aktueller Stand der 6 Lebensabschnitte: ${currentStageSummary}`,
    ``,
    `Aufgabe:`,
    `1. Formuliere Sykobots nächste ruhige Antwort auf ${lang.label}.`,
    `2. Aktualisiere den Fortschritt für alle 6 Lebensabschnitte (geburt, kleinkind, vorschule, schule, pubertaet, eltern). Werte dürfen nur gleichbleiben oder steigen (0.0 bis 1.0). Wenn der Nutzer ausdrücklich sagt, dass ihm zu einem Abschnitt nichts einfällt, setze status="nicht_erhebbar" und voll=1.0. Wenn genug erzählt wurde, setze status="abgedeckt" und voll=1.0.`,
    `3. Setze shouldComplete=true nur dann, wenn mindestens 5 der 6 Abschnitte den Status "abgedeckt" oder "nicht_erhebbar" haben und insgesamt genug biografisches Material vorliegt.`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: GEMINI_MODELS.dialogue,
    contents: prompt,
    config: {
      systemInstruction: buildInterviewerSystemPrompt({
        ...session,
        forVoice: options?.forVoice,
      }),
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: `Sykobot's calm next message strictly in ${lang.label}.`,
          },
          stages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                key: { type: Type.STRING },
                voll: { type: Type.NUMBER },
                blass: { type: Type.NUMBER },
                status: { type: Type.STRING },
              },
              required: ['key', 'voll', 'blass', 'status'],
            },
          },
          shouldComplete: { type: Type.BOOLEAN },
        },
        required: ['reply', 'stages', 'shouldComplete'],
      },
    },
  });

  const raw = (response.text ?? '{}').trim();
  let parsed: {
    reply?: string;
    stages?: Array<{ key: string; voll: number; blass: number; status: string }>;
    shouldComplete?: boolean;
  } = {};

  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = { reply: raw, stages: [], shouldComplete: false };
  }

  const validStatuses = new Set<LifeStageStatus>([
    'offen',
    'begonnen',
    'abgedeckt',
    'nicht_erhebbar',
  ]);

  const incomingMap = new Map<string, { voll: number; blass: number; status: LifeStageStatus }>();
  for (const item of parsed.stages ?? []) {
    if (DEFAULT_LIFE_STAGES.includes(item.key as LifeStageKey)) {
      const safeStatus: LifeStageStatus = validStatuses.has(item.status as LifeStageStatus)
        ? (item.status as LifeStageStatus)
        : 'begonnen';
      incomingMap.set(item.key, {
        voll: Math.max(0, Math.min(1, Number(item.voll) || 0)),
        blass: Math.max(0, Math.min(1, Number(item.blass) || 0)),
        status: safeStatus,
      });
    }
  }

  // Monotone progression so covered life stages never regress
  const nextFortschritt: LifeStageProgress[] = session.fortschritt.map((prev) => {
    const upd = incomingMap.get(prev.key);
    if (!upd) return prev;
    const isPrevDone = prev.status === 'abgedeckt' || prev.status === 'nicht_erhebbar';
    const nextStatus = isPrevDone ? prev.status : upd.status;
    const nextVoll = Math.max(prev.voll, upd.voll);
    const nextBlass = Math.max(prev.blass, upd.blass, nextVoll);
    return {
      key: prev.key,
      voll: nextStatus === 'abgedeckt' || nextStatus === 'nicht_erhebbar' ? 1 : nextVoll,
      blass: nextStatus === 'abgedeckt' || nextStatus === 'nicht_erhebbar' ? 1 : nextBlass,
      status: nextStatus,
    };
  });

  const doneCount = nextFortschritt.filter(
    (s) => s.status === 'abgedeckt' || s.status === 'nicht_erhebbar'
  ).length;

  return {
    reply: (parsed.reply ?? '').trim() || 'Danke. Magst du dazu noch etwas mehr erzählen?',
    fortschritt: nextFortschritt,
    shouldComplete: Boolean(parsed.shouldComplete && doneCount >= 5),
  };
}

function describeKonfrontation(level: KonfrontationLevel): string {
  switch (level) {
    case 'sanft':
      return 'Sanft: einfühlsam, vorsichtig beobachtend, wohlwollend, ohne unnötige Schärfe, aber dennoch ehrlich und pointiert.';
    case 'hart':
      return 'Schonungslos: direkt, ungeschminkt, absichtlich frech und provokant — legt Widersprüche und Muster klar offen, ohne beleidigend oder klinisch zu diagnostizieren.';
    case 'mittel':
    default:
      return 'Mittel: klar, scharfsinnig, leicht provokant und unterhaltsam — direkt genug, dass es zum Nachdenken und gelegentlichen Widerspruch anregt.';
  }
}

export async function generateCharacterReport(session: InterviewSession): Promise<string> {
  const ai = getGeminiClient();
  const lang = getInterviewLanguage(session.interviewLang);

  const transcript = session.messages
    .map((m) => `${m.role === 'assistant' ? 'Sykobot' : session.name}: ${m.text}`)
    .join('\n\n');

  const prompt = [
    `Erstelle den Sykodoc-Charakteranalyse-Report für ${session.name} (Alter ca. ${session.age}${session.gender ? `, Geschlecht: ${session.gender}` : ''}) ausschließlich in ${lang.label}.`,
    `Gewählter Ton / Ehrlichkeit: ${describeKonfrontation(session.konfrontation)}`,
    ``,
    `Wichtige Regeln:`,
    `- Dies ist KEINE medizinische Diagnose und KEINE Psychotherapie. Stelle keine klinischen Diagnosen.`,
    `- Zitiere punktuell kurze Formulierungen oder Szenen aus den Antworten von ${session.name}, um Beobachtungen greifbar zu machen.`,
    `- Gliedere den Report ruhig und gut lesbar in 4 klare Abschnitte mit Überschriften (z. B. erster Eindruck & roter Faden, prägende Muster aus Kindheit & Elternhaus, innere Spannungen & blinde Flecken, ein Gedanke zum Mitnehmen).`,
    `- Schließe mit einem knappen Hinweis, dass gerade die Stellen, an denen innerer Widerspruch entsteht, oft die interessantesten sind.`,
    ``,
    `Gesprächsprotokoll:`,
    transcript,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: GEMINI_MODELS.dialogue,
    contents: prompt,
    config: {
      systemInstruction:
        'Du schreibst scharfsinnige, literarisch gut lesbare, nicht-medizinische Charakteranalysen im Stil von Sykodoc. Keine medizinischen Diagnosen, klare Absätze, saubere Sprache.',
    },
  });

  return (
    response.text?.trim() ||
    'Der Report konnte aus dem bisherigen Material noch nicht vollständig erstellt werden.'
  );
}

export async function transcribeAudioClip(
  base64Audio: string,
  mimeType: string,
  interviewLang: string
): Promise<string> {
  const ai = getGeminiClient();
  const lang = getInterviewLanguage(interviewLang);

  const response = await ai.models.generateContent({
    model: GEMINI_MODELS.transcribe,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data: base64Audio,
          },
        },
        {
          text: `Transkribiere diese gesprochene Sprachaufnahme wortgetreu in ${lang.label}. Gib ausschließlich den gesprochenen Text ohne Kommentare oder Zeitstempel zurück.`,
        },
      ],
    },
  });

  return (response.text ?? '').trim();
}

export type VoiceGender = 'female' | 'male';
export type VoiceProfile = 'gentle_female' | 'calm_male';

export async function synthesizeCalmSpeech(
  text: string,
  interviewLang: string,
  voiceProfile: VoiceProfile = 'gentle_female'
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const ai = getGeminiClient();
  const lang = getInterviewLanguage(interviewLang);
  const isCalmMale = voiceProfile === 'calm_male';
  const voiceName = isCalmMale ? 'Charon' : 'Kore';
  const stylePrompt = isCalmMale
    ? `Calm, steady, grounded, unhurried male conversational voice speaking natural ${lang.label}`
    : `Gentle, warm, unhurried, reassuring female conversational voice speaking natural ${lang.label}`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODELS.tts,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text,
            speechMetadata: {
              style: stylePrompt,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const data =
    response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;
  if (!data) return null;

  // Unary Gemini 3.8 TTS returns a complete 24kHz mono 16-bit WAV file
  return {
    audioBase64: data,
    mimeType: 'audio/wav',
  };
}
