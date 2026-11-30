'use client';

import { useSyncExternalStore } from 'react';
import type { UiLocale } from '@/lib/i18n/languages';
import { isVoiceProfile, type VoiceProfile } from '@/lib/realtime/voice-client';

export type ReadAloudStatus = 'idle' | 'speaking' | 'paused' | 'unsupported';
export type ReadAloudRate = 0.85 | 1 | 1.15;

export interface ReadAloudSnapshot {
  supported: boolean;
  status: ReadAloudStatus;
  activeId: string | null;
  activeTitle: string | null;
  rate: ReadAloudRate;
  chunkIndex: number;
  totalChunks: number;
}

export interface ReadAloudCopy {
  readAloud: string;
  readPage: string;
  readReport: string;
  readSection: string;
  readMessage: string;
  pause: string;
  resume: string;
  stop: string;
  speaking: string;
  paused: string;
  speedLabel: string;
  speedCalm: string;
  speedNormal: string;
  speedBrisk: string;
  unsupported: string;
  controlsRegion: string;
}

const READ_ALOUD_COPY: Record<UiLocale, ReadAloudCopy> = {
  en: {
    readAloud: 'Read aloud',
    readPage: 'Listen to page',
    readReport: 'Read report aloud',
    readSection: 'Read section aloud',
    readMessage: 'Read message aloud',
    pause: 'Pause reading',
    resume: 'Resume reading',
    stop: 'Stop reading',
    speaking: 'Reading aloud…',
    paused: 'Reading paused',
    speedLabel: 'Reading speed',
    speedCalm: 'Calm (0.85×)',
    speedNormal: 'Normal (1.0×)',
    speedBrisk: 'Brisk (1.15×)',
    unsupported: 'Read aloud is not supported in this browser.',
    controlsRegion: 'Read aloud controls',
  },
  de: {
    readAloud: 'Vorlesen',
    readPage: 'Seite vorlesen',
    readReport: 'Report vorlesen',
    readSection: 'Abschnitt vorlesen',
    readMessage: 'Nachricht vorlesen',
    pause: 'Vorlesen pausieren',
    resume: 'Vorlesen fortsetzen',
    stop: 'Vorlesen beenden',
    speaking: 'Liest vor…',
    paused: 'Pausiert',
    speedLabel: 'Lesegeschwindigkeit',
    speedCalm: 'Ruhig (0,85×)',
    speedNormal: 'Normal (1,0×)',
    speedBrisk: 'Zügig (1,15×)',
    unsupported: 'Vorlesen wird von diesem Browser nicht unterstützt.',
    controlsRegion: 'Vorlesesteuerung',
  },
  fr: {
    readAloud: 'Lire à voix haute',
    readPage: 'Écouter la page',
    readReport: 'Écouter le rapport',
    readSection: 'Lire cette section',
    readMessage: 'Lire le message',
    pause: 'Mettre en pause',
    resume: 'Reprendre la lecture',
    stop: 'Arrêter la lecture',
    speaking: 'Lecture en cours…',
    paused: 'Lecture en pause',
    speedLabel: 'Vitesse de lecture',
    speedCalm: 'Calme (0,85×)',
    speedNormal: 'Normale (1,0×)',
    speedBrisk: 'Rapide (1,15×)',
    unsupported: 'La lecture vocale n’est pas prise en charge par ce navigateur.',
    controlsRegion: 'Commandes de lecture vocale',
  },
  es: {
    readAloud: 'Leer en voz alta',
    readPage: 'Escuchar página',
    readReport: 'Escuchar informe',
    readSection: 'Leer sección',
    readMessage: 'Leer mensaje',
    pause: 'Pausar lectura',
    resume: 'Reanudar lectura',
    stop: 'Detener lectura',
    speaking: 'Leyendo…',
    paused: 'Lectura en pausa',
    speedLabel: 'Velocidad de lectura',
    speedCalm: 'Calmada (0,85×)',
    speedNormal: 'Normal (1,0×)',
    speedBrisk: 'Ágil (1,15×)',
    unsupported: 'La lectura en voz alta no está disponible en este navegador.',
    controlsRegion: 'Controles de lectura en voz alta',
  },
  it: {
    readAloud: 'Leggi ad alta voce',
    readPage: 'Ascolta la pagina',
    readReport: 'Ascolta il report',
    readSection: 'Leggi sezione',
    readMessage: 'Leggi messaggio',
    pause: 'Metti in pausa',
    resume: 'Riprendi lettura',
    stop: 'Ferma lettura',
    speaking: 'Lettura in corso…',
    paused: 'Lettura in pausa',
    speedLabel: 'Velocità di lettura',
    speedCalm: 'Calma (0,85×)',
    speedNormal: 'Normale (1,0×)',
    speedBrisk: 'Scorrevole (1,15×)',
    unsupported: 'La lettura vocale non è supportata da questo browser.',
    controlsRegion: 'Controlli di lettura vocale',
  },
  pt: {
    readAloud: 'Ler em voz alta',
    readPage: 'Ouvir página',
    readReport: 'Ouvir relatório',
    readSection: 'Ler seção',
    readMessage: 'Ler mensagem',
    pause: 'Pausar leitura',
    resume: 'Retomar leitura',
    stop: 'Parar leitura',
    speaking: 'Lendo…',
    paused: 'Leitura pausada',
    speedLabel: 'Velocidade de leitura',
    speedCalm: 'Calma (0,85×)',
    speedNormal: 'Normal (1,0×)',
    speedBrisk: 'Ágil (1,15×)',
    unsupported: 'A leitura em voz alta não é suportada neste navegador.',
    controlsRegion: 'Controles de leitura em voz alta',
  },
  nl: {
    readAloud: 'Voorlezen',
    readPage: 'Pagina voorlezen',
    readReport: 'Rapport voorlezen',
    readSection: 'Sectie voorlezen',
    readMessage: 'Bericht voorlezen',
    pause: 'Voorlezen pauzeren',
    resume: 'Voorlezen hervatten',
    stop: 'Voorlezen stoppen',
    speaking: 'Leest voor…',
    paused: 'Gepauzeerd',
    speedLabel: 'Leessnelheid',
    speedCalm: 'Rustig (0,85×)',
    speedNormal: 'Normaal (1,0×)',
    speedBrisk: 'Vlot (1,15×)',
    unsupported: 'Voorlezen wordt niet ondersteund door deze browser.',
    controlsRegion: 'Voorleesbediening',
  },
  pl: {
    readAloud: 'Czytaj na głos',
    readPage: 'Odsłuchaj stronę',
    readReport: 'Odsłuchaj raport',
    readSection: 'Czytaj sekcję',
    readMessage: 'Czytaj wiadomość',
    pause: 'Wstrzymaj czytanie',
    resume: 'Wznów czytanie',
    stop: 'Zatrzymaj czytanie',
    speaking: 'Czytanie…',
    paused: 'Wstrzymano',
    speedLabel: 'Tempo czytania',
    speedCalm: 'Spokojne (0,85×)',
    speedNormal: 'Normalne (1,0×)',
    speedBrisk: 'Szybsze (1,15×)',
    unsupported: 'Czytanie na głos nie jest obsługiwane w tej przeglądarce.',
    controlsRegion: 'Sterowanie czytaniem na głos',
  },
  ru: {
    readAloud: 'Озвучить',
    readPage: 'Прослушать страницу',
    readReport: 'Прослушать отчёт',
    readSection: 'Озвучить раздел',
    readMessage: 'Озвучить сообщение',
    pause: 'Пауза',
    resume: 'Продолжить',
    stop: 'Остановить',
    speaking: 'Озвучивание…',
    paused: 'На паузе',
    speedLabel: 'Скорость речи',
    speedCalm: 'Спокойно (0,85×)',
    speedNormal: 'Обычно (1,0×)',
    speedBrisk: 'Быстрее (1,15×)',
    unsupported: 'Озвучивание не поддерживается этим браузером.',
    controlsRegion: 'Управление озвучиванием',
  },
  uk: {
    readAloud: 'Озвучити',
    readPage: 'Прослухати сторінку',
    readReport: 'Прослухати звіт',
    readSection: 'Озвучити розділ',
    readMessage: 'Озвучити повідомлення',
    pause: 'Пауза',
    resume: 'Продовжити',
    stop: 'Зупинити',
    speaking: 'Озвучення…',
    paused: 'На паузі',
    speedLabel: 'Швидкість читання',
    speedCalm: 'Спокійно (0,85×)',
    speedNormal: 'Звичайно (1,0×)',
    speedBrisk: 'Швидше (1,15×)',
    unsupported: 'Озвучення не підтримується цим браузером.',
    controlsRegion: 'Керування озвученням',
  },
  tr: {
    readAloud: 'Sesli oku',
    readPage: 'Sayfayı dinle',
    readReport: 'Raporu dinle',
    readSection: 'Bölümü oku',
    readMessage: 'Mesajı oku',
    pause: 'Okumayı duraklat',
    resume: 'Okumaya devam et',
    stop: 'Okumayı durdur',
    speaking: 'Sesli okunuyor…',
    paused: 'Duraklatıldı',
    speedLabel: 'Okuma hızı',
    speedCalm: 'Sakin (0,85×)',
    speedNormal: 'Normal (1,0×)',
    speedBrisk: 'Hızlı (1,15×)',
    unsupported: 'Sesli okuma bu tarayıcıda desteklenmiyor.',
    controlsRegion: 'Sesli okuma kontrolleri',
  },
  th: {
    readAloud: 'อ่านออกเสียง',
    readPage: 'ฟังเนื้อหาหน้านี้',
    readReport: 'ฟังรายงาน',
    readSection: 'อ่านหัวข้อนี้',
    readMessage: 'อ่านข้อความนี้',
    pause: 'หยุดชั่วคราว',
    resume: 'อ่านต่อ',
    stop: 'หยุดอ่าน',
    speaking: 'กำลังอ่านออกเสียง…',
    paused: 'หยุดชั่วคราว',
    speedLabel: 'ความเร็วในการอ่าน',
    speedCalm: 'ช้า สงบ (0.85×)',
    speedNormal: 'ปกติ (1.0×)',
    speedBrisk: 'เร็วขึ้น (1.15×)',
    unsupported: 'เบราว์เซอร์นี้ไม่รองรับการอ่านออกเสียง',
    controlsRegion: 'ตัวควบคุมการอ่านออกเสียง',
  },
  zh: {
    readAloud: '朗读',
    readPage: '朗读本页',
    readReport: '朗读报告',
    readSection: '朗读此段落',
    readMessage: '朗读此消息',
    pause: '暂停朗读',
    resume: '继续朗读',
    stop: '停止朗读',
    speaking: '正在朗读…',
    paused: '已暂停朗读',
    speedLabel: '朗读语速',
    speedCalm: '舒缓 (0.85×)',
    speedNormal: '标准 (1.0×)',
    speedBrisk: '轻快 (1.15×)',
    unsupported: '当前浏览器不支持语音朗读。',
    controlsRegion: '语音朗读控制栏',
  },
  ar: {
    readAloud: 'قراءة بصوت مسموع',
    readPage: 'الاستماع للصفحة',
    readReport: 'الاستماع للتقرير',
    readSection: 'قراءة القسم',
    readMessage: 'قراءة الرسالة',
    pause: 'إيقاف مؤقت',
    resume: 'متابعة القراءة',
    stop: 'إيقاف القراءة',
    speaking: 'جارٍ القراءة…',
    paused: 'متوقف مؤقتاً',
    speedLabel: 'سرعة القراءة',
    speedCalm: 'هادئة (0.85×)',
    speedNormal: 'عادية (1.0×)',
    speedBrisk: 'أسرع (1.15×)',
    unsupported: 'القراءة الصوتية غير مدعومة في هذا المتصفح.',
    controlsRegion: 'عناصر التحكم في القراءة الصوتية',
  },
};

