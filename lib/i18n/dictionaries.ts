import type { UiLocale } from './languages';
import { WEST_EUROPE_DICTIONARIES } from './locales/west-europe';
import { EAST_AND_GLOBAL_DICTIONARIES } from './locales/east-and-global';

export type TranslationKey = keyof typeof deDictionary;

const deDictionary = {
  // Navigation & Global
  'brand.name': 'Sykodoc',
  'nav.how': 'So funktioniert es',
  'nav.machine': 'Maschine',
  'nav.know': 'Wichtig zu wissen',
  'nav.privacy': 'Datenschutz',
  'nav.login': 'Anmelden',
  'nav.workspace': 'Zum Bereich',
  'nav.logout': 'Abmelden',
  'nav.backHome': 'Zur Übersicht',
  'lang.switchAria': 'Sprache der Oberfläche wählen',
  'footer.note':
    'Sykodoc · Charakteranalyse-Interview · Kein medizinisches oder therapeutisches Angebot.',

  // Authentische Beta-Inhalte (interview.sikodoc.de)
  'intro.title': 'Teste die Charakteranalyse — kostenlos',
  'intro.meta': 'Sykodoc · Sykobot · 13 Sprachen · Text & Live-Talk',
  'intro.sub':
    'Ein Gespräch über deine Kindheit und Jugend, und am Ende ein Report, bei dem du dich fragst: woher kennt mich der Computer?',
  'intro.jump': 'Direkt zum Start',
  'intro.ctaPrimary': 'Interview im geschützten Bereich starten',
  'intro.ctaSecondary': 'So funktioniert es',

  'how.title': 'So funktioniert es',
  'how.1':
    'Du erzählst. Am besten so viel wie möglich von dem, was dich deiner Meinung nach ausmacht — Erlebnisse, Probleme, Eigenschaften. Je mehr du von dir aus einbringst, desto besser wird der Report.',
  'how.2':
    'Erzähl ehrlich und ungezwungen — es gibt kein Richtig oder Falsch.',
  'how.3':
    'Das Interview endet automatisch, wenn genug Material zusammengekommen ist.',
  'how.4':
    'Danach wird deine Auswertung vorbereitet (das dauert einige Minuten) — abrufbar über einen persönlichen Link, den du am Ende bekommst, optional auch per E-Mail-Benachrichtigung.',

  'machine.title': 'Du sprichst mit einer Maschine',
  'machine.1':
    'Das Interview wird ausschließlich von einer Maschine geführt. Die besten Ergebnisse bekommst du, wenn du sie nicht vermenschlichst — sie ist kein Gegenüber, das dich versteht, sondern ein Sammler.',
  'machine.2':
    'Der Interviewer hat keinen Zugang zum Auswertungsalgorithmus. Er weiß nicht, was aus deinen Antworten wird, und kann dir dazu auch nichts sagen.',
  'machine.3':
    'Warte deshalb nicht darauf, dass die richtige Frage kommt. Bring von dir aus ein, was du für wichtig hältst.',

  'daten.title': 'Was mit deinem Gespräch passiert',
  'daten.1':
    'Standard: Wir löschen das Gespräch, sobald dein fertiger Report bei dir ist. Solange das Interview läuft, bleibt alles liegen — du kannst jederzeit weitererzählen und an einem anderen Tag anknüpfen. Zurzeit sieht ein Mensch jeden Report vor dem Versand durch; der Verlauf bleibt deshalb bis dahin gespeichert und wird danach vollständig entfernt. Was bleibt, ist dein Report — er zitiert dich, das ist sein Sinn —, die Auswertung dahinter, und der Report bleibt über deinen Link weiterhin abrufbar.',
  'daten.consent':
    'Ich helfe mit: Ihr dürft mein Gespräch länger speichern. Ich stehe für Rückfragen zur Verfügung und melde mich, wenn in der Auswertung etwas nicht stimmt, damit ihr den Algorithmus verbessern könnt.',
  'daten.consentCaption': 'Optional (im geschützten Startformular wählbar)',

  'know.title': 'Wichtig zu wissen',
  'know.1':
    'Das ist nichts Medizinisches. Keine Therapie, keine Heilbehandlung, keine Psychoanalyse und keine Diagnose. Es ist für gesunde, neugierige Menschen gedacht, die etwas über sich erfahren wollen.',
  'know.2':
    'Wenn du persönliche Probleme hast, die sich auf deine Gesundheit oder dein Wohlbefinden auswirken, dann such dir bitte qualifizierte Hilfe. Dieses Werkzeug ist dafür nicht gemacht und kann das nicht leisten.',
  'know.3':
    'Es ist gut möglich, dass alles im Report falsch ist. Der Algorithmus ist pragmatisch und unwissenschaftlich — nach bestem Wissen und Gewissen gebaut, aber eben gebaut und nicht bewiesen.',
  'know.4':
    'Der Report ist absichtlich provokant und frech. Er dient der Unterhaltung. Und selbst wenn er komplett danebenliegt, erfährst du durch deinen eigenen Protest etwas über dich — die Stellen, bei denen du ärgerlich wirst, sind die interessanten.',
  'know.5':
    'Anonym: gespeichert wird ein Zugriffs-Token und der Name, den du unten angibst. Eine optionale E-Mail-Adresse wird ausschließlich zur einmaligen Benachrichtigung genutzt.',

  // Startformular ("Los geht's")
  'form.title': "Los geht's",
  'form.subtitle':
    'Richte dein vertrauliches Gespräch mit Sykobot ein — wahlweise schriftlich mit Spracheingabe oder im ruhigen Live-Talk.',
  'field.name': 'Wie darf ich dich nennen?',
  'name.placeholder': 'Vorname oder Spitzname',
  'name.hint':
    'Gib bei einem weiteren Termin genau denselben Namen an — dann wird das Gespräch dort fortgesetzt, wo es aufgehört hat.',
  'name.missing': 'Bitte gib einen Namen an.',
  'field.age': 'Alter ungefähr',
  'age.placeholder': 'z.B. 34',
  'age.missing': 'Bitte gib dein etwaiges Alter an (zwischen 10 und 120).',
  'field.gender': 'Geschlecht',
  'gender.placeholder': 'wie du es selbst sagst (optional)',
  'field.language': 'Sprache des Gesprächs',
  'field.konfrontation': 'Wie ehrlich darf die Auswertung sein?',
  'konf.sanft': 'Sanft',
  'konf.mittel': 'Mittel',
  'konf.hart': 'Schonungslos',
  'btn.start': 'Neues Interview starten',
  'btn.startVoice': 'Im Live-Talk starten',
  'btn.starting': 'Wird vorbereitet …',

  // Lebensabschnitte & Interview
  'interview.heading': 'SYKO Interview',
  'think.pause': 'Der Computer denkt über dich nach …',
  'fortschritt.aria': 'Erzählte Lebensabschnitte',
  'fortschritt.hint':
    'Worüber du schon erzählt hast. Keine Aufgabenliste — wenn dir zu einem Abschnitt nichts einfällt, sag das einfach, dann ist er erledigt.',
  'abschnitt.geburt': 'Geburt',
  'abschnitt.kleinkind': 'Kleinkind',
  'abschnitt.vorschule': 'Vorschule',
  'abschnitt.schule': 'Schule',
  'abschnitt.pubertaet': 'Pubertät',
  'abschnitt.eltern': 'Eltern',
  'btn.send': 'Senden',
  'btn.pause': 'Pause',
  'btn.resume': 'Fortsetzen',
  'btn.new': 'Neue Session',
  'btn.finishNow': 'Auswertung jetzt erstellen',
  'btn.copy': 'Kopieren',
  'btn.copied': 'Kopiert!',
  'btn.notify': 'Benachrichtigen',
  'btn.notified': 'Gespeichert',
  'input.placeholder': 'Deine Antwort...',
  'input.dictate':
    'Du musst nicht tippen: Nutze den Mikrofon-Button direkt am Eingabefeld oder das Mikrofon deiner Handytastatur (am Rechner: Win+H) — den Text kannst du vor dem Absenden noch korrigieren.',
  'email.placeholder': 'deine@email.de',
  'role.assistant': 'Sykobot',
  'role.user': 'Du',
  'msg.pending': 'Sykobot schreibt …',
  'msg.sendError': '[Fehler beim Senden — bitte erneut versuchen]',

  // Report-Karte & Report-Ansicht
  'report.title': 'Interview abgeschlossen',
  'report.intro':
    'Deine Auswertung wird vorbereitet. Speichere dir den folgenden Link — darüber ist der Report abrufbar, sobald er fertig ist:',
  'report.notify':
    'Optional: benachrichtige mich per E-Mail, sobald der Report fertig ist.',
  'report.openLink': 'Report öffnen',
  'rs.none': 'Wird gleich gestartet …',
  'rs.pending': 'Wird gerade erstellt — das dauert einige Minuten.',
  'rs.ready': 'Fertig! Öffne deinen Link, um die Auswertung zu lesen.',
  'rs.failed':
    'Bei der Erstellung ist etwas schiefgelaufen. Bitte melde dich bei uns.',
  'report.pageTitle': 'Deine Charakteranalyse',
  'report.notFound':
    'Dieser Report konnte nicht gefunden werden oder wurde bereits entfernt.',
  'report.toneLabel': 'Ehrlichkeit',
  'report.participantLabel': 'Gespräch mit',

  // Login & Geschützter Bereich
  'auth.title': 'Geschützter Bereich',
  'auth.subtitle':
    'Melde dich an oder lege ein privates Konto an, um dein Gespräch geschützt zu führen und später fortzusetzen.',
  'auth.tabLogin': 'Anmelden',
  'auth.tabRegister': 'Konto anlegen',
  'auth.displayName': 'Anzeigename',
  'auth.displayNamePlaceholder': 'z.B. Alex',
  'auth.email': 'E-Mail-Adresse',
  'auth.emailPlaceholder': 'name@beispiel.de',
  'auth.password': 'Passwort',
  'auth.passwordPlaceholder': 'Mindestens 8 Zeichen',
  'auth.submitLogin': 'Anmelden',
  'auth.submitRegister': 'Privates Konto erstellen',
  'auth.submitting': 'Prüfe Zugang …',
  'auth.privacyTitle': 'Vertraulichkeit & Sitzungsschutz',
  'auth.privacyBody':
    'Deine Sitzung wird serverseitig signiert und ausschließlich im Arbeitsspeicher gehalten. Mikrofon und Sprachaufnahmen starten niemals automatisch.',
  'auth.guardLoading': 'Zugang wird geprüft …',
  'auth.errorGeneric': 'Anmeldung fehlgeschlagen. Bitte prüfe deine Eingaben.',
  'auth.orContinueWith': 'oder direkt mit Konto anmelden',
  'auth.continueGoogle': 'Mit Google fortfahren',
  'auth.continueLine': 'Mit LINE fortfahren',
  'auth.oauthConnecting': 'Verbinde …',
  'auth.popupBlocked':
    'Das Anmeldefenster wurde vom Browser blockiert. Bitte Popups für diese Seite erlauben.',
  'auth.oauthNotConfigured':
    'Dieser Login-Anbieter ist noch nicht vollständig konfiguriert. Bitte prüfe die OAuth-Zugangsdaten in den Server-Einstellungen.',

  // Geschützte Navigation
  'workspace.tabInterview': 'Interview',
  'workspace.tabLiveTalk': 'Live-Talk',
  'workspace.tabPrivacy': 'Vertraulichkeit',
  'workspace.activeSessions': 'Deine Sitzungen',
  'workspace.noSessions': 'Noch keine Sitzung gestartet.',
  'workspace.continueSession': 'Fortsetzen',
  'workspace.statusActive': 'Läuft',
  'workspace.statusPaused': 'Pausiert',
  'workspace.statusCompleted': 'Abgeschlossen',

  // Feature 1: Spracheingabe (Dictation / Speech-to-Text)
  'dictation.start': 'Spracheingabe starten',
  'dictation.stop': 'Spracheingabe beenden',
  'dictation.idle': 'Spracheingabe bereit',
  'dictation.listening': 'Hört zu … sprich ruhig in dein Mikrofon',
  'dictation.error':
    'Mikrofon oder Spracherkennung nicht verfügbar — du kannst jederzeit normal tippen.',
  'dictation.denied':
    'Mikrofonzugriff wurde abgelehnt — bitte im Browser freigeben oder einfach tippen.',
  'dictation.unsupported':
    'Spracheingabe wird in diesem Browser nicht direkt unterstützt — normales Tippen bleibt uneingeschränkt möglich.',
  'dictation.interimLabel': 'Wird erkannt:',

  // Feature 2: Echtzeit-Live-Talk
  'live.title': 'Live-Talk mit Sykobot',
  'live.subtitle':
    'Ein ruhiges Sprachgespräch über deine Kindheit und Jugend — direkt verbunden mit deinen Lebensabschnitten.',
  'live.consentTitle': 'Mikrofon nur auf ausdrücklichen Klick',
  'live.consentBody':
    'Dein Mikrofon bleibt vollständig aus, bis du auf „Gespräch beginnen“ klickst. Du kannst jederzeit stummschalten, unterbrechen oder das Gespräch beenden.',
  'live.state.disconnected': 'Verbindung getrennt',
  'live.state.ready': 'Bereit',
  'live.state.listening': 'Hört zu…',
  'live.state.thinking': 'Denkt nach…',
  'live.state.speaking': 'Spricht…',
  'live.state.error': 'Verbindung unterbrochen',
  'live.btnStart': 'Gespräch beginnen',
  'live.btnStop': 'Gespräch beenden',
  'live.btnMute': 'Stummschalten',
  'live.btnUnmute': 'Mikrofon aktivieren',
  'live.btnInterrupt': 'Unterbrechen',
  'live.btnSendTurn': 'Antwort abschicken',
  'live.mutedNote': 'Mikrofon ist stummgeschaltet',
  'live.listeningHint':
    'Sprich in Ruhe. Klicke auf „Antwort abschicken“, sobald du deinen Gedanken beendet hast.',
  'live.showTranscript': 'Gesprächsverlauf anzeigen',
  'live.hideTranscript': 'Gesprächsverlauf ausblenden',
  'live.fallbackTitle': 'Oder still weiterschreiben',
  'live.needSessionTitle': 'Zuerst ein Gespräch einrichten',
  'live.needSessionBody':
    'Damit Sykobot dich richtig ansprechen und deine Lebensabschnitte zuordnen kann, richte zuerst kurz Name, Alter und Sprache ein.',
  'live.goToSetup': 'Gespräch einrichten',
  'live.switchToText': 'Zum Textinterview wechseln',
  'live.switchToVoice': 'In den Live-Talk wechseln',
};

