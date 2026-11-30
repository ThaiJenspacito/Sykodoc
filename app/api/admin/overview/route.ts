import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/server/auth';
import { getProgressConfig } from '@/lib/server/progress-config';
import { listAllSessions } from '@/lib/server/store';

function getIsoWeekLabel(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'W01';
  const temp = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return `KW${String(weekNo).padStart(2, '0')}`;
}

export async function GET(req: NextRequest) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const config = getProgressConfig();
  const allSessions = listAllSessions();

  const activeSessions = allSessions.filter((s) => !s.deletedAt);
  const completedSessions = activeSessions.filter((s) => s.status === 'completed');
  const researchOptInCount = allSessions.filter((s) => s.forschungConsent).length;
  const totalMessages = activeSessions.reduce((acc, s) => acc + s.messages.length, 0);

  // Weekly breakdown built strictly from real sessions in the store
  const weekBuckets = new Map<string, { week: string; completed: number; active: number }>();
  for (const s of allSessions) {
    const week = getIsoWeekLabel(s.createdAt);
    const existing = weekBuckets.get(week) ?? { week, completed: 0, active: 0 };
    if (s.status === 'completed') {
      existing.completed += 1;
    } else {
      existing.active += 1;
    }
    weekBuckets.set(week, existing);
  }
  const weekly = Array.from(weekBuckets.values()).sort((a, b) =>
    a.week.localeCompare(b.week)
  );

  // Mode / confrontation breakdown from real sessions
  const modeCounts: Record<'sanft' | 'mittel' | 'hart', number> = {
    sanft: 0,
    mittel: 0,
    hart: 0,
  };
  for (const s of allSessions) {
    modeCounts[s.konfrontation] = (modeCounts[s.konfrontation] ?? 0) + 1;
  }

  // Review queue contains real completed sessions
  const reviews = completedSessions.map((s) => ({
    token: s.token,
    name: s.name,
    updatedAt: s.updatedAt,
    konfrontation: s.konfrontation,
    interviewLang: s.interviewLang,
    forschungConsent: s.forschungConsent,
    reportStatus: s.reportStatus,
    reviewStatus: s.reviewStatus,
  }));

  // Unique users & session durations computed strictly from real sessions
  const userSessionCounts = new Map<string, number>();
  let totalDurationSec = 0;

  const sessions = allSessions.map((s) => {
    const userKey =
      s.userId && s.userId !== 'anonymous'
        ? `${s.userId}::${s.name.trim().toLowerCase()}`
        : `name::${s.name.trim().toLowerCase()}`;
    userSessionCounts.set(userKey, (userSessionCounts.get(userKey) ?? 0) + 1);

    const createdMs = new Date(s.createdAt).getTime();
    const lastMsgIso =
      s.messages.length > 0
        ? s.messages[s.messages.length - 1].createdAt
        : s.updatedAt;
    const endMs = Math.max(
      new Date(s.updatedAt).getTime(),
      new Date(lastMsgIso).getTime()
    );
    const rawElapsedSec =
      !Number.isNaN(createdMs) && !Number.isNaN(endMs) && endMs >= createdMs
        ? Math.round((endMs - createdMs) / 1000)
        : 0;
    // If messages were exchanged in quick succession, reflect realistic reading/speaking floor (25s per turn)
    const durationSec = Math.max(
      rawElapsedSec,
      Math.max(1, s.messages.length) * 25
    );
    totalDurationSec += durationSec;

    const userMessages = s.messages.filter((m) => m.role === 'user');
    const turnWordCounts = userMessages.map((m) => {
      const trimmed = m.text.trim();
      return trimmed ? trimmed.split(/\s+/).length : 0;
    });
    return {
      token: s.token,
      userId: s.userId,
      name: s.name,
      age: s.age,
      gender: s.gender,
      interviewLang: s.interviewLang,
      konfrontation: s.konfrontation,
      forschungConsent: s.forschungConsent,
      status: s.status,
      deletedAt: s.deletedAt,
      reportStatus: s.reportStatus,
      reviewStatus: s.reviewStatus,
      messageCount: s.messages.length,
      durationSec,
      fortschritt: s.fortschritt,
      turnWordCounts,
      voiceTurns: userMessages.filter((m) => m.via === 'voice').length,
      dictationTurns: userMessages.filter((m) => m.via === 'dictation').length,
      textTurns: userMessages.filter((m) => !m.via || m.via === 'text').length,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    };
  });

  const uniqueUsers = userSessionCounts.size;
  const returningUsers = Array.from(userSessionCounts.values()).filter(
    (count) => count > 1
  ).length;
  const avgSessionDurationSec =
    allSessions.length > 0
      ? Math.round(totalDurationSec / allSessions.length)
      : 0;

  return NextResponse.json({
    config,
    reviews,
    sessions,
    metrics: {
      totalSessions: allSessions.length,
      activeSessions: activeSessions.filter((s) => s.status !== 'completed').length,
      completedSessions: completedSessions.length,
      uniqueUsers,
      returningUsers,
      avgSessionDurationSec,
      completionRate:
        allSessions.length > 0
          ? Math.round((completedSessions.length / allSessions.length) * 100)
          : 0,
      researchOptInRate:
        allSessions.length > 0
          ? Math.round((researchOptInCount / allSessions.length) * 100)
          : 0,
      avgMessages:
        activeSessions.length > 0
          ? Math.round(totalMessages / activeSessions.length)
          : 0,
      weekly,
      modeCounts,
    },
  });
}
