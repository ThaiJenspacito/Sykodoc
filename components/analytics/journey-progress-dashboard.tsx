'use client';

import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  BarChart3,
  BookOpen,
  Compass,
  Layers,
  Mic,
  MessageSquare,
  AudioLines,
} from 'lucide-react';
import {
  computeJourneyMetrics,
  type SessionAnalyticsInput,
} from '@/lib/analytics/journey-metrics';
import type { TranslationKey } from '@/lib/i18n/dictionaries';
import type { LifeStageStatus } from '@/lib/server/store';
import { useLocale } from '@/components/providers/locale-provider';

export interface JourneySessionOption extends SessionAnalyticsInput {
  token: string;
  name: string;
  interviewLang: string;
  status: 'active' | 'paused' | 'completed';
}

interface JourneyProgressDashboardProps {
  sessions: JourneySessionOption[];
  selectedToken: string | null;
  onSelectToken?: (token: string) => void;
  variant?: 'workspace' | 'admin';
  onBackToInterview?: () => void;
}

function statusDisplay(status: LifeStageStatus): string {
  switch (status) {
    case 'abgedeckt':
      return 'Covered';
    case 'nicht_erhebbar':
      return 'Not recallable';
    case 'begonnen':
      return 'In progress';
    case 'offen':
    default:
      return 'Open';
  }
}

/**
 * Interactive Recharts analytical journey dashboard charting completion percentage,
 * biographical balance, and analytical depth across all 6 Sykodoc life stages.
 */