export function getReadAloudCopy(locale: UiLocale): ReadAloudCopy {
  return READ_ALOUD_COPY[locale] ?? READ_ALOUD_COPY.en;
}

const RATE_STORAGE_KEY = 'sykodoc_read_aloud_rate';
const VOICE_PREF_KEY = 'sykodoc_live_talk_voice';
const VALID_RATES: readonly ReadAloudRate[] = [0.85, 1, 1.15];

function isReadAloudRate(value: number): value is ReadAloudRate {
  return VALID_RATES.includes(value as ReadAloudRate);
}

function readStoredRate(): ReadAloudRate {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(RATE_STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (isReadAloudRate(parsed)) return parsed;
    }
  } catch {
    // Ignore restricted storage
  }
  return 1;
}

function readPreferredVoiceProfile(): VoiceProfile {
  if (typeof window === 'undefined') return 'gentle_female';
  try {
    const saved = window.localStorage.getItem(VOICE_PREF_KEY);
    if (isVoiceProfile(saved)) return saved;
  } catch {
    // Ignore restricted storage
  }
  return 'gentle_female';
}

/**
 * Splits long text into natural sentence/clause chunks (<= 180 chars)
 * with full support for scripts without Latin periods or word spaces
 * such as Thai (`th-TH`) and Chinese (`zh-CN`).
 */
