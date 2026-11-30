import crypto from 'crypto';

export type KonfrontationLevel = 'sanft' | 'mittel' | 'hart';

export type LifeStageKey =
  | 'geburt'
  | 'kleinkind'
  | 'vorschule'
  | 'schule'
  | 'pubertaet'
  | 'eltern';

export type LifeStageStatus = 'offen' | 'begonnen' | 'abgedeckt' | 'nicht_erhebbar';

export interface LifeStageProgress {
  key: LifeStageKey;
  /** Sicher abgedeckter Anteil (0..1) */
  voll: number;
  /** Angeschnittener / vorläufiger Anteil (0..1) */
  blass: number;
  status: LifeStageStatus;
}

export interface InterviewMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  createdAt: string;
  via?: 'text' | 'dictation' | 'voice';
}

export type SessionStatus = 'active' | 'paused' | 'completed';
export type ReportStatus = 'none' | 'pending' | 'ready' | 'failed';
export type ReviewStatus = 'wait' | 'ready' | 'sent';

export interface InterviewSession {
  token: string;
  userId: string;
  name: string;
  age: number;
  gender: string;
  interviewLang: string;
  konfrontation: KonfrontationLevel;
  forschungConsent: boolean;
  status: SessionStatus;
  snapshotPending: boolean;
  messages: InterviewMessage[];
  fortschritt: LifeStageProgress[];
  reportStatus: ReportStatus;
  reportContent: string | null;
  reviewStatus: ReviewStatus;
  notifyEmail: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_LIFE_STAGES: LifeStageKey[] = [
  'geburt',
  'kleinkind',
  'vorschule',
  'schule',
  'pubertaet',
  'eltern',
];

export function createInitialFortschritt(): LifeStageProgress[] {
  return DEFAULT_LIFE_STAGES.map((key) => ({
    key,
    voll: 0,
    blass: 0,
    status: 'offen',
  }));
}

/**
 * Serverseitiger Sitzungsspeicher.
 *
 * TODO (Backend / Datenbank):
 * Für den produktiven Einsatz an dein Sykodoc-Backend (`process.env.SYKODOC_BACKEND_URL`)
 * oder eine persistente Datenbank (z. B. PostgreSQL / Supabase) anbinden und die
 * automatische Gesprächslöschung nach Report-Versand (gemäß `forschungConsent`) planen.
 */
const globalForStore = globalThis as unknown as {
  __sykodocSessions?: Map<string, InterviewSession>;
};

function getSessionMap(): Map<string, InterviewSession> {
  if (!globalForStore.__sykodocSessions) {
    globalForStore.__sykodocSessions = new Map<string, InterviewSession>();
  }
  return globalForStore.__sykodocSessions;
}

export function listAllSessions(): InterviewSession[] {
  return Array.from(getSessionMap().values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
}

export function listUserSessions(userId: string): InterviewSession[] {
  return Array.from(getSessionMap().values())
    .filter((s) => s.userId === userId && !s.deletedAt)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function findResumableSessionByName(
  userId: string,
  name: string,
  interviewLang?: string
): InterviewSession | null {
  const normalized = name.trim().toLowerCase();
  const candidates = listUserSessions(userId);
  return (
    candidates.find(
      (s) =>
        s.name.trim().toLowerCase() === normalized &&
        s.status !== 'completed' &&
        (!interviewLang || s.interviewLang === interviewLang)
    ) ?? null
  );
}

export function createInterviewSession(params: {
  userId: string;
  name: string;
  age: number;
  gender: string;
  interviewLang: string;
  konfrontation: KonfrontationLevel;
  forschungConsent: boolean;
  openingMessage: string;
}): InterviewSession {
  const now = new Date().toISOString();
  const token = crypto.randomBytes(18).toString('base64url');
  const session: InterviewSession = {
    token,
    userId: params.userId,
    name: params.name.trim(),
    age: params.age,
    gender: params.gender.trim(),
    interviewLang: params.interviewLang,
    konfrontation: params.konfrontation,
    forschungConsent: params.forschungConsent,
    status: 'active',
    snapshotPending: false,
    messages: [
      {
        id: `msg_${crypto.randomUUID()}`,
        role: 'assistant',
        text: params.openingMessage,
        createdAt: now,
        via: 'text',
      },
    ],
    fortschritt: createInitialFortschritt(),
    reportStatus: 'none',
    reportContent: null,
    reviewStatus: 'wait',
    notifyEmail: null,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  getSessionMap().set(token, session);
  return session;
}

export function getSessionByToken(token: string): InterviewSession | null {
  return getSessionMap().get(token) ?? null;
}

export function getOwnedSession(
  token: string,
  userId: string
): InterviewSession | null {
  const session = getSessionMap().get(token);
  if (!session || session.userId !== userId || session.deletedAt) return null;
  return session;
}

export function saveSession(session: InterviewSession): InterviewSession {
  session.updatedAt = new Date().toISOString();
  getSessionMap().set(session.token, session);
  return session;
}

export function softDeleteSession(token: string): InterviewSession | null {
  const session = getSessionMap().get(token);
  if (!session) return null;
  session.deletedAt = new Date().toISOString();
  session.messages = [];
  session.updatedAt = session.deletedAt;
  getSessionMap().set(token, session);
  return session;
}
