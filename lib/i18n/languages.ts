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
  | 'ar';

export interface InterviewLanguage {
  code: UiLocale;
  label: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
}

/**
 * Alle 13 Sprachpakete aus der Sykodoc-Beta (interview.sikodoc.de/languages),
 * jetzt vollständig sowohl für die gesamte Benutzeroberfläche (UI) als auch
 * für das Gespräch, die Spracheingabe (Web Speech API) und den Live-Talk verfügbar.
 */
export const INTERVIEW_LANGUAGES: InterviewLanguage[] = [
  { code: 'de', label: 'Deutsch', shortLabel: 'DE', dir: 'ltr', bcp47: 'de-DE' },
  { code: 'en', label: 'English', shortLabel: 'EN', dir: 'ltr', bcp47: 'en-US' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', dir: 'ltr', bcp47: 'fr-FR' },
  { code: 'es', label: 'Español', shortLabel: 'ES', dir: 'ltr', bcp47: 'es-ES' },
  { code: 'it', label: 'Italiano', shortLabel: 'IT', dir: 'ltr', bcp47: 'it-IT' },
  { code: 'pt', label: 'Português', shortLabel: 'PT', dir: 'ltr', bcp47: 'pt-PT' },
  { code: 'nl', label: 'Nederlands', shortLabel: 'NL', dir: 'ltr', bcp47: 'nl-NL' },
  { code: 'pl', label: 'Polski', shortLabel: 'PL', dir: 'ltr', bcp47: 'pl-PL' },
  { code: 'ru', label: 'Русский', shortLabel: 'RU', dir: 'ltr', bcp47: 'ru-RU' },
  { code: 'uk', label: 'Українська', shortLabel: 'UK', dir: 'ltr', bcp47: 'uk-UA' },
  { code: 'tr', label: 'Türkçe', shortLabel: 'TR', dir: 'ltr', bcp47: 'tr-TR' },
  { code: 'th', label: 'ไทย', shortLabel: 'TH', dir: 'ltr', bcp47: 'th-TH' },
  { code: 'ar', label: 'العربية', shortLabel: 'AR', dir: 'rtl', bcp47: 'ar-SA' },
];

const LOCALE_SET = new Set<string>(INTERVIEW_LANGUAGES.map((l) => l.code));

export function isUiLocale(value: string | null | undefined): value is UiLocale {
  return Boolean(value && LOCALE_SET.has(value));
}

export function getInterviewLanguage(code: string): InterviewLanguage {
  return (
    INTERVIEW_LANGUAGES.find((item) => item.code === code) ??
    INTERVIEW_LANGUAGES[0]
  );
}

export function resolveUiLocaleForInterview(code: string): UiLocale {
  return isUiLocale(code) ? code : 'en';
}