export function JourneyProgressDashboard({
  sessions,
  selectedToken,
  onSelectToken,
  variant = 'workspace',
  onBackToInterview,
}: JourneyProgressDashboardProps) {
  const { t } = useLocale();
  const isAdmin = variant === 'admin';

  const activeSession = useMemo(() => {
    if (sessions.length === 0) return null;
    if (selectedToken) {
      const found = sessions.find((s) => s.token === selectedToken);
      if (found) return found;
    }
    return sessions[0];
  }, [sessions, selectedToken]);

  const metrics = useMemo(() => {
    if (!activeSession) return null;
    return computeJourneyMetrics(activeSession);
  }, [activeSession]);

  const stageChartData = useMemo(() => {
    if (!metrics) return [];
    return metrics.stages.map((s) => ({
      ...s,
      label: t(`abschnitt.${s.key}` as TranslationKey),
    }));
  }, [metrics, t]);

  // Theme tokens cleanly separated for Workspace (Alabaster-Sage Glass) vs Admin (Warm Cream/Terracotta)
  const palette = isAdmin
    ? {
        completion: '#C76B5A',
        depth: '#4A4E69',
        exploratory: '#7FA188',
        areaFill: '#E8C577',
        grid: '#E4DACB',
        axis: '#6B635A',
        card: 'rounded-[14px] border border-[#E4DACB] bg-white p-5 shadow-[0_1px_2px_rgba(46,42,38,0.05),0_6px_20px_rgba(46,42,38,0.06)]',
        title: 'text-base font-semibold text-[#2E2A26]',
        muted: 'text-[#6B635A]',
        ink: 'text-[#2E2A26]',
        subtleBg: 'bg-[#FBF7F0] border-[#E4DACB]',
      }
    : {
        completion: '#2c4a43',
        depth: '#5a7f73',
        exploratory: '#a3b8ae',
        areaFill: '#2c4a43',
        grid: '#d7e0dc',
        axis: '#54625e',
        card: 'glass-panel rounded-3xl p-5 sm:p-7',
        title: 'font-display text-2xl sm:text-3xl font-medium text-[#1c2422]',
        muted: 'text-[#54625e]',
        ink: 'text-[#1c2422]',
        subtleBg: 'bg-white/65 border-[#1c2422]/10',
      };

  if (!activeSession || !metrics) {
    return (
      <section className={palette.card} aria-label="Analytical Journey Dashboard">
        <div className="flex items-center gap-2.5 mb-3">
          <BarChart3
            className="h-5 w-5 shrink-0"
            style={{ color: palette.completion }}
            aria-hidden="true"
          />
          <h2 className={palette.title}>Analytical Journey Dashboard</h2>
        </div>
        <div
          className={`rounded-2xl border border-dashed px-5 py-10 text-center space-y-3 ${palette.subtleBg}`}
        >
          <p className={`text-sm ${palette.muted}`}>
            No conversation sessions available yet. Start an interview to chart
            completion percentage and analytical depth across all 6 life stages.
          </p>
          {onBackToInterview && (
            <button
              type="button"
              onClick={onBackToInterview}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2c4a43] px-5 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer"
            >
              {t('workspace.tabInterview')}
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-5" aria-label="Analytical Journey Dashboard">
      {/* Header + Session Picker */}
      <section className={palette.card}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Compass
                className="h-5 w-5 shrink-0"
                style={{ color: palette.completion }}
                aria-hidden="true"
              />
              <h2 className={palette.title}>Analytical Journey · 6 Life Stages</h2>
            </div>
            <p className={`text-sm leading-relaxed ${palette.muted}`}>
              Live visualization of stage completion percentage and analytical
              depth for <strong className={palette.ink}>{activeSession.name}</strong>{' '}
              ({activeSession.interviewLang.toUpperCase()} · {activeSession.status}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {sessions.length > 1 && onSelectToken && (
              <select
                aria-label="Select session to chart"
                value={activeSession.token}
                onChange={(e) => onSelectToken(e.target.value)}
                className={`min-h-[42px] rounded-xl border px-3 text-sm font-medium ${
                  isAdmin
                    ? 'border-[#E4DACB] bg-[#FBF7F0] text-[#2E2A26]'
                    : 'border-[#1c2422]/15 bg-white/85 text-[#1c2422]'
                }`}
              >
                {sessions.map((s) => (
                  <option key={s.token} value={s.token}>
                    {s.name} ({s.interviewLang.toUpperCase()} · {s.status})
                  </option>
                ))}
              </select>
            )}

            {onBackToInterview && (
              <button
                type="button"
                onClick={onBackToInterview}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#1c2422]/15 bg-white/80 px-4 text-sm font-medium text-[#1c2422] hover:bg-white transition-colors cursor-pointer"
              >
                {t('workspace.tabInterview')}
              </button>
            )}
          </div>
        </div>

        {/* 4 Summary KPI Tiles */}
        <div className="mt-5 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <div
            className={`rounded-2xl border p-4 ${
              isAdmin
                ? 'border-[#E4DACB] border-t-[3px] border-t-[#C76B5A] bg-[#FBF7F0]/55'
                : 'border-[#1c2422]/10 bg-white/70'
            }`}
          >
            <div className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${palette.muted}`}>
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Completion</span>
            </div>
            <p className={`mt-2 text-2xl sm:text-3xl font-semibold tabular-nums ${palette.ink}`}>
              {metrics.overallCompletionPct}%
            </p>
            <p className={`mt-0.5 text-xs ${palette.muted}`}>
              Across {metrics.totalStagesCount} life stages
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              isAdmin
                ? 'border-[#E4DACB] border-t-[3px] border-t-[#4A4E69] bg-[#FBF7F0]/55'
                : 'border-[#1c2422]/10 bg-white/70'
            }`}
          >
            <div className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${palette.muted}`}>
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Analytical Depth</span>
            </div>
            <p className={`mt-2 text-2xl sm:text-3xl font-semibold tabular-nums ${palette.ink}`}>
              {metrics.overallDepthScore}
              <span className={`text-sm font-normal ${palette.muted}`}>/100</span>
            </p>
            <p className={`mt-0.5 text-xs ${palette.muted}`}>
              Coverage &amp; narrative richness
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              isAdmin
                ? 'border-[#E4DACB] border-t-[3px] border-t-[#7FA188] bg-[#FBF7F0]/55'
                : 'border-[#1c2422]/10 bg-white/70'
            }`}
          >
            <div className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${palette.muted}`}>
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stages Covered</span>
            </div>
            <p className={`mt-2 text-2xl sm:text-3xl font-semibold tabular-nums ${palette.ink}`}>
              {metrics.coveredStagesCount} / {metrics.totalStagesCount}
            </p>
            <p className={`mt-0.5 text-xs ${palette.muted}`}>
              Confirmed biographical epochs
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              isAdmin
                ? 'border-[#E4DACB] border-t-[3px] border-t-[#E8C577] bg-[#FBF7F0]/55'
                : 'border-[#1c2422]/10 bg-white/70'
            }`}
          >
            <div className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${palette.muted}`}>
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reflections</span>
            </div>
            <p className={`mt-2 text-2xl sm:text-3xl font-semibold tabular-nums ${palette.ink}`}>
              {metrics.userTurns}
            </p>
            <p className={`mt-0.5 text-xs tabular-nums ${palette.muted}`}>
              {metrics.avgWordsPerTurn} avg words · {metrics.totalWords} total
            </p>
          </div>
        </div>
      </section>

      {/* Primary Charts Grid: 6-Stage Grouped Bar Chart + Biographical Balance Radar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Chart 1: Completion % vs Analytical Depth BarChart */}
        <section className={`${palette.card} lg:col-span-7 space-y-3`}>
          <div>
            <h3 className={`text-sm sm:text-base font-semibold ${palette.ink}`}>
              Stage Completion vs. Analytical Depth
            </h3>
            <p className={`text-xs mt-0.5 ${palette.muted}`}>
              Compares confirmed stage completion (%) against composite analytical depth (0–100).
            </p>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stageChartData}
                margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
                barGap={6}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={palette.grid}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: palette.axis, fontSize: 12 }}
                  axisLine={{ stroke: palette.grid }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: palette.axis, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: `1px solid ${palette.grid}`,
                    backgroundColor: '#ffffff',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                <Bar
                  dataKey="completionPct"
                  name="Completion (%)"
                  fill={palette.completion}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="depthScore"
                  name="Analytical Depth"
                  fill={palette.depth}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 2: Biographical Balance RadarChart */}
        <section className={`${palette.card} lg:col-span-5 space-y-3`}>
          <div>
            <h3 className={`text-sm sm:text-base font-semibold ${palette.ink}`}>
              Biographical Balance Radar
            </h3>
            <p className={`text-xs mt-0.5 ${palette.muted}`}>
              Radial distribution of exploration across all 6 biographical epochs.
            </p>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="72%"
                data={stageChartData}
              >
                <PolarGrid stroke={palette.grid} />
                <PolarAngleAxis
                  dataKey="label"
                  tick={{ fill: palette.axis, fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: palette.axis, fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: `1px solid ${palette.grid}`,
                    backgroundColor: '#ffffff',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Radar
                  name="Completion (%)"
                  dataKey="completionPct"
                  stroke={palette.completion}
                  fill={palette.completion}
                  fillOpacity={0.28}
                />
                <Radar
                  name="Analytical Depth"
                  dataKey="depthScore"
                  stroke={palette.depth}
                  fill={palette.depth}
                  fillOpacity={0.2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Chart 3: Narrative Reflection Trajectory & Modality Mix */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className={`${palette.card} lg:col-span-7 space-y-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className={`text-sm sm:text-base font-semibold ${palette.ink}`}>
                Reflective Depth Trajectory
              </h3>
              <p className={`text-xs mt-0.5 ${palette.muted}`}>
                Cumulative analytical depth and word volume across conversation turns.
              </p>
            </div>
            <div className={`flex items-center gap-3 text-xs ${palette.muted}`}>
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                {metrics.textTurns}
              </span>
              <span className="inline-flex items-center gap-1">
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                {metrics.dictationTurns}
              </span>
              <span className="inline-flex items-center gap-1">
                <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />
                {metrics.voiceTurns}
              </span>
            </div>
          </div>

          {metrics.trajectory.length === 0 ? (
            <div
              className={`flex h-[220px] items-center justify-center rounded-2xl border border-dashed px-4 text-center text-xs ${palette.subtleBg} ${palette.muted}`}
            >
              Respond in the interview (text, dictation, or Live Talk) to chart
              your turn-by-turn reflective trajectory.
            </div>
          ) : (
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={metrics.trajectory}
                  margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={palette.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: palette.axis, fontSize: 11 }}
                    axisLine={{ stroke: palette.grid }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: palette.axis, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: `1px solid ${palette.grid}`,
                      backgroundColor: '#ffffff',
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="cumulativeDepth"
                    name="Cumulative Depth (0–100)"
                    stroke={palette.completion}
                    fill={palette.completion}
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="words"
                    name="Words / Turn"
                    stroke={palette.exploratory}
                    fill={palette.areaFill}
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Detailed 6-Stage Breakdown Table */}
        <section className={`${palette.card} lg:col-span-5 space-y-3`}>
          <div>
            <h3 className={`text-sm sm:text-base font-semibold ${palette.ink}`}>
              Life-Stage Depth Breakdown
            </h3>
            <p className={`text-xs mt-0.5 ${palette.muted}`}>
              Exact stage status, completion, and exploratory depth index.
            </p>
          </div>

          <div className="divide-y divide-[#1c2422]/8">
            {stageChartData.map((stage) => (
              <div
                key={stage.key}
                className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-sm"
              >
                <div className="min-w-0">
                  <p className={`font-medium truncate ${palette.ink}`}>
                    {stage.label}
                  </p>
                  <p className={`text-xs ${palette.muted}`}>
                    {statusDisplay(stage.status)} · Preliminary {stage.preliminaryPct}%
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-20 h-2 overflow-hidden rounded-full bg-[#1c2422]/[0.08]">
                    <span
                      style={{
                        width: `${stage.depthScore}%`,
                        backgroundColor: palette.completion,
                      }}
                      className="block h-full transition-[width] duration-300"
                    />
                  </div>
                  <span className={`w-10 text-right font-mono text-xs tabular-nums ${palette.ink}`}>
                    {stage.completionPct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
