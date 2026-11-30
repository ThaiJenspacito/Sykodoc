'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Cog,
  Coins,
  Crown,
  Download,
  ExternalLink,
  Eye,
  Flame,
  Landmark,
  Palette,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Shuffle,
  Swords,
  Telescope,
  Timer,
  Trash2,
  Users,
  Wheat,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { getInterviewLanguage } from '@/lib/i18n/languages';
import type {
  KonfrontationLevel,
  LifeStageKey,
  LifeStageProgress,
  ReportStatus,
  ReviewStatus,
  SessionStatus,
} from '@/lib/server/store';
import {
  ADMIN_PALETTE,
  mapSessionToProgressCategories,
  type ProgressCategoryConfig,
} from '@/lib/server/progress-config';
import { GoogleDriveBackupPanel } from '@/components/drive/google-drive-backup-panel';
import {
  JourneyProgressDashboard,
  type JourneySessionOption,
} from '@/components/analytics/journey-progress-dashboard';
import {
  EPOCH_DIMENSIONS,
  TOTAL_EPOCH_CHECKPOINTS,
  type EpochDimension,
  type EpochIconKey,
} from '@/components/admin/epochen-data';
import {
  LedFrostedBar,
  type FrostedGlassLevel,
} from '@/components/admin/led-frosted-bar';

type AdminTab =
  | 'epochen'
  | 'steuerung'
  | 'journey'
  | 'review'
  | 'statistik'
  | 'nutzer'
  | 'backup';

type SessionFilter = 'all' | 'active' | 'deleted';

interface AdminReviewRow {
  token: string;
  name: string;
  updatedAt: string;
  konfrontation: KonfrontationLevel;
  interviewLang: string;
  forschungConsent: boolean;
  reportStatus: ReportStatus;
  reviewStatus: ReviewStatus;
}

interface AdminSessionRow {
  token: string;
  userId?: string;
  name: string;
  age: number;
  gender: string;
  interviewLang: string;
  konfrontation: KonfrontationLevel;
  forschungConsent: boolean;
  status: SessionStatus;
  deletedAt: string | null;
  reportStatus: ReportStatus;
  reviewStatus: ReviewStatus;
  messageCount: number;
  durationSec?: number;
  fortschritt: LifeStageProgress[];
  turnWordCounts?: number[];
  voiceTurns?: number;
  dictationTurns?: number;
  textTurns?: number;
  createdAt: string;
  updatedAt: string;
}

interface AdminMetrics {
  totalSessions: number;
  activeSessions: number;
  completedSessions: number;
  uniqueUsers?: number;
  returningUsers?: number;
  avgSessionDurationSec?: number;
  completionRate: number;
  researchOptInRate: number;
  avgMessages: number;
  weekly: Array<{ week: string; completed: number; active: number }>;
  modeCounts: Record<KonfrontationLevel, number>;
}

interface AdminOverviewResponse {
  config: {
    categories: ProgressCategoryConfig[];
    updatedAt: string;
  };
  reviews: AdminReviewRow[];
  sessions: AdminSessionRow[];
  metrics: AdminMetrics;
}

interface CheckpointNote {
  id: string;
  categoryName: string;
  epochName: string;
  delta: string;
}

const STAGE_OPTIONS: Array<{ value: '' | LifeStageKey; label: string }> = [
  { value: '', label: 'Custom / Unmapped' },
  { value: 'geburt', label: 'Stage: geburt' },
  { value: 'kleinkind', label: 'Stage: kleinkind' },
  { value: 'vorschule', label: 'Stage: vorschule' },
  { value: 'schule', label: 'Stage: schule' },
  { value: 'pubertaet', label: 'Stage: pubertaet' },
  { value: 'eltern', label: 'Stage: eltern' },
];

function renderEpochIcon(key: EpochIconKey, className = 'h-4 w-4') {
  switch (key) {
    case 'landmark':
      return <Landmark className={className} aria-hidden="true" />;
    case 'cog':
      return <Cog className={className} aria-hidden="true" />;
    case 'palette':
      return <Palette className={className} aria-hidden="true" />;
    case 'coins':
      return <Coins className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'crown':
      return <Crown className={className} aria-hidden="true" />;
    case 'telescope':
      return <Telescope className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'swords':
      return <Swords className={className} aria-hidden="true" />;
    case 'wheat':
      return <Wheat className={className} aria-hidden="true" />;
  }
}

function shortLabel(name: string): string {
  return name.replace(/\s*\(.*?\)/, '').trim();
}

function formatTokenPreview(token: string): string {
  if (token.length <= 12) return token;
  return `${token.slice(0, 6)}…${token.slice(-4)}`;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return 'now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.floor(hrs / 24);
  return `${days} d ago`;
}

function formatSessionDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  if (safe === 0) return '0m 00s';
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function avatarColorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return ADMIN_PALETTE[Math.abs(hash) % ADMIN_PALETTE.length];
}

function buildInitialCheckedMap(): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  EPOCH_DIMENSIONS.forEach((dim, cIdx) => {
    dim.epochs.forEach((_, eIdx) => {
      map[`${cIdx}-${eIdx}`] = false;
    });
  });
  return map;
}

