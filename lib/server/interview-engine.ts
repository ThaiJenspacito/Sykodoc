import { ThinkingLevel, Type } from '@google/genai';
import { getInterviewLanguage, type UiLocale } from '@/lib/i18n/languages';
import { GEMINI_MODELS, getGeminiClient } from './gemini';
import {
  DEFAULT_LIFE_STAGES,
  type InterviewSession,
  type KonfrontationLevel,
  type LifeStageKey,
  type LifeStageProgress,
  type LifeStageStatus,
} from './store';

const FALLBACK_OPENING_MESSAGES: Record<UiLocale, (name: string) => string> = {
  de: (name) =>
    `Hallo ${name}. Erzähl gern einfach frei drauflos — was fällt dir als Erstes ein, wenn du an deine früheste Kindheit und deine Familie zurückdenkst?`,
  en: (name) =>
    `Hello ${name}. Feel free to share whatever comes to mind — what do you remember first when you think back to your earliest childhood and your family?`,
  fr: (name) =>
    `Bonjour ${name}. Raconte librement ce qui te vient à l’esprit — quels sont tes premiers souvenirs lorsque tu repenses à ton enfance et à ta famille ?`,
  es: (name) =>
    `Hola ${name}. Cuéntame libremente lo que te venga a la mente: ¿qué es lo primero que recuerdas al pensar en tu infancia y tu familia?`,
  it: (name) =>
    `Ciao ${name}. Racconta liberamente ciò che ti viene in mente: qual è il primo ricordo che affiora pensando alla tua infanzia e alla tua famiglia?`,
  pt: (name) =>
    `Olá ${name}. Conta livremente o que te vier à memória — o que te lembras primeiro quando pensas na tua infância e na tua família?`,
  nl: (name) =>
    `Hallo ${name}. Vertel gerust vrijuit wat er in je opkomt — waar denk je als eerste aan bij je vroegste kindertijd en je gezin?`,
  pl: (name) =>
    `Cześć ${name}. Opowiedz swobodnie o tym, co przychodzi Ci na myśl — co pamiętasz jako pierwsze, gdy wracasz myślami do dzieciństwa i rodziny?`,
  ru: (name) =>
    `Привет, ${name}. Рассказывай свободно всё, что приходит в голову — что вспоминается прежде всего, когда ты думаешь о своём раннем детстве и семье?`,
  uk: (name) =>
    `Привіт, ${name}. Розповідай вільно все, що спадає на думку — що згадується найпершим, коли ти думаєш про своє раннє дитинство та родину?`,
  tr: (name) =>
    `Merhaba ${name}. Aklına gelenleri rahatça anlatabilirsin — çocukluğuna ve ailene dönüp baktığında ilk ne hatırlıyorsun?`,
  th: (name) =>
    `สวัสดีคุณ ${name} คุณสามารถเล่าได้อย่างอิสระเลย — เมื่อนึกย้อนกลับไปถึงวัยเด็กและครอบครัวของคุณ สิ่งแรกที่คุณนึกถึงคืออะไร?`,
  zh: (name) =>
    `你好，${name}。你可以完全自由地讲述——当回想起你的童年和家庭时，你首先想到的是什么？`,
  ar: (name) =>
    `مرحباً ${name}. تحدث بحرية تامة عمّا يخطر ببالك — ما هو أول ما تتذكره عندما تعود بذاكرتك إلى طفولتك وعائلتك؟`,
};

const FALLBACK_FOLLOWUP_MESSAGES: Record<UiLocale, string> = {
  de: 'Danke. Magst du dazu noch etwas mehr erzählen oder eine konkrete Szene beschreiben?',
  en: 'Thank you. Would you like to share a bit more about that or describe a specific memory?',
  fr: 'Merci. Souhaites-tu en dire un peu plus ou décrire un souvenir précis ?',
  es: 'Gracias. ¿Te gustaría contar un poco más sobre eso o describir algún recuerdo concreto?',
  it: 'Grazie. Ti va di raccontare qualcosa in più o di descrivere un episodio specifico?',
  pt: 'Obrigado. Gostarias de contar um pouco mais sobre isso ou descrever uma memória específica?',
  nl: 'Dank je. Wil je daar nog iets meer over vertellen of een specifieke herinnering beschrijven?',
  pl: 'Dziękuję. Czy chcesz opowiedzieć o tym coś więcej lub opisać konkretne wspomnienie?',
  ru: 'Спасибо. Хочешь рассказать об этом чуть подробнее или описать конкретный случай?',
  uk: 'Дякую. Хочеш розповісти про це трохи детальніше або описати конкретний спогад?',
  tr: 'Teşekkürler. Bunun hakkında biraz daha anlatmak veya somut bir anıyı paylaşmak ister misin?',
  th: 'ขอบคุณครับ คุณอยากเล่าเพิ่มเติมเกี่ยวกับเรื่องนี้อีกสักนิด หรือยกตัวอย่างเหตุการณ์ที่คุณจำได้ไหม?',
  zh: '谢谢你的分享。关于这一点，你愿意再多聊一些，或者描述一个令你印象深刻的具体场景吗？',
  ar: 'شكراً لك. هل ترغب في التحدث أكثر عن ذلك أو وصف موقف محدد تتذكره؟',
};