const enDictionary: Record<TranslationKey, string> = {
  // Navigation & Global
  'brand.name': 'Sykodoc',
  'nav.how': 'How it works',
  'nav.machine': 'Machine',
  'nav.know': 'Before you start',
  'nav.privacy': 'Privacy',
  'nav.login': 'Sign in',
  'nav.workspace': 'Workspace',
  'nav.logout': 'Sign out',
  'nav.backHome': 'Overview',
  'lang.switchAria': 'Choose interface language',
  'footer.note':
    'Sykodoc · Character analysis interview · Not a medical or therapeutic service.',

  // Authentic Beta Content (interview.sikodoc.de)
  'intro.title': 'Try the character analysis — free',
  'intro.meta': 'Sykodoc · Sykobot · 13 Languages · Text & Live Talk',
  'intro.sub':
    'A conversation about your childhood and youth, and at the end a report that leaves you asking: how does the computer know me?',
  'intro.jump': 'Straight to the start',
  'intro.ctaPrimary': 'Start interview in protected space',
  'intro.ctaSecondary': 'How it works',

  'how.title': 'How it works',
  'how.1':
    'You tell your story — ideally as much as possible of what you feel defines you: experiences, problems, traits. The more you bring in yourself, the better the report.',
  'how.2': 'Speak honestly and freely — there is no right or wrong.',
  'how.3':
    'The interview ends by itself once enough material has come together.',
  'how.4':
    'Your evaluation is then prepared (this takes a few minutes) — available through a personal link you receive at the end, optionally with an email notification.',

  'machine.title': 'You are talking to a machine',
  'machine.1':
    'The interview is conducted entirely by a machine. You get the best results if you do not humanise it — it is not a counterpart that understands you, it is a collector.',
  'machine.2':
    'The interviewer has no access to the evaluation algorithm. It does not know what becomes of your answers and cannot tell you anything about it.',
  'machine.3':
    'So do not wait for the right question to come along. Bring up whatever you consider important yourself.',

  'daten.title': 'What happens to your conversation',
  'daten.1':
    'Default: we delete the conversation once your finished report has reached you. While the interview is running, everything stays — you can keep talking and pick up again on another day. At present a human reviews every report before it goes out; the transcript therefore stays stored until then and is removed completely afterwards. What remains is your report — it quotes you, that is its purpose —, the evaluation behind it, and the report stays available via your link.',
  'daten.consent':
    'I want to help: you may store my conversation for longer. I am available for follow-up questions and will get in touch if something in the evaluation is off, so you can improve the algorithm.',
  'daten.consentCaption': 'Optional (selectable in the protected start form)',

  'know.title': 'Before you start',
  'know.1':
    'This is not medical. No therapy, no treatment, no psychoanalysis and no diagnosis. It is meant for healthy, curious people who want to learn something about themselves.',
  'know.2':
    'If you have personal problems that affect your health or wellbeing, please seek qualified help. This tool is not built for that and cannot provide it.',
  'know.3':
    'It is entirely possible that everything in the report is wrong. The algorithm is pragmatic and unscientific — built to the best of our knowledge and conscience, but built, not proven.',
  'know.4':
    'The report is deliberately provocative and cheeky. It is meant to entertain. And even if it is completely off, your own protest tells you something about yourself — the passages that annoy you are the interesting ones.',
  'know.5':
    'Anonymous: an access token and the name you enter below are stored. An optional email address is used solely for a single notification.',

  // Start Form
  'form.title': "Let's begin",
  'form.subtitle':
    'Set up your private conversation with Sykobot — by writing with speech-to-text dictation or in a calm Live Talk session.',
  'field.name': 'What may I call you?',
  'name.placeholder': 'First name or nickname',
  'name.hint':
    'Next time, enter exactly the same name — the conversation will then continue where it left off.',
  'name.missing': 'Please enter a name.',
  'field.age': 'Approximate age',
  'age.placeholder': 'e.g. 34',
  'age.missing': 'Please enter your approximate age (between 10 and 120).',
  'field.gender': 'Gender',
  'gender.placeholder': 'however you describe it (optional)',
  'field.language': 'Interview language',
  'field.konfrontation': 'How honest may the evaluation be?',
  'konf.sanft': 'Gentle',
  'konf.mittel': 'Medium',
  'konf.hart': 'Unsparing',
  'btn.start': 'Start a new interview',
  'btn.startVoice': 'Start in Live Talk',
  'btn.starting': 'Preparing …',

  // Life stages & Interview
  'interview.heading': 'SYKO Interview',
  'think.pause': 'The computer is thinking about you …',
  'fortschritt.aria': 'Life stages covered',
  'fortschritt.hint':
    'What you have already talked about. Not a checklist — if nothing comes to mind for one of them, just say so and it is done.',
  'abschnitt.geburt': 'Birth',
  'abschnitt.kleinkind': 'Early childhood',
  'abschnitt.vorschule': 'Preschool',
  'abschnitt.schule': 'School',
  'abschnitt.pubertaet': 'Adolescence',
  'abschnitt.eltern': 'Parents',
  'btn.send': 'Send',
  'btn.pause': 'Pause',
  'btn.resume': 'Resume',
  'btn.new': 'New session',
  'btn.finishNow': 'Prepare evaluation now',
  'btn.copy': 'Copy',
  'btn.copied': 'Copied!',
  'btn.notify': 'Notify me',
  'btn.notified': 'Saved',
  'input.placeholder': 'Your answer...',
  'input.dictate':
    'You do not have to type: use the microphone button right on this box or on your phone keyboard (on desktop: Win+H) — you can correct the text before sending it.',
  'email.placeholder': 'you@example.com',
  'role.assistant': 'Sykobot',
  'role.user': 'You',
  'msg.pending': 'Sykobot is writing …',
  'msg.sendError': '[Could not send — please try again]',

  // Report Card & Report View
  'report.title': 'Interview complete',
  'report.intro':
    'Your evaluation is being prepared. Save the following link — the report will be available there once it is ready:',
  'report.notify':
    'Optional: notify me by email as soon as the report is ready.',
  'report.openLink': 'Open report',
  'rs.none': 'Starting shortly …',
  'rs.pending': 'Being written — this takes a few minutes.',
  'rs.ready': 'Done! Open your link to read the evaluation.',
  'rs.failed':
    'Something went wrong while creating it. Please get in touch with us.',
  'report.pageTitle': 'Your character analysis',
  'report.notFound':
    'This report could not be found or has already been removed.',
  'report.toneLabel': 'Honesty',
  'report.participantLabel': 'Conversation with',

  // Login & Protected Area
  'auth.title': 'Protected Space',
  'auth.subtitle':
    'Sign in or create a private account to hold your conversation confidentially and continue later.',
  'auth.tabLogin': 'Sign in',
  'auth.tabRegister': 'Create account',
  'auth.displayName': 'Display name',
  'auth.displayNamePlaceholder': 'e.g. Alex',
  'auth.email': 'Email address',
  'auth.emailPlaceholder': 'name@example.com',
  'auth.password': 'Password',
  'auth.passwordPlaceholder': 'At least 8 characters',
  'auth.submitLogin': 'Sign in',
  'auth.submitRegister': 'Create private account',
  'auth.submitting': 'Verifying access …',
  'auth.privacyTitle': 'Confidentiality & session protection',
  'auth.privacyBody':
    'Your session is signed on the server and kept strictly in memory. Microphone and audio never start automatically.',
  'auth.guardLoading': 'Checking session …',
  'auth.errorGeneric': 'Sign-in failed. Please check your details.',
  'auth.orContinueWith': 'or continue with an account',
  'auth.continueGoogle': 'Continue with Google',
  'auth.continueLine': 'Continue with LINE',
  'auth.oauthConnecting': 'Connecting …',
  'auth.popupBlocked':
    'The sign-in window was blocked by your browser. Please allow popups for this site.',
  'auth.oauthNotConfigured':
    'This sign-in provider is not configured on the server yet. Please check your OAuth credentials in Settings.',

  // Workspace Navigation
  'workspace.tabInterview': 'Interview',
  'workspace.tabLiveTalk': 'Live Talk',
  'workspace.tabPrivacy': 'Privacy',
  'workspace.activeSessions': 'Your sessions',
  'workspace.noSessions': 'No session started yet.',
  'workspace.continueSession': 'Continue',
  'workspace.statusActive': 'Active',
  'workspace.statusPaused': 'Paused',
  'workspace.statusCompleted': 'Completed',

  // Feature 1: Dictation
  'dictation.start': 'Start voice dictation',
  'dictation.stop': 'Stop voice dictation',
  'dictation.idle': 'Voice input ready',
  'dictation.listening': 'Listening … speak calmly into your microphone',
  'dictation.error':
    'Microphone or speech recognition unavailable — you can always type normally.',
  'dictation.denied':
    'Microphone permission was denied — allow access in your browser or continue typing.',
  'dictation.unsupported':
    'Direct browser dictation is not supported here — normal typing remains fully available.',
  'dictation.interimLabel': 'Recognizing:',

  // Feature 2: Live Talk
  'live.title': 'Live Talk with Sykobot',
  'live.subtitle':
    'A quiet voice conversation about your childhood and youth — synced directly with your life stages.',
  'live.consentTitle': 'Microphone only on explicit click',
  'live.consentBody':
    'Your microphone stays completely off until you click "Start conversation". You can mute, interrupt, or stop at any moment.',
  'live.state.disconnected': 'Disconnected',
  'live.state.ready': 'Ready',
  'live.state.listening': 'Listening…',
  'live.state.thinking': 'Thinking…',
  'live.state.speaking': 'Speaking…',
  'live.state.error': 'Connection interrupted',
  'live.btnStart': 'Start conversation',
  'live.btnStop': 'End conversation',
  'live.btnMute': 'Mute',
  'live.btnUnmute': 'Unmute',
  'live.btnInterrupt': 'Interrupt',
  'live.btnSendTurn': 'Send spoken response',
  'live.mutedNote': 'Microphone is muted',
  'live.listeningHint':
    'Speak at your own pace. Press "Send spoken response" whenever you finish a thought.',
  'live.showTranscript': 'Show conversation transcript',
  'live.hideTranscript': 'Hide conversation transcript',
  'live.fallbackTitle': 'Or continue silently by typing',
  'live.needSessionTitle': 'Set up a conversation first',
  'live.needSessionBody':
    'So Sykobot knows how to address you and track your life stages, briefly set your name, age, and language first.',
  'live.goToSetup': 'Set up conversation',
  'live.switchToText': 'Switch to text interview',
  'live.switchToVoice': 'Switch to Live Talk',
};

export const DICTIONARIES: Record<UiLocale, Record<TranslationKey, string>> = {
  de: deDictionary,
  en: enDictionary,
  ...WEST_EUROPE_DICTIONARIES,
  ...EAST_AND_GLOBAL_DICTIONARIES,
};
