import {
  DEFAULT_LIFE_STAGES,
  type InterviewMessage,
  type LifeStageKey,
  type LifeStageProgress,
  type LifeStageStatus,
} from '@/lib/server/store';

export interface StageJourneyPoint {
  key: LifeStageKey;
  completionPct: number;
  preliminaryPct: number;
  depthScore: number;
  status: LifeStageStatus;
}

export interface TurnTrajectoryPoint {
  turn: number;
  label: string;
  words: number;
  cumulativeDepth: number;
}

export interface SessionAnalyticsInput {
  fortschritt: LifeStageProgress[];
  messages?: InterviewMessage[];
  /** Pre-computed numeric stats (used in backend admin overview without exposing raw prose) */
  turnWordCounts?: number[];
  voiceTurns?: number;
  dictationTurns?: number;
  textTurns?: number;
}

export interface JourneyMetricsSummary {
  stages: StageJourneyPoint[];
  trajectory: TurnTrajectoryPoint[];
  overallCompletionPct: number;
  overallDepthScore: number;
  coveredStagesCount: number;
  totalStagesCount: number;
  userTurns: number;
  totalWords: number;
  avgWordsPerTurn: number;
  voiceTurns: number;
  dictationTurns: number;
  textTurns: number;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const hasThai = /[\u0E00-\u0E7F]/.test(trimmed);
      const hasCjk = /[\u4E00-\u9FFF]/.test(trimmed);
      if (hasThai || hasCjk) {
        const segLocale = hasThai ? 'th' : 'zh';
        const segmenter = new Intl.Segmenter(segLocale, {
          granularity: 'word',
        });
        let count = 0;
        for (const part of segmenter.segment(trimmed)) {
          if (part.isWordLike) count += 1;
        }
        if (count > 0) return count;
      }
    } catch {
      // Fall through to heuristic below
    }
  }

  // Fallback for scripts without spaces (Thai ~4 chars/word, Chinese ~1.6 chars/word)
  const cjkChars = (trimmed.match(/[\u4E00-\u9FFF]/g) ?? []).length;
  const thaiChars = (trimmed.match(/[\u0E00-\u0E7F]/g) ?? []).length;
  if (cjkChars > 0 || thaiChars > 0) {
    const remaining = trimmed
      .replace(/[\u4E00-\u9FFF\u0E00-\u0E7F]+/g, ' ')
      .trim();
    const spaceWords = remaining ? remaining.split(/\s+/).length : 0;
    return (
      spaceWords +
      Math.ceil(cjkChars / 1.6) +
      Math.ceil(thaiChars / 4)
    );
  }

  return trimmed.split(/\s+/).length;
}

/**
 * Computes deterministic completion percentage and analytical depth metrics
 * across all 6 Sykodoc life stages from real session progress and turn richness.
 */
export function computeJourneyMetrics(
  input: SessionAnalyticsInput
): JourneyMetricsSummary {
  let turnWordCounts: number[] = [];
  let voiceTurns = input.voiceTurns ?? 0;
  let dictationTurns = input.dictationTurns ?? 0;
  let textTurns = input.textTurns ?? 0;

  if (Array.isArray(input.messages)) {
    const userMessages = input.messages.filter((m) => m.role === 'user');
    turnWordCounts = userMessages.map((m) => countWords(m.text));
    voiceTurns = userMessages.filter((m) => m.via === 'voice').length;
    dictationTurns = userMessages.filter((m) => m.via === 'dictation').length;
    textTurns = userMessages.filter((m) => !m.via || m.via === 'text').length;
  } else if (Array.isArray(input.turnWordCounts)) {
    turnWordCounts = input.turnWordCounts;
  }

  const userTurns = turnWordCounts.length;
  const totalWords = turnWordCounts.reduce((acc, w) => acc + w, 0);
  const avgWordsPerTurn = userTurns > 0 ? Math.round(totalWords / userTurns) : 0;

  // Richness bonus (0..15) scales smoothly up to ~75 words average per reflection
  const reflectionRichnessBonus =
    userTurns > 0 ? Math.min(15, (avgWordsPerTurn / 75) * 15) : 0;

  const stageMap = new Map(input.fortschritt.map((s) => [s.key, s]));

  const stages: StageJourneyPoint[] = DEFAULT_LIFE_STAGES.map((key) => {
    const raw = stageMap.get(key) ?? {
      key,
      voll: 0,
      blass: 0,
      status: 'offen' as LifeStageStatus,
    };

    const isDone =
      raw.status === 'abgedeckt' || raw.status === 'nicht_erhebbar';
    const clampedVoll = isDone ? 1 : Math.max(0, Math.min(1, raw.voll || 0));
    const clampedBlass = isDone
      ? 1
      : Math.max(clampedVoll, Math.min(1, raw.blass || 0));

    const completionPct = Math.round(clampedVoll * 100);
    const preliminaryPct = Math.round(clampedBlass * 100);

    let depthScore = 0;
    if (raw.status === 'nicht_erhebbar') {
      // Explicitly confirmed unremembered: complete coverage, calibrated neutral depth
      depthScore = 55;
    } else if (clampedVoll > 0 || clampedBlass > 0 || raw.status !== 'offen') {
      const baseDepth = clampedVoll * 65 + clampedBlass * 20;
      const weightedRichness =
        reflectionRichnessBonus * Math.max(0.35, clampedBlass);
      depthScore = Math.min(100, Math.round(baseDepth + weightedRichness));
    }

    return {
      key,
      completionPct,
      preliminaryPct,
      depthScore,
      status: raw.status,
    };
  });

  const coveredStagesCount = stages.filter(
    (s) => s.status === 'abgedeckt' || s.status === 'nicht_erhebbar'
  ).length;
  const totalStagesCount = stages.length;

  const overallCompletionPct = Math.round(
    stages.reduce((sum, s) => sum + s.completionPct, 0) / totalStagesCount
  );
  const overallDepthScore = Math.round(
    stages.reduce((sum, s) => sum + s.depthScore, 0) / totalStagesCount
  );

  // Build cumulative analytical reflection trajectory across user turns
  let runningWords = 0;
  const trajectory: TurnTrajectoryPoint[] = turnWordCounts.map((words, idx) => {
    runningWords += words;
    const progressShare = (idx + 1) / Math.max(1, turnWordCounts.length);
    const wordFactor = Math.min(1, runningWords / 320);
    const cumulativeDepth = Math.min(
      100,
      Math.round(
        overallDepthScore * progressShare * 0.7 + wordFactor * 30
      )
    );
    return {
      turn: idx + 1,
      label: `#${idx + 1}`,
      words,
      cumulativeDepth,
    };
  });

  return {
    stages,
    trajectory,
    overallCompletionPct,
    overallDepthScore,
    coveredStagesCount,
    totalStagesCount,
    userTurns,
    totalWords,
    avgWordsPerTurn,
    voiceTurns,
    dictationTurns,
    textTurns,
  };
}