function splitIntoReadableChunks(text: string, langBcp47 = 'en-US'): string[] {
  const cleaned = text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
  if (!cleaned) return [];

  const maxChunkLen = 180;
  const paragraphs = cleaned
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const segmentSentences = (para: string): string[] => {
    if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
      try {
        const segmenter = new Intl.Segmenter(langBcp47, {
          granularity: 'sentence',
        });
        const segs = Array.from(segmenter.segment(para))
          .map((item) => item.segment.trim())
          .filter(Boolean);
        if (segs.length > 1) return segs;
      } catch {
        // Fall through to regex splitter
      }
    }
    // Supports Latin, Arabic, CJK punctuation, and Thai space-separated clauses
    return (
      para.match(/[^.!?؟。！？；]+(?:[.!?؟。！？；]+|\s+|$)/g) ?? [para]
    );
  };

  const splitOversizedPiece = (piece: string): string[] => {
    if (piece.length <= maxChunkLen) return [piece];

    let tokens: string[] = [];
    if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
      try {
        const wordSeg = new Intl.Segmenter(langBcp47, { granularity: 'word' });
        tokens = Array.from(wordSeg.segment(piece)).map((s) => s.segment);
      } catch {
        tokens = [];
      }
    }

    if (tokens.length <= 1) {
      // Split by whitespace or CJK punctuation, or fallback to character windows
      const spaceOrPunct = piece.split(/(\s+|[，、；：,;:]+)/).filter(Boolean);
      if (spaceOrPunct.length > 1) {
        tokens = spaceOrPunct;
      } else {
        const slices: string[] = [];
        for (let i = 0; i < piece.length; i += maxChunkLen) {
          slices.push(piece.slice(i, i + maxChunkLen));
        }
        return slices;
      }
    }

    const parts: string[] = [];
    let current = '';
    for (const tok of tokens) {
      if ((current + tok).length <= maxChunkLen) {
        current += tok;
      } else {
        if (current.trim()) parts.push(current.trim());
        if (tok.length <= maxChunkLen) {
          current = tok;
        } else {
          for (let i = 0; i < tok.length; i += maxChunkLen) {
            parts.push(tok.slice(i, i + maxChunkLen));
          }
          current = '';
        }
      }
    }
    if (current.trim()) parts.push(current.trim());
    return parts;
  };

  const chunks: string[] = [];
  for (const para of paragraphs) {
    if (para.length <= maxChunkLen) {
      chunks.push(para);
      continue;
    }

    const sentences = segmentSentences(para);
    let buffer = '';
    const joiner = /^(zh|th)/i.test(langBcp47) ? ' ' : ' ';

    for (const sentence of sentences) {
      const s = sentence.trim();
      if (!s) continue;
      const candidate = buffer ? `${buffer}${joiner}${s}` : s;
      if (candidate.length <= maxChunkLen) {
        buffer = candidate;
      } else {
        if (buffer) chunks.push(buffer);
        if (s.length <= maxChunkLen) {
          buffer = s;
        } else {
          const subParts = splitOversizedPiece(s);
          for (let i = 0; i < subParts.length - 1; i++) {
            chunks.push(subParts[i]);
          }
          buffer = subParts[subParts.length - 1] ?? '';
        }
      }
    }
    if (buffer) chunks.push(buffer);
  }

  return chunks;
}