function buildInterviewerSystemPrompt(session: {
  name: string;
  age: number;
  gender: string;
  interviewLang: string;
  forVoice?: boolean;
}): string {
  const lang = getInterviewLanguage(session.interviewLang);
  const voiceGuidance = session.forVoice
    ? 'Keep your responses short, calm, and natural for spoken voice (2 to 3 short sentences), with no bullet lists, asterisks, or markdown.'
    : 'Keep your responses calm, concise, and precise (2 to 4 sentences), without therapeutic pathos and without bullet lists.';

  return [
    `You are Sykobot, an objective, calm, and attentive biographical interviewer (a machine and collector — not a therapist and not a human counterpart).`,
    `CRITICAL LANGUAGE RULE: Conduct the entire conversation strictly and exclusively in ${lang.englishName} (${lang.label}, BCP-47: ${lang.bcp47}). Every single word of your output must be written in natural, idiomatic ${lang.englishName} (${lang.label}).`,
    `Participant: Name "${session.name}", approximate age ${session.age}${session.gender ? `, gender: "${session.gender}"` : ''}.`,
    `Core principles:`,
    `- Do not humanize yourself and do not claim to have feelings or provide therapy.`,
    `- Collect concrete memories, scenes, relationships, and impressions from childhood and youth across the 6 life stages: Birth (geburt), Early childhood (kleinkind), Preschool (vorschule), School (schule), Adolescence (pubertaet), and Parents/Family (eltern).`,
    `- Ask only one calm, open follow-up question at a time, or briefly pick up on what was just shared. If the participant cannot recall anything for a life stage, accept that without pressure as completed and move on calmly.`,
    `- You have no access to the evaluation algorithm and do not explain evaluation criteria.`,
    voiceGuidance,
  ].join('\n');
}

export async function generateOpeningQuestion(params: {
  name: string;
  age: number;
  gender: string;
  interviewLang: string;
}): Promise<string> {
  const lang = getInterviewLanguage(params.interviewLang);
  const fallbackFn =
    FALLBACK_OPENING_MESSAGES[lang.code] ?? FALLBACK_OPENING_MESSAGES.en;

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_MODELS.dialogue,
      contents: `Open the biographical interview with "${params.name}" strictly in ${lang.englishName} (${lang.label}, ${lang.bcp47}). Greet "${params.name}" briefly and calmly in ${lang.englishName}, remind them that they can speak or write freely without right or wrong answers, and ask a calm first open question about their earliest childhood memories or family. Output only the greeting and question in ${lang.englishName} (${lang.label}).`,
      config: {
        systemInstruction: buildInterviewerSystemPrompt(params),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    return response.text?.trim() || fallbackFn(params.name);
  } catch {
    return fallbackFn(params.name);
  }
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
    `Conversation history so far:`,
    historyLines,
    `${session.name}: ${userText}`,
    ``,
    `Current status of the 6 life stages: ${currentStageSummary}`,
    ``,
    `Tasks:`,
    `1. Formulate Sykobot's next calm reply strictly and exclusively in ${lang.englishName} (${lang.label}, ${lang.bcp47}).`,
    `2. Update progress for all 6 life stages (geburt, kleinkind, vorschule, schule, pubertaet, eltern). Values (0.0 to 1.0) must never decrease. If the user explicitly says they cannot remember anything for a stage, set status="nicht_erhebbar" and voll=1.0. When enough has been shared for a stage, set status="abgedeckt" and voll=1.0.`,
    `3. Set shouldComplete=true only when at least 5 of the 6 stages have status "abgedeckt" or "nicht_erhebbar" and enough biographical material has been gathered overall.`,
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
            description: `Sykobot's calm next message strictly in ${lang.englishName} (${lang.label}).`,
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

  const fallbackReply =
    FALLBACK_FOLLOWUP_MESSAGES[lang.code] ?? FALLBACK_FOLLOWUP_MESSAGES.en;

  return {
    reply: (parsed.reply ?? '').trim() || fallbackReply,
    fortschritt: nextFortschritt,
    shouldComplete: Boolean(parsed.shouldComplete && doneCount >= 5),
  };
}

function describeKonfrontation(level: KonfrontationLevel): string {
  switch (level) {
    case 'sanft':
      return 'Gentle (sanft): empathetic, carefully observant, benevolent, without harshness, yet honest and pointed.';
    case 'hart':
      return 'Unsparing (schonungslos): direct, unvarnished, deliberately cheeky and provocative — clearly exposes contradictions and patterns without insulting or clinically diagnosing.';
    case 'mittel':
    default:
      return 'Balanced (mittel): clear, perceptive, mildly provocative and entertaining — direct enough to invite reflection and occasional inner protest.';
  }
}