export function AdminBoard() {
  const { authFetch } = useAuth();

  // Navigation & Epochen-Analyse interactive state
  const [activeTab, setActiveTab] = useState<AdminTab>('epochen');
  const [checkedState, setCheckedState] = useState<Record<string, boolean>>(
    buildInitialCheckedMap
  );
  const [expandedDims, setExpandedDims] = useState<Record<number, boolean>>({
    0: true,
  });
  const [focusedDimIndex, setFocusedDimIndex] = useState<number>(0);
  const [searchFilter, setSearchFilter] = useState('');
  const [notes, setNotes] = useState<CheckpointNote[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [frostedLevel, setFrostedLevel] = useState<FrostedGlassLevel>(2);
  const [burstSignal, setBurstSignal] = useState<{ seq: number; count: number }>({
    seq: 0,
    count: 0,
  });
  const [resetSeq, setResetSeq] = useState(0);

  // Live backend admin state
  const [categories, setCategories] = useState<ProgressCategoryConfig[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [sessions, setSessions] = useState<AdminSessionRow[]>([]);
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [selectedSessionToken, setSelectedSessionToken] =
    useState<string>('simulation');
  const [journeySessionToken, setJourneySessionToken] = useState<string | null>(
    null
  );
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('all');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const checkedRef = useRef(checkedState);
  useEffect(() => {
    checkedRef.current = checkedState;
  }, [checkedState]);

  const triggerCrumbBurst = useCallback((count: number) => {
    setBurstSignal((prev) => ({ seq: prev.seq + 1, count }));
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K focuses sidebar filter
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadOverview = useCallback(async () => {
    setError(null);
    try {
      const res = await authFetch('/api/admin/overview');
      if (!res.ok) {
        setError('Backend-Status konnte nicht geladen werden.');
        return;
      }
      const data = (await res.json()) as AdminOverviewResponse;
      setCategories(data.config.categories);
      setReviews(data.reviews);
      setSessions(data.sessions);
      setMetrics(data.metrics);
    } catch {
      setError('Verbindung zum Backend fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    let cancelled = false;
    authFetch('/api/admin/overview')
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setError('Backend-Status konnte nicht geladen werden.');
          return;
        }
        const data = (await res.json()) as AdminOverviewResponse;
        if (!cancelled) {
          setCategories(data.config.categories);
          setReviews(data.reviews);
          setSessions(data.sessions);
          setMetrics(data.metrics);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Verbindung zum Backend fehlgeschlagen.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authFetch]);

  const toggleEpochItem = useCallback(
    (cIdx: number, eIdx: number) => {
      const key = `${cIdx}-${eIdx}`;
      const willBeChecked = !checkedRef.current[key];

      setCheckedState((prev) => ({ ...prev, [key]: willBeChecked }));
      setFocusedDimIndex(cIdx);
      setExpandedDims((prev) => ({ ...prev, [cIdx]: true }));

      if (willBeChecked) {
        const dim = EPOCH_DIMENSIONS[cIdx];
        const epochName = dim.epochs[eIdx];
        setNotes((prev) => [
          {
            id: `${Date.now()}-${cIdx}-${eIdx}`,
            categoryName: dim.name,
            epochName,
            delta: '+2.0%',
          },
          ...prev.slice(0, 5),
        ]);
        triggerCrumbBurst(5);
      }
    },
    [triggerCrumbBurst]
  );

  // Auto-simulation timer
  useEffect(() => {
    if (!isSimulating) return;
    const timer = window.setInterval(() => {
      const current = checkedRef.current;
      let next: { c: number; e: number } | null = null;
      for (let c = 0; c < EPOCH_DIMENSIONS.length; c++) {
        for (let e = 0; e < EPOCH_DIMENSIONS[c].epochs.length; e++) {
          if (!current[`${c}-${e}`]) {
            next = { c, e };
            break;
          }
        }
        if (next) break;
      }

      if (next) {
        toggleEpochItem(next.c, next.e);
      } else {
        setIsSimulating(false);
      }
    }, 850);

    return () => window.clearInterval(timer);
  }, [isSimulating, toggleEpochItem]);

  const handleJumpReady = () => {
    setIsSimulating(false);
    const allTrue: Record<string, boolean> = {};
    EPOCH_DIMENSIONS.forEach((dim, cIdx) => {
      dim.epochs.forEach((_, eIdx) => {
        allTrue[`${cIdx}-${eIdx}`] = true;
      });
    });
    setCheckedState(allTrue);
    triggerCrumbBurst(25);
  };

  const handleResetEpochen = () => {
    setIsSimulating(false);
    setCheckedState(buildInitialCheckedMap());
    setNotes([]);
    setResetSeq((prev) => prev + 1);
  };

  const handleCycleGlass = () => {
    setFrostedLevel((prev) => ((prev + 1) % 3) as FrostedGlassLevel);
  };

  const epochCompletedCount = useMemo(
    () => Object.values(checkedState).filter(Boolean).length,
    [checkedState]
  );
  const epochRatio = epochCompletedCount / TOTAL_EPOCH_CHECKPOINTS;
  const openDistancePct = (100 - epochRatio * 100).toFixed(1);

  const focusedDimension: EpochDimension =
    EPOCH_DIMENSIONS[focusedDimIndex] ?? EPOCH_DIMENSIONS[0];

  // Live backend progress-bar projection
  const inspectedSession = useMemo(
    () =>
      selectedSessionToken === 'simulation'
        ? null
        : sessions.find((s) => s.token === selectedSessionToken) ?? null,
    [selectedSessionToken, sessions]
  );

  const previewCategories = useMemo(() => {
    if (!inspectedSession) return categories;
    return mapSessionToProgressCategories(inspectedSession.fortschritt, categories);
  }, [categories, inspectedSession]);

  const visiblePreview = useMemo(
    () => previewCategories.filter((c) => c.visible),
    [previewCategories]
  );

  const totalWeight = useMemo(
    () => visiblePreview.reduce((sum, c) => sum + c.weight, 0) || 1,
    [visiblePreview]
  );

  const { totalPct, allMet, openCount } = useMemo(() => {
    if (visiblePreview.length === 0) {
      return { totalPct: 0, allMet: false, openCount: 0 };
    }
    let weighted = 0;
    let met = true;
    let open = 0;
    for (const c of visiblePreview) {
      const fill = Math.min(c.material / c.threshold, 1);
      if (fill < 1) {
        met = false;
        open += 1;
      }
      weighted += (c.weight / totalWeight) * fill;
    }
    return {
      totalPct: Math.round(weighted * 100),
      allMet: met,
      openCount: open,
    };
  }, [visiblePreview, totalWeight]);

  // LED Bar reflects either the 50-checkpoint Epochen Matrix or the active Progress Config tab
  const ledTargetRatio =
    activeTab === 'steuerung' ? totalPct / 100 : epochRatio;
  const ledCompletedCount =
    activeTab === 'steuerung'
      ? visiblePreview.length - openCount
      : epochCompletedCount;
  const ledTotalCount =
    activeTab === 'steuerung'
      ? Math.max(1, visiblePreview.length)
      : TOTAL_EPOCH_CHECKPOINTS;
  const ledContextLabel =
    activeTab === 'steuerung'
      ? inspectedSession
        ? `Session: ${inspectedSession.name}`
        : 'Ladebalken-Konfiguration'
      : `${focusedDimension.id}. ${focusedDimension.name}`;

  const waitingReviewCount = useMemo(
    () => reviews.filter((r) => r.reviewStatus === 'wait').length,
    [reviews]
  );

  const filteredSessions = useMemo(() => {
    if (sessionFilter === 'active') return sessions.filter((s) => !s.deletedAt);
    if (sessionFilter === 'deleted')
      return sessions.filter((s) => Boolean(s.deletedAt));
    return sessions;
  }, [sessions, sessionFilter]);

  const updateCategory = <K extends keyof ProgressCategoryConfig>(
    index: number,
    key: K,
    value: ProgressCategoryConfig[K]
  ) => {
    setCategories((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item))
    );
  };

  const cycleCategoryColor = (index: number) => {
    setCategories((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const currentPos = ADMIN_PALETTE.indexOf(
          item.color as (typeof ADMIN_PALETTE)[number]
        );
        const nextColor =
          ADMIN_PALETTE[(currentPos + 1) % ADMIN_PALETTE.length];
        return { ...item, color: nextColor };
      })
    );
  };

  const addCategory = () => {
    setCategories((prev) => {
      if (prev.length >= 16) return prev;
      const nextIdx = prev.length;
      return [
        ...prev,
        {
          id: `cat_custom_${Date.now()}`,
          stageKey: null,
          name: `Category ${nextIdx + 1}`,
          color: ADMIN_PALETTE[nextIdx % ADMIN_PALETTE.length],
          visible: true,
          weight: 3,
          threshold: 6,
          material: 0,
        },
      ];
    });
  };

  const removeCategory = (index: number) => {
    setCategories((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/progress-config', {
        method: 'PUT',
        body: JSON.stringify({ categories }),
      });
      if (!res.ok) {
        setError('Konfiguration konnte nicht gespeichert werden.');
        return;
      }
      const saved = (await res.json()) as { categories: ProgressCategoryConfig[] };
      setCategories(saved.categories);
      setSavedToast(true);
      triggerCrumbBurst(8);
      window.setTimeout(() => setSavedToast(false), 1800);
    } catch {
      setError('Konfiguration konnte nicht gespeichert werden.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetConfig = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/progress-config', {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          categories: ProgressCategoryConfig[];
        };
        setCategories(data.categories);
        setSelectedSessionToken('simulation');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSimulateMaterial = () => {
    setSelectedSessionToken('simulation');
    setCategories((prev) =>
      prev.map((c) =>
        c.visible
          ? { ...c, material: Math.floor(Math.random() * (c.threshold + 2)) }
          : c
      )
    );
    triggerCrumbBurst(8);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        categories: categories.map(
          ({ id, stageKey, name, color, visible, weight, threshold }) => ({
            id,
            stageKey: stageKey ?? null,
            name,
            color,
            visible,
            weight,
            threshold,
          })
        ),
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'syko-progress-config.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleReviewTransition = async (
    token: string,
    nextStatus: ReviewStatus
  ) => {
    const res = await authFetch(`/api/admin/reviews/${token}`, {
      method: 'POST',
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((row) =>
          row.token === token ? { ...row, reviewStatus: nextStatus } : row
        )
      );
      setSessions((prev) =>
        prev.map((row) =>
          row.token === token ? { ...row, reviewStatus: nextStatus } : row
        )
      );
    }
  };

  const handleSoftDeleteSession = async (token: string) => {
    const res = await authFetch(`/api/admin/sessions/${token}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await loadOverview();
    }
  };

  const maxWeeklyTotal = useMemo(() => {
    if (!metrics || metrics.weekly.length === 0) return 1;
    return Math.max(1, ...metrics.weekly.map((w) => w.completed + w.active));
  }, [metrics]);

  // Derived summary statistics for Total Sessions, Unique Users, and Average Session Duration
  const summaryStats = useMemo(() => {
    const totalSessions = metrics?.totalSessions ?? sessions.length;
    const completedSessions =
      metrics?.completedSessions ??
      sessions.filter((s) => !s.deletedAt && s.status === 'completed').length;
    const activeSessions =
      metrics?.activeSessions ??
      sessions.filter((s) => !s.deletedAt && s.status !== 'completed').length;
    const completionRate =
      metrics?.completionRate ??
      (totalSessions > 0
        ? Math.round((completedSessions / totalSessions) * 100)
        : 0);

    // Unique users fallback calculation if needed
    const fallbackUserCounts = new Map<string, number>();
    const sessionDurations: number[] = [];
    for (const s of sessions) {
      const key = s.userId
        ? `${s.userId}::${s.name.trim().toLowerCase()}`
        : `name::${s.name.trim().toLowerCase()}`;
      fallbackUserCounts.set(key, (fallbackUserCounts.get(key) ?? 0) + 1);

      const dur =
        typeof s.durationSec === 'number'
          ? s.durationSec
          : Math.max(
              0,
              Math.round(
                (new Date(s.updatedAt).getTime() -
                  new Date(s.createdAt).getTime()) /
                  1000
              ),
              Math.max(1, s.messageCount) * 25
            );
      sessionDurations.push(dur);
    }

    const uniqueUsers = metrics?.uniqueUsers ?? fallbackUserCounts.size;
    const returningUsers =
      metrics?.returningUsers ??
      Array.from(fallbackUserCounts.values()).filter((c) => c > 1).length;
    const sessionsPerUser =
      uniqueUsers > 0 ? (totalSessions / uniqueUsers).toFixed(1) : '0.0';

    const avgSessionDurationSec =
      metrics?.avgSessionDurationSec ??
      (sessionDurations.length > 0
        ? Math.round(
            sessionDurations.reduce((a, b) => a + b, 0) / sessionDurations.length
          )
        : 0);
    const maxDurationSec =
      sessionDurations.length > 0 ? Math.max(...sessionDurations) : 0;

    // Last 8 session durations for sparkline visualization
    const sparklineDurations = sessionDurations.slice(0, 8).reverse();
    const sparklineMax = Math.max(60, ...sparklineDurations);

    return {
      totalSessions,
      completedSessions,
      activeSessions,
      completionRate,
      uniqueUsers,
      returningUsers,
      sessionsPerUser,
      researchOptInRate: metrics?.researchOptInRate ?? 0,
      avgSessionDurationSec,
      maxDurationSec,
      avgMessages: metrics?.avgMessages ?? 0,
      sparklineDurations,
      sparklineMax,
    };
  }, [metrics, sessions]);

  const lowerFilter = searchFilter.toLowerCase().trim();
  const glassLabel =
    frostedLevel === 0 ? 'Klar' : frostedLevel === 1 ? 'Dezent' : 'Stark';

  const navTabs: Array<{ id: AdminTab; label: string; count?: number }> = [
    { id: 'epochen', label: 'Epochen-Dossier' },
    { id: 'steuerung', label: 'Ladebalken' },
    { id: 'journey', label: 'Analyse-Journey' },
    { id: 'review', label: 'Report-Review', count: waitingReviewCount },
    { id: 'statistik', label: 'Statistik' },
    { id: 'nutzer', label: 'Sitzungen' },
    { id: 'backup', label: 'Drive Backup' },
  ];

  return (
    <div className="min-h-dvh lg:h-dvh w-full bg-slate-950 text-slate-200 flex flex-col lg:overflow-hidden">
      {/* Top Header Bar */}
      <header className="min-h-14 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md px-4 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-3 z-30 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/session"
            aria-label="Zurück zum Workspace"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:border-amber-500/40 hover:text-amber-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold tracking-wide text-slate-100 truncate">
              Epochen-Tiefenanalyse · Sykodoc Admin
            </h1>
            <p className="font-mono text-[11px] text-slate-400 truncate">
              10 thematische Dimensionen · 50 historische Prüfpunkte
            </p>
          </div>
        </div>

        {/* Simulation & Milchglas Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSimulating((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSimulating
                ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                : 'border-slate-700 bg-slate-800/90 text-slate-200 hover:border-amber-500/50 hover:bg-slate-800'
            }`}
          >
            {isSimulating ? (
              <Pause className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            )}
            <span>
              {isSimulating ? 'Simuliert (Pause)' : 'Gesprächssimulation'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleJumpReady}
            className="inline-flex min-h-[38px] items-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sofort „Ready.“ (100%)
          </button>

          <button
            type="button"
            onClick={handleResetEpochen}
            className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Zurücksetzen
          </button>

          <span
            aria-hidden="true"
            className="hidden sm:inline-block h-4 w-px bg-slate-800 mx-0.5"
          />

          <button
            type="button"
            onClick={handleCycleGlass}
            title="Milchglas-Effekt umschalten"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-300 hover:border-slate-700 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Milchglas:</span>
            <span
              className={`font-semibold ${
                frostedLevel === 0 ? 'text-slate-400' : 'text-amber-400'
              }`}
            >
              {glassLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={loadOverview}
            aria-label="Backend-Daten aktualisieren"
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:border-amber-500/40 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <LanguageSwitcher />
        </div>
      </header>

      {/* Main Split Body */}
      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden relative">
        {/* LEFT SIDEBAR: Inhaltsverzeichnis (10 Kategorien x 5 Epochen) */}
        <aside className="w-full lg:w-80 xl:w-96 bg-slate-900/90 border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col shrink-0 z-20 backdrop-blur-sm max-h-[42dvh] lg:max-h-none">
          <div className="px-3.5 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
            <span className="text-xs font-semibold tracking-wide text-slate-200">
              Inhaltsverzeichnis
            </span>
            <span className="font-mono text-xs tabular-nums text-amber-400">
              {epochCompletedCount} / {TOTAL_EPOCH_CHECKPOINTS}
            </span>
          </div>

          {/* Search Filter */}
          <div className="p-2.5 border-b border-slate-800/60 bg-slate-900/40">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Epoche oder Dimension filtern..."
                aria-label="Epoche oder Dimension filtern"
                className="w-full min-h-[38px] rounded-md border border-slate-800 bg-slate-950/70 pl-8 pr-10 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
              />
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                ⌘K
              </span>
            </div>
          </div>

          {/* Scrollable 10 Dimensions Accordion */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
            {EPOCH_DIMENSIONS.map((dim, cIdx) => {
              const catChecked = dim.epochs.filter(
                (_, eIdx) => checkedState[`${cIdx}-${eIdx}`]
              ).length;

              const matchesCat = dim.name.toLowerCase().includes(lowerFilter);
              const matchesAnyEpoch = dim.epochs.some((ep) =>
                ep.toLowerCase().includes(lowerFilter)
              );
              if (lowerFilter && !matchesCat && !matchesAnyEpoch) {
                return null;
              }

              const isExpanded = Boolean(
                lowerFilter || expandedDims[cIdx]
              );

              return (
                <div
                  key={dim.id}
                  className="rounded-lg border border-slate-800/80 bg-slate-950/60 overflow-hidden transition-colors hover:border-slate-700"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => {
                      setExpandedDims((prev) => ({
                        ...prev,
                        [cIdx]: !isExpanded,
                      }));
                      setFocusedDimIndex(cIdx);
                    }}
                    className="w-full min-h-[44px] p-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-800/35 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-amber-400/85 shrink-0">
                        {renderEpochIcon(dim.iconKey, 'h-4 w-4')}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-100 truncate">
                          {dim.id}. {dim.name}
                        </div>
                        <div className="font-mono text-[11px] tabular-nums text-slate-400">
                          {catChecked} von 5 verifiziert
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-8 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-amber-500 transition-[width] duration-300"
                          style={{ width: `${(catChecked / 5) * 100}%` }}
                        />
                      </div>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-slate-800/60 bg-slate-900/45 divide-y divide-slate-800/40">
                      {dim.epochs.map((epoch, eIdx) => {
                        const isChecked = Boolean(checkedState[`${cIdx}-${eIdx}`]);
                        return (
                          <button
                            key={epoch}
                            type="button"
                            onClick={() => toggleEpochItem(cIdx, eIdx)}
                            className={`w-full min-h-[38px] px-3 py-2 flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                              isChecked
                                ? 'bg-amber-500/12 text-amber-200'
                                : 'text-slate-300 hover:bg-slate-800/40 hover:text-slate-100'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                  isChecked
                                    ? 'border-amber-400 bg-amber-500 text-slate-950'
                                    : 'border-slate-600 bg-slate-900'
                                }`}
                              >
                                {isChecked && (
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                )}
                              </span>
                              <span className="truncate text-[11px] font-medium">
                                {epoch}
                              </span>
                            </span>
                            <span className="font-mono text-[10px] text-slate-500 shrink-0">
                              E{eIdx + 1}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sidebar Footer */}
          <div className="px-3.5 py-2.5 border-t border-slate-800/80 bg-slate-950/70 flex items-center justify-between text-xs text-slate-400">
            <span>Distanz zur Vollanalyse:</span>
            <span className="font-mono tabular-nums font-semibold text-amber-400">
              {openDistancePct}% offen
            </span>
          </div>
        </aside>

        {/* MAIN AREA: Tabs, Epochen-Dossier & Live Backend Modules + Floating LED Milchglas Bar */}
        <main className="flex-1 flex flex-col lg:overflow-hidden relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950">
          {/* Segmented Module Bar */}
          <div className="border-b border-slate-800/70 bg-slate-950/50 px-4 sm:px-6 py-2.5 flex items-center gap-1.5 overflow-x-auto shrink-0">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                      : 'text-slate-400 border border-transparent hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-amber-400">
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Scrollable Content Region */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-5 pb-12 space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                {error}
              </div>
            )}

            {/* SUMMARY CARDS SECTION: Total Sessions, Unique Users, Average Session Duration */}
            <section
              aria-label="Kennzahlen-Übersicht"
              className="grid grid-cols-1 gap-3.5 md:grid-cols-3"
            >
              {/* Card 1: Total Sessions */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-slate-400">
                      Gespräche gesamt · Total Sessions
                    </div>
                    <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-slate-100">
                      {summaryStats.totalSessions}
                    </div>
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
                    <Activity className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                {/* Segmented visual progress bar: Completed vs Active */}
                <div className="space-y-1.5">
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    {summaryStats.totalSessions > 0 && (
                      <>
                        <span
                          style={{
                            width: `${
                              (summaryStats.completedSessions /
                                summaryStats.totalSessions) *
                              100
                            }%`,
                          }}
                          className="block h-full bg-amber-500 transition-[width] duration-300"
                        />
                        <span
                          style={{
                            width: `${
                              (summaryStats.activeSessions /
                                summaryStats.totalSessions) *
                              100
                            }%`,
                          }}
                          className="block h-full bg-emerald-500/75 transition-[width] duration-300"
                        />
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-400">
                    <span>
                      <strong className="text-amber-400">
                        {summaryStats.completedSessions}
                      </strong>{' '}
                      abgeschlossen ·{' '}
                      <strong className="text-emerald-400">
                        {summaryStats.activeSessions}
                      </strong>{' '}
                      aktiv
                    </span>
                    <span>{summaryStats.completionRate}% Quote</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Unique Users */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-slate-400">
                      Eindeutige Nutzer · Unique Users
                    </div>
                    <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-slate-100">
                      {summaryStats.uniqueUsers}
                    </div>
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
                    <Users className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                {/* Key-value highlights & returning user ratio bar */}
                <div className="space-y-1.5">
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    {summaryStats.uniqueUsers > 0 && (
                      <span
                        style={{
                          width: `${Math.max(
                            14,
                            Math.round(
                              (summaryStats.returningUsers /
                                summaryStats.uniqueUsers) *
                                100
                            )
                          )}%`,
                        }}
                        className="block h-full bg-amber-400 transition-[width] duration-300"
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-400">
                    <span>
                      Ø{' '}
                      <strong className="text-slate-200">
                        {summaryStats.sessionsPerUser}
                      </strong>{' '}
                      Sessions/Nutzer
                    </span>
                    <span>
                      Opt-in:{' '}
                      <strong className="text-amber-300">
                        {summaryStats.researchOptInRate}%
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 3: Average Session Duration */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-slate-400">
                      Ø Sitzungsdauer · Avg. Duration
                    </div>
                    <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-amber-400">
                      {formatSessionDuration(
                        summaryStats.avgSessionDurationSec
                      )}
                    </div>
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
                    <Timer className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                {/* Mini bar sparkline of recent session durations + key-value highlights */}
                <div className="space-y-1.5">
                  <div
                    aria-hidden="true"
                    className="flex h-5 items-end gap-1 pt-0.5"
                  >
                    {(summaryStats.sparklineDurations.length > 0
                      ? summaryStats.sparklineDurations
                      : [0, 0, 0, 0]
                    ).map((dur, idx) => {
                      const heightPct =
                        dur > 0
                          ? Math.max(
                              22,
                              Math.round(
                                (dur / summaryStats.sparklineMax) * 100
                              )
                            )
                          : 18;
                      return (
                        <span
                          key={idx}
                          style={{ height: `${heightPct}%` }}
                          className={`flex-1 rounded-xs transition-all ${
                            dur > 0 ? 'bg-amber-500/75' : 'bg-slate-800'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-400">
                    <span>
                      Ø{' '}
                      <strong className="text-slate-200">
                        {summaryStats.avgMessages}
                      </strong>{' '}
                      Nachrichten
                    </span>
                    <span>
                      Max:{' '}
                      <strong className="text-slate-200">
                        {formatSessionDuration(summaryStats.maxDurationSec)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* ================= TAB 1: EPOCHEN-DOSSIER (USER REFERENCE DESIGN) ================= */}
            {activeTab === 'epochen' && (
              <section className="space-y-4">
                {/* Active Scope Focus Card */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg shadow-black/30">
                  <div className="space-y-1 min-w-0">
                    <span className="font-mono text-[11px] tracking-wider text-amber-400/90">
                      Aktiver Gesprächsfokus
                    </span>
                    <h2 className="text-lg font-semibold text-slate-100">
                      {focusedDimension.id}. {focusedDimension.name}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-400 max-w-2xl">
                      {focusedDimension.desc}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-start md:self-auto shrink-0 rounded-lg border border-slate-800 bg-slate-950/80 px-3.5 py-2.5">
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400">
                        Tiefenabdeckung
                      </div>
                      <div className="font-mono text-base font-bold tabular-nums text-amber-400">
                        {Math.round(epochRatio * 100)}%
                      </div>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400">
                      {renderEpochIcon(focusedDimension.iconKey, 'h-4 w-4')}
                    </div>
                  </div>
                </div>

                {/* Analysis Module Stream */}
                <div className="space-y-3">
                  <div className="flex gap-3 items-start rounded-xl border border-slate-800/70 bg-slate-900/40 p-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/10 font-mono text-xs font-bold text-amber-300">
                      KI
                    </div>
                    <div className="space-y-1.5 text-sm">
                      <div className="font-medium text-slate-100">
                        Analyse-Modul initialisiert
                      </div>
                      <p className="text-xs leading-relaxed text-slate-300">
                        Um eine historisch und biografisch valide Gesamtbewertung zu
                        erzeugen, werden alle 10 thematischen Dimensionen über 5
                        Zeiträume hinweg validiert. Wähle links einzelne Prüfpunkte
                        oder starte die Gesprächssimulation, um den LED-Milchglas-Indikator
                        live zu beobachten.
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        Live-Backend: {sessions.length} Sitzungen ·{' '}
                        {reviews.length} Reports in Queue · {epochCompletedCount} /{' '}
                        {TOTAL_EPOCH_CHECKPOINTS} Prüfpunkte markiert
                      </p>
                    </div>
                  </div>

                  {notes.length > 0 && (
                    <div className="space-y-2">
                      {notes.map((note) => (
                        <div
                          key={note.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-slate-900/80 px-3.5 py-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <Check
                              className="h-3.5 w-3.5 text-amber-400 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="font-medium text-slate-200">
                              {note.categoryName}:
                            </span>
                            <span className="font-mono text-amber-300">
                              {note.epochName}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] tabular-nums text-slate-400">
                            {note.delta}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ================= TAB 2: LADEBALKEN-STEUERUNG ================= */}
            {activeTab === 'steuerung' && (
              <section className="space-y-4">
                {loading ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
                    Lade Backend-Konfiguration…
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-sm font-semibold text-slate-100">
                            Live-Vorschau · Gesprächsfortschritt
                          </span>
                          <select
                            aria-label="Sitzung für Vorschau auswählen"
                            value={selectedSessionToken}
                            onChange={(e) =>
                              setSelectedSessionToken(e.target.value)
                            }
                            className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs font-medium text-slate-200"
                          >
                            <option value="simulation">
                              Freie Simulation (Regler unten)
                            </option>
                            {sessions
                              .filter((s) => !s.deletedAt)
                              .map((s) => (
                                <option key={s.token} value={s.token}>
                                  Session: {s.name} ({formatTokenPreview(s.token)})
                                </option>
                              ))}
                          </select>
                        </div>
                        <div className="font-mono text-base font-bold tabular-nums text-amber-400">
                          {totalPct} %
                        </div>
                      </div>

                      {/* Segmented Weighted Bar */}
                      <div className="flex h-8 w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                        {visiblePreview.map((cat) => {
                          const fillPct =
                            Math.min(cat.material / cat.threshold, 1) * 100;
                          const basisPct = (cat.weight / totalWeight) * 100;
                          return (
                            <div
                              key={cat.id}
                              style={{ flexBasis: `${basisPct}%` }}
                              className="relative flex h-full items-center justify-center border-r border-slate-950 last:border-r-0 transition-[flex-basis] duration-300"
                            >
                              <span
                                style={{
                                  width: `${fillPct}%`,
                                  backgroundColor: cat.color,
                                }}
                                className="absolute inset-y-0 left-0 opacity-85 transition-[width] duration-500"
                              />
                              <span className="relative z-10 truncate px-1.5 text-[11px] font-semibold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                                {shortLabel(cat.name)}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                        <span>
                          {visiblePreview.length === 0
                            ? 'Keine Kategorie aktiv · Mindestens eine Kategorie sichtbar schalten.'
                            : allMet
                            ? 'Interview endet automatisch · Alle Schwellen erreicht.'
                            : `Interview läuft · ${openCount} von ${visiblePreview.length} Kategorien brauchen noch Material.`}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          Segmentbreite = Gewichtung
                        </span>
                      </div>
                    </div>

                    {/* Categories Editor */}
                    <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="text-base font-semibold text-slate-100">
                            Individuelle Fortschritts-Segmente
                          </h2>
                          <p className="mt-1 text-xs text-slate-400 max-w-2xl">
                            Änderungen synchronisieren direkt mit dem Ladebalken im
                            geschützten Interview-Workspace.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={addCategory}
                          disabled={categories.length >= 16}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-medium text-slate-100 hover:border-amber-500/40 transition-colors cursor-pointer disabled:opacity-45"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Kategorie hinzufügen</span>
                        </button>
                      </div>

                      <div className="divide-y divide-slate-800/80">
                        {categories.map((cat, idx) => {
                          const shownMaterial = inspectedSession
                            ? previewCategories[idx]?.material ?? 0
                            : cat.material;
                          const fillRatio = Math.min(
                            shownMaterial / cat.threshold,
                            1
                          );

                          return (
                            <div
                              key={cat.id}
                              className={`grid grid-cols-[24px_1fr] gap-3.5 py-4 transition-opacity ${
                                cat.visible ? 'opacity-100' : 'opacity-50'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => cycleCategoryColor(idx)}
                                title="Segmentfarbe wechseln"
                                aria-label={`Farbe ändern für ${cat.name}`}
                                style={{ backgroundColor: cat.color }}
                                className="mt-1 h-5 w-5 rounded border border-white/20 cursor-pointer shrink-0"
                              />

                              <div className="space-y-3">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <input
                                    type="text"
                                    value={cat.name}
                                    maxLength={64}
                                    onChange={(e) =>
                                      updateCategory(idx, 'name', e.target.value)
                                    }
                                    aria-label="Kategoriename"
                                    className="min-h-[38px] flex-1 min-w-[180px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-sm font-medium text-slate-100 focus:border-amber-500/60 focus:outline-none"
                                  />

                                  <select
                                    aria-label={`Phasen-Zuordnung für ${cat.name}`}
                                    value={cat.stageKey ?? ''}
                                    onChange={(e) =>
                                      updateCategory(
                                        idx,
                                        'stageKey',
                                        (e.target.value ||
                                          null) as LifeStageKey | null
                                      )
                                    }
                                    className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs text-slate-300"
                                  >
                                    {STAGE_OPTIONS.map((opt) => (
                                      <option
                                        key={opt.value || 'none'}
                                        value={opt.value}
                                      >
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>

                                  <label className="ms-auto inline-flex min-h-[38px] items-center gap-2 text-xs font-medium text-slate-200 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={cat.visible}
                                      onChange={(e) =>
                                        updateCategory(
                                          idx,
                                          'visible',
                                          e.target.checked
                                        )
                                      }
                                      className="h-4 w-4 accent-amber-500 cursor-pointer"
                                    />
                                    <span className="w-[62px]">
                                      {cat.visible ? 'sichtbar' : 'versteckt'}
                                    </span>
                                  </label>

                                  {categories.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => removeCategory(idx)}
                                      aria-label={`${cat.name} entfernen`}
                                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-950 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 transition-colors cursor-pointer"
                                    >
                                      <Trash2
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    </button>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                  <div>
                                    <div className="mb-1 flex justify-between text-xs text-slate-400">
                                      <span>Gewichtung (Segmentbreite)</span>
                                      <strong className="font-mono tabular-nums text-slate-100">
                                        {cat.weight}
                                      </strong>
                                    </div>
                                    <input
                                      type="range"
                                      min={1}
                                      max={8}
                                      step={1}
                                      value={cat.weight}
                                      onChange={(e) =>
                                        updateCategory(
                                          idx,
                                          'weight',
                                          Number(e.target.value)
                                        )
                                      }
                                      className="w-full accent-amber-500 cursor-pointer"
                                    />
                                  </div>

                                  <div>
                                    <div className="mb-1 flex justify-between text-xs text-slate-400">
                                      <span>Abbruch-Schwelle (Material)</span>
                                      <strong className="font-mono tabular-nums text-slate-100">
                                        {cat.threshold}
                                      </strong>
                                    </div>
                                    <input
                                      type="range"
                                      min={1}
                                      max={12}
                                      step={1}
                                      value={cat.threshold}
                                      onChange={(e) =>
                                        updateCategory(
                                          idx,
                                          'threshold',
                                          Number(e.target.value)
                                        )
                                      }
                                      className="w-full accent-amber-500 cursor-pointer"
                                    />
                                  </div>

                                  <div className="sm:col-span-2">
                                    <div className="mb-1 flex justify-between text-xs text-slate-400">
                                      <span>
                                        {inspectedSession
                                          ? `Live-Material (${inspectedSession.name})`
                                          : 'Simulations-Material'}
                                      </span>
                                      <strong className="font-mono tabular-nums text-slate-100">
                                        {shownMaterial} / {cat.threshold}
                                      </strong>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <input
                                        type="number"
                                        min={0}
                                        max={20}
                                        disabled={Boolean(inspectedSession)}
                                        value={shownMaterial}
                                        onChange={(e) =>
                                          updateCategory(
                                            idx,
                                            'material',
                                            Math.max(
                                              0,
                                              Math.min(
                                                20,
                                                Number(e.target.value) || 0
                                              )
                                            )
                                          )
                                        }
                                        className="w-[72px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-sm tabular-nums text-slate-100 disabled:opacity-50"
                                      />
                                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                                        <span
                                          style={{
                                            width: `${fillRatio * 100}%`,
                                            backgroundColor: cat.color,
                                          }}
                                          className="block h-full transition-[width] duration-300"
                                        />
                                      </div>
                                      <span className="w-[62px] text-right font-mono text-xs tabular-nums text-slate-400">
                                        {Math.round(fillRatio * 100)}% voll
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleSaveConfig}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer disabled:opacity-55"
                        >
                          <Save className="h-4 w-4" aria-hidden="true" />
                          <span>Konfiguration speichern</span>
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleResetConfig}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Zurücksetzen</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSimulateMaterial}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Zufalls-Material</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleExportJson}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>config.json</span>
                        </button>

                        {savedToast && (
                          <span
                            role="status"
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400"
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>Gespeichert &amp; live aktiv</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </section>
            )}

            {/* ================= TAB 3: ANALYSE-JOURNEY (RECHARTS) ================= */}
            {activeTab === 'journey' && (
              <div className="rounded-2xl bg-[#FBF7F0] p-4 sm:p-5 text-[#2E2A26]">
                <JourneyProgressDashboard
                  variant="admin"
                  sessions={sessions
                    .filter((s) => !s.deletedAt)
                    .map(
                      (s): JourneySessionOption => ({
                        token: s.token,
                        name: s.name,
                        interviewLang: s.interviewLang,
                        status: s.status,
                        fortschritt: s.fortschritt,
                        turnWordCounts: s.turnWordCounts,
                        voiceTurns: s.voiceTurns,
                        dictationTurns: s.dictationTurns,
                        textTurns: s.textTurns,
                      })
                    )}
                  selectedToken={journeySessionToken}
                  onSelectToken={(tok) => setJourneySessionToken(tok)}
                />
              </div>
            )}

            {/* ================= TAB 4: REPORT-REVIEW ================= */}
            {activeTab === 'review' && (
              <section className="rounded-xl border border-slate-800 bg-slate-900/65 p-5 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-100">
                    Report-Review-Queue
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Abgeschlossene Sitzungen aus dem Live-Backend vor Freigabe und
                    Versand prüfen.
                  </p>
                </div>

                {reviews.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-700 bg-slate-950/60 px-5 py-8 text-center text-sm text-slate-400">
                    Noch keine abgeschlossenen Auswertungen vorhanden.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-800 text-left text-xs font-medium text-slate-400">
                          <th className="px-3 py-2.5">Teilnehmer</th>
                          <th className="px-3 py-2.5">Eingegangen</th>
                          <th className="px-3 py-2.5">Modus</th>
                          <th className="px-3 py-2.5">Sprache</th>
                          <th className="px-3 py-2.5">Status</th>
                          <th className="px-3 py-2.5">Aktion</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {reviews.map((r) => {
                          const langLabel = getInterviewLanguage(
                            r.interviewLang
                          ).label;
                          return (
                            <tr
                              key={r.token}
                              className="hover:bg-slate-800/40 transition-colors"
                            >
                              <td className="px-3 py-3 whitespace-nowrap">
                                <span
                                  style={{
                                    backgroundColor: avatarColorFor(r.token),
                                  }}
                                  className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white align-middle"
                                >
                                  {r.name.slice(0, 1).toUpperCase()}
                                </span>
                                <span className="font-medium text-slate-100">
                                  {r.name}
                                </span>
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap font-mono text-xs text-slate-400">
                                {formatRelativeTime(r.updatedAt)}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap capitalize text-slate-300">
                                {r.konfrontation}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap text-slate-300">
                                {langLabel}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap text-xs font-medium">
                                {r.reviewStatus === 'wait' ? (
                                  <span className="text-amber-400">
                                    wartet auf Prüfung
                                  </span>
                                ) : r.reviewStatus === 'ready' ? (
                                  <span className="text-emerald-400">
                                    freigegeben
                                  </span>
                                ) : (
                                  <span className="text-slate-400">
                                    versendet
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <Link
                                    href={`/report/${r.token}`}
                                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs font-medium text-slate-200 hover:border-amber-500/40"
                                  >
                                    <ExternalLink
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>Report</span>
                                  </Link>
                                  {r.reviewStatus === 'wait' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleReviewTransition(r.token, 'ready')
                                      }
                                      className="inline-flex min-h-[34px] items-center rounded-lg bg-amber-500 px-3 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                                    >
                                      Prüfen &amp; freigeben
                                    </button>
                                  )}
                                  {r.reviewStatus === 'ready' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleReviewTransition(r.token, 'sent')
                                      }
                                      className="inline-flex min-h-[34px] items-center rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                                    >
                                      Versenden
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* ================= TAB 5: STATISTIK ================= */}
            {activeTab === 'statistik' && metrics && (
              <section className="space-y-4">
                <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                    <div className="text-xs text-slate-400">
                      Gespräche gesamt
                    </div>
                    <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-100">
                      {metrics.totalSessions}
                    </div>
                    <div className="mt-1 text-xs text-amber-400">
                      {metrics.activeSessions} laufend / pausiert
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                    <div className="text-xs text-slate-400">
                      Abgeschlossene Analysen
                    </div>
                    <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-100">
                      {metrics.completedSessions}
                    </div>
                    <div className="mt-1 text-xs text-emerald-400">
                      {metrics.completionRate}% Abschlussquote
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                    <div className="text-xs text-slate-400">
                      Forschungs-Opt-in
                    </div>
                    <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-100">
                      {metrics.researchOptInRate}%
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      Freiwillige Zustimmung
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                    <div className="text-xs text-slate-400">
                      Ø Nachrichten / Sitzung
                    </div>
                    <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-100">
                      {metrics.avgMessages}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      Live-Durchschnitt
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-5">
                  <h2 className="text-base font-semibold text-slate-100">
                    Gespräche pro Kalenderwoche
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Amber = abgeschlossen · Slate = aktiv / pausiert
                  </p>

                  {metrics.weekly.length === 0 ? (
                    <div className="mt-4 rounded-lg border border-dashed border-slate-700 bg-slate-950/60 px-4 py-8 text-center text-xs text-slate-400">
                      Noch keine Sitzungen erfasst.
                    </div>
                  ) : (
                    <div className="mt-4 flex h-[170px] items-end gap-3 pt-2">
                      {metrics.weekly.map((w) => {
                        const total = w.completed + w.active;
                        const colHeightPct = Math.max(
                          12,
                          (total / maxWeeklyTotal) * 100
                        );
                        const completedPct = (w.completed / total) * 100;
                        const activePct = (w.active / total) * 100;
                        return (
                          <div
                            key={w.week}
                            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                          >
                            <div
                              style={{ height: `${colHeightPct}%` }}
                              className="flex w-[70%] max-w-[38px] flex-col-reverse overflow-hidden rounded-t-md"
                            >
                              {w.completed > 0 && (
                                <span
                                  style={{ height: `${completedPct}%` }}
                                  className="block w-full bg-amber-500"
                                />
                              )}
                              {w.active > 0 && (
                                <span
                                  style={{ height: `${activePct}%` }}
                                  className="block w-full bg-slate-600"
                                />
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-slate-400">
                              {w.week}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ================= TAB 6: SITZUNGEN & TOKEN ================= */}
            {activeTab === 'nutzer' && (
              <section className="rounded-xl border border-slate-800 bg-slate-900/65 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-100">
                      Sitzungen &amp; Zugriffs-Token
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Alle aktiven, abgeschlossenen und gelöschten Sitzungen.
                    </p>
                  </div>

                  <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-1">
                    {(
                      [
                        { id: 'all', label: 'Alle' },
                        { id: 'active', label: 'Aktiv' },
                        { id: 'deleted', label: 'Gelöscht' },
                      ] as Array<{ id: SessionFilter; label: string }>
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSessionFilter(f.id)}
                        className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors cursor-pointer ${
                          sessionFilter === f.id
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredSessions.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-700 bg-slate-950/60 px-5 py-8 text-center text-sm text-slate-400">
                    Keine Sitzungen für diesen Filter gefunden.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-800 text-left text-xs font-medium text-slate-400">
                          <th className="px-3 py-2.5">Teilnehmer</th>
                          <th className="px-3 py-2.5">Token</th>
                          <th className="px-3 py-2.5">Alter</th>
                          <th className="px-3 py-2.5">Sprache</th>
                          <th className="px-3 py-2.5">Dauer</th>
                          <th className="px-3 py-2.5">Status</th>
                          <th className="px-3 py-2.5">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredSessions.map((s) => {
                          const langLabel = getInterviewLanguage(
                            s.interviewLang
                          ).label;
                          const isDeleted = Boolean(s.deletedAt);
                          return (
                            <tr
                              key={s.token}
                              className="hover:bg-slate-800/40 transition-colors"
                            >
                              <td className="px-3 py-3 whitespace-nowrap">
                                <span
                                  style={{
                                    backgroundColor: avatarColorFor(s.token),
                                  }}
                                  className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white align-middle"
                                >
                                  {s.name.slice(0, 1).toUpperCase()}
                                </span>
                                <span className="font-medium text-slate-100">
                                  {s.name}
                                </span>
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap font-mono text-xs text-slate-400">
                                {formatTokenPreview(s.token)}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap font-mono tabular-nums text-slate-300">
                                {s.age}
                                {s.gender ? ` · ${s.gender}` : ''}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap text-slate-300">
                                {langLabel}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap font-mono text-xs tabular-nums text-slate-300">
                                {formatSessionDuration(
                                  typeof s.durationSec === 'number'
                                    ? s.durationSec
                                    : Math.max(1, s.messageCount) * 25
                                )}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap text-xs font-medium">
                                {isDeleted ? (
                                  <span className="text-slate-500">
                                    gelöscht
                                  </span>
                                ) : s.status === 'completed' ? (
                                  <span className="text-emerald-400">
                                    abgeschlossen ({s.messageCount})
                                  </span>
                                ) : (
                                  <span className="text-amber-400">
                                    {s.status} ({s.messageCount})
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {!isDeleted && (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedSessionToken(s.token);
                                        setActiveTab('steuerung');
                                      }}
                                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs font-medium text-slate-200 hover:border-amber-500/40 cursor-pointer"
                                    >
                                      <Eye
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                      <span>Balken</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setJourneySessionToken(s.token);
                                        setActiveTab('journey');
                                      }}
                                      className="inline-flex min-h-[34px] items-center rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs font-medium text-slate-200 hover:border-amber-500/40 cursor-pointer"
                                    >
                                      Journey
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSoftDeleteSession(s.token)
                                      }
                                      aria-label={`Verlauf löschen für ${s.name}`}
                                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-slate-700 bg-slate-950 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 cursor-pointer"
                                    >
                                      <Trash2
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* ================= TAB 7: GOOGLE DRIVE BACKUP ================= */}
            {activeTab === 'backup' && (
              <div className="rounded-2xl bg-[#FBF7F0] p-4 sm:p-5 text-[#2E2A26]">
                <GoogleDriveBackupPanel
                  scope="admin"
                  variant="admin"
                  onRestored={loadOverview}
                />
              </div>
            )}
          </div>

          {/* FLOATING HERO COMPONENT: DER MILCHGLAS LED-MATRIX QUERBALKEN */}
          <LedFrostedBar
            targetRatio={ledTargetRatio}
            completedCount={ledCompletedCount}
            totalCount={ledTotalCount}
            contextLabel={ledContextLabel}
            frostedLevel={frostedLevel}
            burstSignal={burstSignal}
            resetSeq={resetSeq}
          />
        </main>
      </div>
    </div>
  );
}