const MALE_VOICE_HINTS = [
  'male',
  'markus',
  'stefan',
  'daniel',
  'thomas',
  'martin',
  'alex',
  'david',
  'george',
  'arthur',
  'oliver',
  'reed',
  'luca',
  'pablo',
  'yuri',
  'maged',
  'tarik',
  'aaron',
  'fred',
  'rishi',
  'guy',
  'christopher',
  'eric',
  // Thai & Chinese male voices
  'niwat',
  'yunxi',
  'yunjian',
  'yunyang',
  'kangkang',
];

const FEMALE_VOICE_HINTS = [
  'female',
  'anna',
  'petra',
  'helena',
  'vicki',
  'katja',
  'samantha',
  'karen',
  'moira',
  'serena',
  'martha',
  'amelie',
  'aurelie',
  'monica',
  'paulina',
  'alice',
  'federica',
  'luciana',
  'ellen',
  'zosia',
  'milena',
  'yelda',
  // Thai & Chinese female voices
  'kanya',
  'premwadee',
  'narisa',
  'tingting',
  'ting-ting',
  'xiaoxiao',
  'xiaoyi',
  'meijia',
  'sin-ji',
  'laila',
  'mariam',
  'aria',
  'jenny',
  'sara',
  'natasha',
];

function selectVoiceForLocale(
  langBcp47: string,
  profile: VoiceProfile
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const targetFull = langBcp47.toLowerCase().replace(/_/g, '-');
  const targetBase = targetFull.split('-')[0];

  const exactMatches = voices.filter(
    (v) => v.lang.toLowerCase().replace(/_/g, '-') === targetFull
  );
  const baseMatches = voices.filter((v) => {
    const vBase = v.lang.toLowerCase().replace(/_/g, '-').split('-')[0];
    return vBase === targetBase;
  });
  const pool =
    exactMatches.length > 0
      ? exactMatches
      : baseMatches.length > 0
      ? baseMatches
      : [];

  if (!pool.length) return null;

  const preferredHints =
    profile === 'calm_male' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;

  const scored = pool
    .map((voice) => {
      const nameLower = voice.name.toLowerCase();
      let score = 0;
      if (preferredHints.some((hint) => nameLower.includes(hint))) score += 10;
      if (nameLower.includes('natural') || nameLower.includes('enhanced')) {
        score += 4;
      }
      if (voice.localService) score += 2;
      if (voice.default) score += 1;
      return { voice, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.voice ?? pool[0] ?? null;
}

class ReadAloudEngine {
  private listeners = new Set<() => void>();
  private chunks: string[] = [];
  private currentLang = 'en-US';
  private playbackToken = 0;
  private initializedClient = false;
  private usingServerFallback = false;
  private activeAudioEl: HTMLAudioElement | null = null;
  private activeAudioUrl: string | null = null;
  private activeAbortController: AbortController | null = null;

  private snapshot: ReadAloudSnapshot = {
    supported: true,
    status: 'idle',
    activeId: null,
    activeTitle: null,
    rate: 1,
    chunkIndex: 0,
    totalChunks: 0,
  };

  private readonly serverSnapshot: ReadAloudSnapshot = {
    supported: true,
    status: 'idle',
    activeId: null,
    activeTitle: null,
    rate: 1,
    chunkIndex: 0,
    totalChunks: 0,
  };

  private ensureClientInit() {
    if (this.initializedClient || typeof window === 'undefined') return;
    this.initializedClient = true;
    // Always supported because we have both Web Speech API and server-side Gemini TTS fallback
    const hasWebSpeech =
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance !== 'undefined';
    this.snapshot = {
      ...this.snapshot,
      supported: true,
      status: 'idle',
      rate: readStoredRate(),
    };
    if (hasWebSpeech) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.addEventListener('beforeunload', () => {
        this.cleanupAudioAndSpeech();
      });
    }
  }

  private cleanupAudioAndSpeech() {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    if (this.activeAudioEl) {
      this.activeAudioEl.pause();
      this.activeAudioEl.currentTime = 0;
      this.activeAudioEl = null;
    }
    if (this.activeAudioUrl) {
      URL.revokeObjectURL(this.activeAudioUrl);
      this.activeAudioUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }

  private emit(partial: Partial<ReadAloudSnapshot>) {
    this.snapshot = { ...this.snapshot, ...partial };
    for (const listener of this.listeners) {
      listener();
    }
  }

  public subscribe = (listener: () => void) => {
    this.ensureClientInit();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public getSnapshot = (): ReadAloudSnapshot => {
    this.ensureClientInit();
    return this.snapshot;
  };

  public getServerSnapshot = (): ReadAloudSnapshot => {
    return this.serverSnapshot;
  };

  public speak(
    id: string,
    text: string,
    langBcp47: string,
    title?: string
  ): void {
    this.ensureClientInit();
    if (typeof window === 'undefined') return;

    const targetLang = langBcp47 || 'en-US';
    const chunks = splitIntoReadableChunks(text, targetLang);
    if (!chunks.length) return;

    this.playbackToken += 1;
    const token = this.playbackToken;
    this.chunks = chunks;
    this.currentLang = targetLang;
    this.usingServerFallback = false;

    this.cleanupAudioAndSpeech();

    this.emit({
      status: 'speaking',
      activeId: id,
      activeTitle: title ?? null,
      chunkIndex: 0,
      totalChunks: chunks.length,
    });

    this.speakChunkAt(0, token);
  }

  private speakChunkAt(index: number, token: number, forceBrowserOnly = false) {
    if (token !== this.playbackToken) return;
    if (index >= this.chunks.length) {
      this.chunks = [];
      this.usingServerFallback = false;
      this.emit({
        status: 'idle',
        activeId: null,
        activeTitle: null,
        chunkIndex: 0,
        totalChunks: 0,
      });
      return;
    }

    const voiceProfile = readPreferredVoiceProfile();
    const hasWebSpeech =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance !== 'undefined';

    const matchedVoice = hasWebSpeech
      ? selectVoiceForLocale(this.currentLang, voiceProfile)
      : null;

    // For non-Latin scripts like Thai (`th`) and Chinese (`zh`), if the browser has no
    // native voice installed for that language, Web Speech Synthesis produces silence.
    // Automatically route through our server-side Gemini TTS (`/api/tts`) in that case.
    const isNonLatinNeedVoice = /^(th|zh|ar|ru|uk)/i.test(this.currentLang);
    if (
      !forceBrowserOnly &&
      (this.usingServerFallback ||
        !hasWebSpeech ||
        (!matchedVoice && isNonLatinNeedVoice))
    ) {
      this.usingServerFallback = true;
      void this.speakChunkViaServerTts(index, token, voiceProfile);
      return;
    }

    if (!hasWebSpeech) {
      this.stop();
      return;
    }

    const utterance = new window.SpeechSynthesisUtterance(this.chunks[index]);
    utterance.lang = this.currentLang;
    utterance.rate = this.snapshot.rate;
    utterance.pitch = 1;

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      if (token !== this.playbackToken) return;
      this.emit({
        status: 'speaking',
        chunkIndex: index,
      });
    };

    utterance.onend = () => {
      if (token !== this.playbackToken) return;
      this.speakChunkAt(index + 1, token, forceBrowserOnly);
    };

    utterance.onerror = (ev) => {
      if (token !== this.playbackToken) return;
      if (ev.error === 'interrupted' || ev.error === 'canceled') return;
      if (!forceBrowserOnly) {
        // Fallback seamlessly to server-side Gemini TTS if native browser voice errors
        this.usingServerFallback = true;
        void this.speakChunkViaServerTts(index, token, voiceProfile);
        return;
      }
      this.stop();
    };

    window.speechSynthesis.speak(utterance);
  }

  private async speakChunkViaServerTts(
    index: number,
    token: number,
    voiceProfile: VoiceProfile
  ): Promise<void> {
    if (token !== this.playbackToken || typeof window === 'undefined') return;

    this.emit({
      status: 'speaking',
      chunkIndex: index,
    });

    const controller = new AbortController();
    this.activeAbortController = controller;

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: this.chunks[index],
          lang: this.currentLang,
          voiceProfile,
        }),
      });

      if (token !== this.playbackToken) return;
      if (!res.ok) {
        throw new Error('TTS request failed');
      }

      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (!data.audioBase64 || token !== this.playbackToken) {
        throw new Error('Empty audio payload');
      }

      const binary = window.atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);

      if (this.activeAudioUrl) {
        URL.revokeObjectURL(this.activeAudioUrl);
      }
      this.activeAudioUrl = url;

      const audio = new Audio(url);
      audio.playbackRate = this.snapshot.rate;
      this.activeAudioEl = audio;

      await new Promise<void>((resolve, reject) => {
        audio.onended = () => resolve();
        audio.onerror = () => reject(new Error('Audio playback error'));
        if (this.snapshot.status === 'paused') {
          return;
        }
        audio.play().catch(reject);
      });

      if (token !== this.playbackToken) return;
      this.speakChunkAt(index + 1, token);
    } catch (err) {
      if (token !== this.playbackToken) return;
      if (err instanceof DOMException && err.name === 'AbortError') return;

      // Graceful fallback to browser speechSynthesis if server TTS is momentarily unavailable
      const hasWebSpeech =
        'speechSynthesis' in window &&
        typeof window.SpeechSynthesisUtterance !== 'undefined';
      if (hasWebSpeech) {
        this.usingServerFallback = false;
        this.speakChunkAt(index, token, true);
        return;
      }

      this.chunks = [];
      this.usingServerFallback = false;
      this.emit({
        status: 'idle',
        activeId: null,
        activeTitle: null,
        chunkIndex: 0,
        totalChunks: 0,
      });
    }
  }

  public pause(): void {
    if (this.snapshot.status !== 'speaking') return;
    if (this.usingServerFallback && this.activeAudioEl) {
      this.activeAudioEl.pause();
      this.emit({ status: 'paused' });
      return;
    }
    try {
      window.speechSynthesis.pause();
      this.emit({ status: 'paused' });
    } catch {
      this.stop();
    }
  }

  public resume(): void {
    if (this.snapshot.status !== 'paused') return;
    if (this.usingServerFallback && this.activeAudioEl) {
      this.emit({ status: 'speaking' });
      this.activeAudioEl.play().catch(() => {
        const idx = this.snapshot.chunkIndex;
        const token = ++this.playbackToken;
        this.speakChunkAt(idx, token);
      });
      return;
    }
    try {
      window.speechSynthesis.resume();
      this.emit({ status: 'speaking' });
    } catch {
      const idx = this.snapshot.chunkIndex;
      const token = ++this.playbackToken;
      window.speechSynthesis.cancel();
      this.speakChunkAt(idx, token);
    }
  }

  public stop(): void {
    this.playbackToken += 1;
    this.chunks = [];
    this.usingServerFallback = false;
    this.cleanupAudioAndSpeech();
    this.emit({
      status: 'idle',
      activeId: null,
      activeTitle: null,
      chunkIndex: 0,
      totalChunks: 0,
    });
  }

  public cycleRate(): void {
    this.ensureClientInit();
    const currentIdx = VALID_RATES.indexOf(this.snapshot.rate);
    const nextRate = VALID_RATES[(currentIdx + 1) % VALID_RATES.length];
    this.setRate(nextRate);
  }

  public setRate(nextRate: ReadAloudRate): void {
    this.ensureClientInit();
    try {
      window.localStorage.setItem(RATE_STORAGE_KEY, String(nextRate));
    } catch {
      // Non-critical UI preference
    }

    const wasSpeaking = this.snapshot.status === 'speaking';
    const currentIdx = this.snapshot.chunkIndex;
    this.emit({ rate: nextRate });

    if (this.usingServerFallback && this.activeAudioEl) {
      this.activeAudioEl.playbackRate = nextRate;
      return;
    }

    if (wasSpeaking && this.chunks.length > 0 && typeof window !== 'undefined') {
      const token = ++this.playbackToken;
      window.speechSynthesis.cancel();
      this.speakChunkAt(currentIdx, token);
    }
  }
}

export const readAloudEngine = new ReadAloudEngine();

export function useReadAloud(): ReadAloudSnapshot {
  return useSyncExternalStore(
    readAloudEngine.subscribe,
    readAloudEngine.getSnapshot,
    readAloudEngine.getServerSnapshot
  );
}
