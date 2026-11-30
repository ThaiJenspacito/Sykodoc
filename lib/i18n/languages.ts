export type UiLocale =
  | 'de'
  | 'en'
  | 'fr'
  | 'es'
  | 'it'
  | 'pt'
  | 'nl'
  | 'pl'
  | 'ru'
  | 'uk'
  | 'tr'
  | 'th'
  | 'zh'
  | 'ar';

export interface InterviewLanguage {
  code: UiLocale;
  label: string;
  englishName: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
}

/**
 * Alle 14 Sprachpakete (inkl. Deutsch, English, ไทย, 中文, العربية),
 * vollständig für die gesamte Benutzeroberfläche (UI), das Gespräch,
 * die Vorlesefunktion, die Spracheingabe (Web Speech API) und den Live-Talk verfügbar.
 */
export const INTERVIEW_LANGUAGES: InterviewLanguage[] = [
  { code: 'de', label: 'Deutsch', englishName: 'German', shortLabel: 'DE', dir: 'ltr', bcp47: 'de-DE' },
  { code: 'en', label: 'English', englishName: 'English', shortLabel: 'EN', dir: 'ltr', bcp47: 'en-US' },
  { code: 'fr', label: 'Français', englishName: 'French', shortLabel: 'FR', dir: 'ltr', bcp47: 'fr-FR' },
  { code: 'es', label: 'Español', englishName: 'Spanish', shortLabel: 'ES', dir: 'ltr', bcp47: 'es-ES' },
  { code: 'it', label: 'Italiano', englishName: 'Italian', shortLabel: 'IT', dir: 'ltr', bcp47: 'it-IT' },
  { code: 'pt', label: 'Português', englishName: 'Portuguese', shortLabel: 'PT', dir: 'ltr', bcp47: 'pt-PT' },
  { code: 'nl', label: 'Nederlands', englishName: 'Dutch', shortLabel: 'NL', dir: 'ltr', bcp47: 'nl-NL' },
  { code: 'pl', label: 'Polski', englishName: 'Polish', shortLabel: 'PL', dir: 'ltr', bcp47: 'pl-PL' },
  { code: 'ru', label: 'Русский', englishName: 'Russian', shortLabel: 'RU', dir: 'ltr', bcp47: 'ru-RU' },
  { code: 'uk', label: 'Українська', englishName: 'Ukrainian', shortLabel: 'UK', dir: 'ltr', bcp47: 'uk-UA' },
  { code: 'tr', label: 'Türkçe', englishName: 'Turkish', shortLabel: 'TR', dir: 'ltr', bcp47: 'tr-TR' },
  { code: 'th', label: 'ไทย', englishName: 'Thai', shortLabel: 'TH', dir: 'ltr', bcp47: 'th-TH' },
  { code: 'zh', label: '中文', englishName: 'Chinese (Simplified)', shortLabel: 'ZH', dir: 'ltr', bcp47: 'zh-CN' },
  { code: 'ar', label: 'العربية', englishName: 'Arabic', shortLabel: 'AR', dir: 'rtl', bcp47: 'ar-SA' },
];

const LOCALE_SET = new Set<string>(INTERVIEW_LANGUAGES.map((l) => l.code));

export function normalizeLocaleCode(value: string | null | undefined): UiLocale | null {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return null;
  if (LOCALE_SET.has(trimmed)) return trimmed as UiLocale;

  const base = trimmed.split(/[-_]/)[0];
  if (LOCALE_SET.has(base)) return base as UiLocale;
  if (base === 'tha' || trimmed === 'ไทย' || trimmed === 'thai') return 'th';
  if (
    base === 'zho' ||
    base === 'chi' ||
    base === 'cn' ||
    trimmed === '中文' ||
    trimmed === '汉语' ||
    trimmed === 'chinese'
  ) {
    return 'zh';
  }
  return null;
}

export function isUiLocale(value: string | null | undefined): value is UiLocale {
  return Boolean(value && LOCALE_SET.has(value));
}

export function getInterviewLanguage(code: string | null | undefined): InterviewLanguage {
  const normalized = normalizeLocaleCode(code);
  return (
    INTERVIEW_LANGUAGES.find((item) => item.code === normalized) ??
    INTERVIEW_LANGUAGES.find((item) => item.code === 'en') ??
    INTERVIEW_LANGUAGES[0]
  );
}

export function resolveUiLocaleForInterview(code: string | null | undefined): UiLocale {
  return normalizeLocaleCode(code) ?? 'en';
}