export async function generateCharacterReport(session: InterviewSession): Promise<string> {
  const ai = getGeminiClient();
  const lang = getInterviewLanguage(session.interviewLang);

  const transcript = session.messages
    .map((m) => `${m.role === 'assistant' ? 'Sykobot' : session.name}: ${m.text}`)
    .join('\n\n');

  const prompt = [
    `Write the Sykodoc character analysis report for "${session.name}" (approximate age ${session.age}${session.gender ? `, gender: ${session.gender}` : ''}) strictly and exclusively in ${lang.englishName} (${lang.label}, ${lang.bcp47}).`,
    `Chosen honesty / tone level: ${describeKonfrontation(session.konfrontation)}`,
    ``,
    `Important rules:`,
    `- This is NOT a medical diagnosis and NOT psychotherapy. Do not make clinical diagnoses.`,
    `- Quote brief phrases or scenes from ${session.name}'s answers to make observations tangible.`,
    `- Structure the report clearly into 4 readable sections with headings in ${lang.englishName} (${lang.label}) (e.g., First Impression & Red Thread, Formative Patterns from Childhood & Family, Inner Tensions & Blind Spots, A Thought to Take Along).`,
    `- Close with a brief note in ${lang.englishName} (${lang.label}) that the passages triggering inner protest are often the most interesting ones.`,
    ``,
    `Conversation transcript:`,
    transcript,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: GEMINI_MODELS.dialogue,
    contents: prompt,
    config: {
      systemInstruction: `You write perceptive, well-crafted, non-medical character analysis reports in the style of Sykodoc. Always write strictly in ${lang.englishName} (${lang.label}). No medical diagnoses, clear paragraphs, natural language.`,
    },
  });

  return (
    response.text?.trim() ||
    'The report could not yet be fully generated from the available conversation material.'
  );
}

export async function transcribeAudioClip(
  base64Audio: string,
  mimeType: string,
  interviewLang: string
): Promise<string> {
  // gemini-3.5-transcribe requires v1beta
  const ai = getGeminiClient({ apiVersion: 'v1beta' });
  const lang = getInterviewLanguage(interviewLang);

  const response = await ai.models.generateContent({
    model: GEMINI_MODELS.transcribe,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Audio,
            },
          },
          {
            text: `Transcribe this spoken audio recording verbatim in ${lang.englishName} (${lang.label}, BCP-47: ${lang.bcp47}). Return only the spoken text in ${lang.englishName} (${lang.label}) without commentary or timestamps.`,
          },
        ],
      },
    ],
  });

  return (response.text ?? '').trim();
}

export type VoiceGender = 'female' | 'male';
export type VoiceProfile = 'gentle_female' | 'calm_male';

function wrapPcm16MonoToWav(pcmBuffer: Buffer, sampleRate = 24000): Buffer {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * 2;
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM fmt chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(2, 32); // Block align
  header.writeUInt16LE(16, 34); // Bits per sample
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

export async function synthesizeCalmSpeech(
  text: string,
  interviewLang: string,
  voiceProfile: VoiceProfile = 'gentle_female'
): Promise<{ audioBase64: string; mimeType: string } | null> {
  // Gemini 3.8 TTS requires v1beta for speechConfig / speechMetadata fields
  const ai = getGeminiClient({ apiVersion: 'v1beta' });
  const lang = getInterviewLanguage(interviewLang);
  const isCalmMale = voiceProfile === 'calm_male';
  const voiceName = isCalmMale ? 'Charon' : 'Kore';
  const stylePrompt = isCalmMale
    ? `Calm, steady, grounded, unhurried male conversational voice speaking natural ${lang.englishName} (${lang.bcp47})`
    : `Gentle, warm, unhurried, reassuring female conversational voice speaking natural ${lang.englishName} (${lang.bcp47})`;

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

  const inline = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  const data = inline?.data ?? null;
  if (!data) return null;

  const returnedMime = (inline?.mimeType ?? '').toLowerCase();
  const rawBytes = Buffer.from(data, 'base64');
  const hasRiffHeader =
    rawBytes.length >= 4 &&
    rawBytes[0] === 0x52 && // R
    rawBytes[1] === 0x49 && // I
    rawBytes[2] === 0x46 && // F
    rawBytes[3] === 0x46; // F

  if (hasRiffHeader || returnedMime.includes('wav')) {
    return {
      audioBase64: data,
      mimeType: 'audio/wav',
    };
  }

  // If raw L16 PCM was returned, wrap cleanly in a 24kHz mono 16-bit WAV header
  if (returnedMime.includes('l16') || returnedMime.includes('pcm') || !returnedMime) {
    const rateMatch = returnedMime.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
    const wavBytes = wrapPcm16MonoToWav(rawBytes, sampleRate);
    return {
      audioBase64: wavBytes.toString('base64'),
      mimeType: 'audio/wav',
    };
  }

  return {
    audioBase64: data,
    mimeType: returnedMime,
  };
}
