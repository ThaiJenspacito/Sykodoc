export type UiLocale = 'de' | 'en';

export interface InterviewLanguage {
  code: string;
  label: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
}

/**
 * Vollständige Sprachliste aus der Sykodoc-Beta (interview.sikodoc.de/languages).
 * Die Benutzeroberfläche läuft auf Deutsch (de) oder Englisch (en); bei jeder
 * anderen Gesprächssprache bleiben Bedienelemente englisch, während der
 * Gesprächsbereich die gewählte Sprache und Textrichtung (inkl. RTL für Arabisch) nutzt.
 */
export const INTERVIEW_LANGUAGES: InterviewLanguage[] = [
  { code: 'de', label: 'Deutsch', dir: 'ltr', bcp47: 'de-DE' },
  { code: 'en', label: 'English', dir: 'ltr', bcp47: 'en-US' },
  { code: 'fr', label: 'Français', dir: 'ltr', bcp47: 'fr-FR' },
  { code: 'es', label: 'Español', dir: 'ltr', bcp47: 'es-ES' },
  { code: 'it', label: 'Italiano', dir: 'ltr', bcp47: 'it-IT' },
  { code: 'pt', label: 'Português', dir: 'ltr', bcp47: 'pt-PT' },
  { code: 'nl', label: 'Nederlands', dir: 'ltr', bcp47: 'nl-NL' },
  { code: 'pl', label: 'Polski', dir: 'ltr', bcp47: 'pl-PL' },
  { code: 'ru', label: 'Русский', dir: 'ltr', bcp47: 'ru-RU' },
  { code: 'uk', label: 'Українська', dir: 'ltr', bcp47: 'uk-UA' },
  { code: 'tr', label: 'Türkçe', dir: 'ltr', bcp47: 'tr-TR' },
  { code: 'th', label: 'ไทย', dir: 'ltr', bcp47: 'th-TH' },
  { code: 'ar', label: 'العربية', dir: 'rtl', bcp47: 'ar-SA' },
];

export function getInterviewLanguage(code: string): InterviewLanguage {
  return (
    INTERVIEW_LANGUAGES.find((item) => item.code === code) ??
    INTERVIEW_LANGUAGES[0]
  );
}

export function resolveUiLocaleForInterview(code: string): UiLocale {
  return code === 'de' ? 'de' : 'en';
}
