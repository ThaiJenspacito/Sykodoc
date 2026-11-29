'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  ExternalLink,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Shuffle,
  Trash2,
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

type AdminTab = 'steuerung' | 'journey' | 'review' | 'statistik' | 'nutzer' | 'backup';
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

const STAGE_OPTIONS: Array<{ value: '' | LifeStageKey; label: string }> = [
  { value: '', label: 'Custom / Unmapped' },
  { value: 'geburt', label: 'Stage: geburt' },
  { value: 'kleinkind', label: 'Stage: kleinkind' },
  { value: 'vorschule', label: 'Stage: vorschule' },
  { value: 'schule', label: 'Stage: schule' },
  { value: 'pubertaet', label: 'Stage: pubertaet' },
  { value: 'eltern', label: 'Stage: eltern' },
];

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

function avatarColorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return ADMIN_PALETTE[Math.abs(hash) % ADMIN_PALETTE.length];
}

export function AdminBoard() {
  const { authFetch } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('steuerung');
  const [categories, setCategories] = useState<ProgressCategoryConfig[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [sessions, setSessions] = useState<AdminSessionRow[]>([]);
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [selectedSessionToken, setSelectedSessionToken] = useState<string>('simulation');
  const [journeySessionToken, setJourneySessionToken] = useState<string | null>(null);
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('all');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setError(null);
    try {
      const res = await authFetch('/api/admin/overview');
      if (!res.ok) {
        setError('Unable to load backend state.');
        return;
      }
      const data = (await res.json()) as AdminOverviewResponse;
      setCategories(data.config.categories);
      setReviews(data.reviews);
      setSessions(data.sessions);
      setMetrics(data.metrics);
    } catch {
      setError('Connection to backend failed.');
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
          setError('Unable to load backend state.');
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
        if (!cancelled) setError('Connection to backend failed.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authFetch]);

  const inspectedSession = useMemo(
    () =>
      selectedSessionToken === 'simulation'
        ? null
        : sessions.find((s) => s.token === selectedSessionToken) ?? null,
    [selectedSessionToken, sessions]
  );

  // Categories rendered in the sticky live preview bar (either free simulation or real session projection)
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

  const waitingReviewCount = useMemo(
    () => reviews.filter((r) => r.reviewStatus === 'wait').length,
    [reviews]
  );

  const filteredSessions = useMemo(() => {
    if (sessionFilter === 'active') return sessions.filter((s) => !s.deletedAt);
    if (sessionFilter === 'deleted') return sessions.filter((s) => Boolean(s.deletedAt));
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
        const nextColor = ADMIN_PALETTE[(currentPos + 1) % ADMIN_PALETTE.length];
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
        setError('Could not save configuration.');
        return;
      }
      const saved = (await res.json()) as { categories: ProgressCategoryConfig[] };
      setCategories(saved.categories);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 1800);
    } catch {
      setError('Could not save configuration.');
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
        const data = (await res.json()) as { categories: ProgressCategoryConfig[] };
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
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        categories: categories.map(({ id, stageKey, name, color, visible, weight, threshold }) => ({
          id,
          stageKey: stageKey ?? null,
          name,
          color,
          visible,
          weight,
          threshold,
        })),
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

  const handleReviewTransition = async (token: string, nextStatus: ReviewStatus) => {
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
    return Math.max(
      1,
      ...metrics.weekly.map((w) => w.completed + w.active)
    );
  }, [metrics]);

  return (
    <div className="min-h-dvh bg-[#FBF7F0] text-[#2E2A26]">
      <div className="mx-auto max-w-[1080px] px-4 pt-5 pb-20 sm:px-6">
        {/* Top Bar matching SYKO Admin Board aesthetic */}
        <header className="flex flex-wrap items-center gap-3.5 mb-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-3.5 w-3.5 rounded-full bg-[#C76B5A]" />
            <span className="h-3.5 w-3.5 rounded-full bg-[#7FA188]" />
            <span className="h-3.5 w-3.5 rounded-full bg-[#E8C577]" />
            <span className="h-3.5 w-3.5 rounded-full bg-[#4A4E69]" />
          </div>

          <div>
            <div className="text-xl font-bold tracking-[0.02em] leading-none text-[#2E2A26]">
              SYKO
            </div>
            <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B635A]">
              Admin Board
            </div>
          </div>

          <div className="flex-1" />

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/session"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#E4DACB] bg-white px-3 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Workspace</span>
            </Link>

            <button
              type="button"
              onClick={loadOverview}
              aria-label="Refresh backend data"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E4DACB] bg-[#F3ECE0] px-3 text-xs font-semibold text-[#6B635A] hover:text-[#2E2A26] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3 w-3 text-[#7FA188]" aria-hidden="true" />
              <span>Backend live</span>
            </button>

            <LanguageSwitcher />
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav
          aria-label="Admin sections"
          className="mt-4 mb-6 flex flex-wrap gap-1 border-b border-[#E4DACB]"
        >
          {(
            [
              { id: 'steuerung', label: 'Ladebalken-Steuerung' },
              { id: 'journey', label: 'Analyse-Journey (6 Phasen)' },
              {
                id: 'review',
                label: 'Report-Review',
                badge: waitingReviewCount,
              },
              { id: 'statistik', label: 'Statistik & Aktivität' },
              { id: 'nutzer', label: 'Sitzungen & Token' },
              { id: 'backup', label: 'Google Drive Backup' },
            ] as Array<{ id: AdminTab; label: string; badge?: number }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-t-[10px] px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-[#2E2A26]'
                    : 'text-[#6B635A] hover:bg-[#F3ECE0] hover:text-[#2E2A26]'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none ${
                      active
                        ? 'bg-[#C76B5A] text-white'
                        : 'border border-[#E4DACB] bg-[#F3ECE0] text-[#6B635A]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2.5 -bottom-px h-[3px] rounded-t-[3px] bg-[#C76B5A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-[12px] border border-[#C76B5A]/40 bg-[#C76B5A]/10 px-4 py-3 text-sm font-medium text-[#8C3D32]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-[14px] border border-[#E4DACB] bg-white p-8 text-sm text-[#6B635A] shadow-xs">
            Loading backend state…
          </div>
        ) : (
          <>
            {/* ================= TAB 1: LADEBALKEN-STEUERUNG ================= */}
            {activeTab === 'steuerung' && (
              <section className="space-y-4">
                {/* Sticky Live Preview Card */}
                <div className="sticky top-2 z-10 rounded-[14px] border border-[#E4DACB] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(46,42,38,0.05),0_6px_20px_rgba(46,42,38,0.06)]">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-sm font-semibold text-[#2E2A26]">
                        Live-Vorschau · Gesprächsfortschritt
                      </span>
                      <select
                        aria-label="Select conversation to visualize"
                        value={selectedSessionToken}
                        onChange={(e) => setSelectedSessionToken(e.target.value)}
                        className="min-h-[36px] rounded-[8px] border border-[#E4DACB] bg-[#FBF7F0] px-2.5 text-xs font-semibold text-[#2E2A26]"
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
                    <div className="text-base font-bold tabular-nums text-[#2E2A26]">
                      {totalPct}&nbsp;%
                    </div>
                  </div>

                  {/* Segmented Weighted Loading Bar */}
                  <div className="flex h-[32px] w-full overflow-hidden rounded-[9px] border border-[#E4DACB] bg-[#F3ECE0]">
                    {visiblePreview.map((cat) => {
                      const fillPct = Math.min(cat.material / cat.threshold, 1) * 100;
                      const basisPct = (cat.weight / totalWeight) * 100;
                      return (
                        <div
                          key={cat.id}
                          style={{ flexBasis: `${basisPct}%` }}
                          className="relative flex h-full items-center justify-center border-r-2 border-[#FBF7F0] last:border-r-0 transition-[flex-basis] duration-300"
                        >
                          <span
                            style={{
                              width: `${fillPct}%`,
                              backgroundColor: cat.color,
                            }}
                            className="absolute inset-y-0 left-0 transition-[width] duration-500"
                          />
                          <span className="relative z-10 truncate px-1.5 text-[11px] font-bold text-[#2E2A26] drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)]">
                            {shortLabel(cat.name)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Status Row */}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    {visiblePreview.length === 0 ? (
                      <>
                        <span className="rounded-full border border-[#F0D9A8] bg-[#FDF3E2] px-2.5 py-0.5 font-bold text-[#B07A1E]">
                          Keine Kategorie aktiv
                        </span>
                        <span className="text-[#6B635A]">
                          Mindestens eine Kategorie sichtbar schalten.
                        </span>
                      </>
                    ) : allMet ? (
                      <>
                        <span className="rounded-full border border-[#CADDCF] bg-[#EAF1EB] px-2.5 py-0.5 font-bold text-[#4A7256]">
                          Interview endet automatisch
                        </span>
                        <span className="text-[#6B635A]">
                          Alle sichtbaren Kategorien haben ihre Schwelle erreicht.
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="rounded-full border border-[#F0D9A8] bg-[#FDF3E2] px-2.5 py-0.5 font-bold text-[#B07A1E]">
                          Interview läuft
                        </span>
                        <span className="text-[#6B635A]">
                          {openCount} von {visiblePreview.length} Kategorien brauchen noch Material.
                        </span>
                      </>
                    )}
                  </div>

                  {/* Legend */}
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#6B635A]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-[3px] bg-[#C76B5A]" />
                      gefüllt (Material vorhanden)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-[3px] border border-[#E4DACB] bg-[#F3ECE0]" />
                      offen
                    </span>
                    <span className="ms-auto">Segmentbreite = Gewichtung</span>
                  </div>
                </div>

                {/* Categories Editor Card */}
                <div className="rounded-[14px] border border-[#E4DACB] bg-white p-5 shadow-[0_1px_2px_rgba(46,42,38,0.05),0_6px_20px_rgba(46,42,38,0.06)]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-[#2E2A26]">
                        Individuelle Fortschritts-Segmente
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#6B635A] max-w-2xl">
                        Jede Kategorie bildet ein Segment des Ladebalkens im Gespräch.{' '}
                        <strong className="text-[#2E2A26]">Sichtbarkeit</strong> schaltet sie an/aus ·{' '}
                        <strong className="text-[#2E2A26]">Gewichtung</strong> bestimmt die Segmentbreite ·{' '}
                        <strong className="text-[#2E2A26]">Schwelle</strong> legt das benötigte Material fest.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addCategory}
                      disabled={categories.length >= 16}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#E4DACB] bg-[#FBF7F0] px-3 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] transition-colors cursor-pointer disabled:opacity-45"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kategorie hinzufügen</span>
                    </button>
                  </div>

                  <div className="mt-4 divide-y divide-[#E4DACB]">
                    {categories.map((cat, idx) => {
                      const shownMaterial = inspectedSession
                        ? previewCategories[idx]?.material ?? 0
                        : cat.material;
                      const fillRatio = Math.min(shownMaterial / cat.threshold, 1);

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
                            title="Change segment color"
                            aria-label={`Change color for ${cat.name}`}
                            style={{ backgroundColor: cat.color }}
                            className="mt-1 h-5 w-5 rounded-[6px] border border-black/10 cursor-pointer shrink-0"
                          />

                          <div className="space-y-3">
                            {/* Category Header Row */}
                            <div className="flex flex-wrap items-center gap-2.5">
                              <input
                                type="text"
                                value={cat.name}
                                maxLength={64}
                                onChange={(e) =>
                                  updateCategory(idx, 'name', e.target.value)
                                }
                                aria-label="Category name"
                                className="min-h-[38px] flex-1 min-w-[180px] rounded-[8px] border border-[#E4DACB] bg-[#FBF7F0]/60 px-2.5 text-sm font-semibold text-[#2E2A26] focus:border-[#C76B5A] focus:bg-white"
                              />

                              <select
                                aria-label={`Stage mapping for ${cat.name}`}
                                value={cat.stageKey ?? ''}
                                onChange={(e) =>
                                  updateCategory(
                                    idx,
                                    'stageKey',
                                    (e.target.value || null) as LifeStageKey | null
                                  )
                                }
                                className="min-h-[38px] rounded-[8px] border border-[#E4DACB] bg-white px-2 text-xs text-[#6B635A]"
                              >
                                {STAGE_OPTIONS.map((opt) => (
                                  <option key={opt.value || 'none'} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>

                              {/* Sage Toggle Switch */}
                              <label className="ms-auto inline-flex min-h-[38px] items-center gap-2.5 text-xs font-semibold text-[#2E2A26] cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={cat.visible}
                                  onChange={(e) =>
                                    updateCategory(idx, 'visible', e.target.checked)
                                  }
                                  className="sr-only peer"
                                />
                                <span className="relative h-[23px] w-[40px] rounded-full bg-[#E4DACB] transition-colors peer-checked:bg-[#7FA188] after:absolute after:left-[2px] after:top-[2px] after:h-[19px] after:w-[19px] after:rounded-full after:bg-white after:shadow-xs after:transition-transform peer-checked:after:translate-x-[17px]" />
                                <span className="w-[62px]">
                                  {cat.visible ? 'sichtbar' : 'versteckt'}
                                </span>
                              </label>

                              {categories.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeCategory(idx)}
                                  aria-label={`Remove ${cat.name}`}
                                  className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[8px] border border-[#E4DACB] text-[#6B635A] hover:bg-[#F3ECE0] hover:text-[#C76B5A] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>

                            {/* Weight & Threshold Sliders */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                <div className="mb-1 flex justify-between text-xs font-semibold text-[#6B635A]">
                                  <span>Gewichtung (Segmentbreite)</span>
                                  <strong className="tabular-nums text-[#2E2A26]">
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
                                    updateCategory(idx, 'weight', Number(e.target.value))
                                  }
                                  className="w-full accent-[#C76B5A] cursor-pointer"
                                />
                              </div>

                              <div>
                                <div className="mb-1 flex justify-between text-xs font-semibold text-[#6B635A]">
                                  <span>Abbruch-Schwelle (Material nötig)</span>
                                  <strong className="tabular-nums text-[#2E2A26]">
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
                                  className="w-full accent-[#C76B5A] cursor-pointer"
                                />
                              </div>

                              {/* Current Material + Mini Bar */}
                              <div className="sm:col-span-2">
                                <div className="mb-1 flex justify-between text-xs font-semibold text-[#6B635A]">
                                  <span>
                                    {inspectedSession
                                      ? `Live-Material (${inspectedSession.name})`
                                      : 'Simulations-Material'}
                                  </span>
                                  <strong className="tabular-nums text-[#2E2A26]">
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
                                        Math.max(0, Math.min(20, Number(e.target.value) || 0))
                                      )
                                    }
                                    className="w-[72px] rounded-[8px] border border-[#E4DACB] px-2.5 py-1.5 text-sm tabular-nums text-[#2E2A26] disabled:bg-[#F3ECE0] disabled:text-[#6B635A]"
                                  />
                                  <div className="h-[8px] flex-1 overflow-hidden rounded-full bg-[#F3ECE0]">
                                    <span
                                      style={{
                                        width: `${fillRatio * 100}%`,
                                        backgroundColor: cat.color,
                                      }}
                                      className="block h-full transition-[width] duration-300"
                                    />
                                  </div>
                                  <span className="w-[62px] text-right text-xs tabular-nums text-[#6B635A]">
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

                  {/* Action Toolbar */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveConfig}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#C76B5A] px-4 py-2 text-sm font-semibold text-white hover:brightness-105 transition cursor-pointer disabled:opacity-55"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>Konfiguration speichern</span>
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleResetConfig}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E4DACB] bg-transparent px-4 py-2 text-sm font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] transition cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Zurücksetzen</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSimulateMaterial}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E4DACB] bg-transparent px-3.5 py-2 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] transition cursor-pointer"
                    >
                      <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Zufalls-Material simulieren</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E4DACB] bg-transparent px-3.5 py-2 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] transition cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>config.json</span>
                    </button>

                    {savedToast && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A7256]"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>gespeichert &amp; live aktiv</span>
                      </span>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* ================= TAB 2: ANALYSE-JOURNEY (RECHARTS) ================= */}
            {activeTab === 'journey' && (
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
            )}

            {/* ================= TAB 3: REPORT-REVIEW ================= */}
            {activeTab === 'review' && (
              <section className="rounded-[14px] border border-[#E4DACB] bg-white p-5 shadow-[0_1px_2px_rgba(46,42,38,0.05),0_6px_20px_rgba(46,42,38,0.06)]">
                <h2 className="text-base font-semibold text-[#2E2A26]">
                  Report-Review-Queue
                </h2>
                <p className="mt-1 text-xs text-[#6B635A]">
                  Abgeschlossene Sitzungen aus dem Live-Backend vor Freigabe und Versand prüfen.
                </p>

                {reviews.length === 0 ? (
                  <div className="mt-5 rounded-[10px] border border-dashed border-[#E4DACB] bg-[#FBF7F0] px-5 py-8 text-center text-sm text-[#6B635A]">
                    Noch keine abgeschlossenen Auswertungen vorhanden. Sobald eine Sitzung im Workspace abgeschlossen wird, erscheint sie hier automatisch zur Prüfung.
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E4DACB] text-left text-[11px] font-bold uppercase tracking-[0.05em] text-[#6B635A]">
                          <th className="px-3 py-2.5">Teilnehmer</th>
                          <th className="px-3 py-2.5">Eingegangen</th>
                          <th className="px-3 py-2.5">Modus</th>
                          <th className="px-3 py-2.5">Sprache</th>
                          <th className="px-3 py-2.5">Status</th>
                          <th className="px-3 py-2.5">Aktion</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reviews.map((r) => {
                          const langLabel = getInterviewLanguage(r.interviewLang).label;
                          return (
                            <tr
                              key={r.token}
                              className="border-b border-[#E4DACB] hover:bg-[#FBF7F0]"
                            >
                              <td className="px-3 py-3 whitespace-nowrap">
                                <span
                                  style={{ backgroundColor: avatarColorFor(r.token) }}
                                  className="mr-2 inline-flex h-[26px] w-[26px] items-center justify-center rounded-full text-[11px] font-bold text-white align-middle"
                                >
                                  {r.name.slice(0, 1).toUpperCase()}
                                </span>
                                <span className="font-medium text-[#2E2A26]">
                                  {r.name}
                                </span>
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap text-xs text-[#6B635A]">
                                {formatRelativeTime(r.updatedAt)}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap capitalize">
                                {r.konfrontation}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {langLabel}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {r.reviewStatus === 'wait' ? (
                                  <span className="inline-block rounded-full bg-[#FDF3E2] px-2.5 py-0.5 text-xs font-bold text-[#B07A1E]">
                                    wartet auf Prüfung
                                  </span>
                                ) : r.reviewStatus === 'ready' ? (
                                  <span className="inline-block rounded-full bg-[#EAF1EB] px-2.5 py-0.5 text-xs font-bold text-[#4A7256]">
                                    freigegeben
                                  </span>
                                ) : (
                                  <span className="inline-block rounded-full bg-[#ECEBF2] px-2.5 py-0.5 text-xs font-bold text-[#4A4E69]">
                                    versendet
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <Link
                                    href={`/report/${r.token}`}
                                    className="inline-flex min-h-[34px] items-center gap-1 rounded-[8px] border border-[#E4DACB] bg-white px-2.5 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0]"
                                  >
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    <span>Report</span>
                                  </Link>
                                  {r.reviewStatus === 'wait' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleReviewTransition(r.token, 'ready')
                                      }
                                      className="inline-flex min-h-[34px] items-center rounded-[8px] bg-[#C76B5A] px-3 text-xs font-semibold text-white hover:brightness-105 cursor-pointer"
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
                                      className="inline-flex min-h-[34px] items-center rounded-[8px] border border-[#E4DACB] bg-white px-3 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] cursor-pointer"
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

            {/* ================= TAB 3: STATISTIK & AKTIVITÄT ================= */}
            {activeTab === 'statistik' && metrics && (
              <section className="space-y-4">
                <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
                  <div className="rounded-[14px] border border-[#E4DACB] border-t-[3px] border-t-[#C76B5A] bg-white p-4 shadow-xs">
                    <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B635A]">
                      Gespräche gesamt
                    </div>
                    <div className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-[#2E2A26]">
                      {metrics.totalSessions}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#7FA188]">
                      {metrics.activeSessions} laufend / pausiert
                    </div>
                  </div>

                  <div className="rounded-[14px] border border-[#E4DACB] border-t-[3px] border-t-[#7FA188] bg-white p-4 shadow-xs">
                    <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B635A]">
                      Abgeschlossene Analysen
                    </div>
                    <div className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-[#2E2A26]">
                      {metrics.completedSessions}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#7FA188]">
                      {metrics.completionRate} % Abschlussquote
                    </div>
                  </div>

                  <div className="rounded-[14px] border border-[#E4DACB] border-t-[3px] border-t-[#E8C577] bg-white p-4 shadow-xs">
                    <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B635A]">
                      Forschungs-Opt-in
                    </div>
                    <div className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-[#2E2A26]">
                      {metrics.researchOptInRate} %
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#6B635A]">
                      Freiwillige Zustimmung
                    </div>
                  </div>

                  <div className="rounded-[14px] border border-[#E4DACB] border-t-[3px] border-t-[#4A4E69] bg-white p-4 shadow-xs">
                    <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B635A]">
                      Ø Nachrichten / Sitzung
                    </div>
                    <div className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-[#2E2A26]">
                      {metrics.avgMessages}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#6B635A]">
                      Live-Durchschnitt
                    </div>
                  </div>
                </div>

                {/* Weekly Stacked Bar Chart */}
                <div className="rounded-[14px] border border-[#E4DACB] bg-white p-5 shadow-xs">
                  <h2 className="text-base font-semibold text-[#2E2A26]">
                    Gespräche pro Kalenderwoche
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B635A]">
                    Terracotta = abgeschlossen · Sand = aktiv / pausiert
                  </p>

                  {metrics.weekly.length === 0 ? (
                    <div className="mt-4 rounded-[10px] border border-dashed border-[#E4DACB] bg-[#FBF7F0] px-4 py-8 text-center text-xs text-[#6B635A]">
                      Noch keine Sitzungen erfasst. Sobald Gespräche gestartet werden, füllt sich das Wochendiagramm automatisch.
                    </div>
                  ) : (
                    <div className="mt-4 flex h-[170px] items-end gap-3 pt-2">
                      {metrics.weekly.map((w) => {
                        const total = w.completed + w.active;
                        const colHeightPct = Math.max(12, (total / maxWeeklyTotal) * 100);
                        const completedPct = (w.completed / total) * 100;
                        const activePct = (w.active / total) * 100;
                        return (
                          <div
                            key={w.week}
                            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                          >
                            <div
                              style={{ height: `${colHeightPct}%` }}
                              className="flex w-[70%] max-w-[38px] flex-col-reverse overflow-hidden rounded-t-[6px]"
                            >
                              {w.completed > 0 && (
                                <span
                                  style={{ height: `${completedPct}%` }}
                                  className="block w-full bg-[#C76B5A]"
                                />
                              )}
                              {w.active > 0 && (
                                <span
                                  style={{ height: `${activePct}%` }}
                                  className="block w-full bg-[#E8C577]"
                                />
                              )}
                            </div>
                            <span className="text-[11px] font-semibold text-[#6B635A]">
                              {w.week}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tone Breakdown Table */}
                <div className="rounded-[14px] border border-[#E4DACB] bg-white p-5 shadow-xs">
                  <h2 className="text-base font-semibold text-[#2E2A26]">
                    Verteilung nach Gesprächsmodus
                  </h2>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E4DACB] text-left text-[11px] font-bold uppercase tracking-[0.05em] text-[#6B635A]">
                          <th className="px-3 py-2.5">Modus</th>
                          <th className="px-3 py-2.5">Sitzungen</th>
                          <th className="px-3 py-2.5">Anteil</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(
                          [
                            { key: 'sanft', label: 'Sanft' },
                            { key: 'mittel', label: 'Mittel' },
                            { key: 'hart', label: 'Schonungslos' },
                          ] as const
                        ).map((item) => {
                          const count = metrics.modeCounts[item.key] ?? 0;
                          const share =
                            metrics.totalSessions > 0
                              ? Math.round((count / metrics.totalSessions) * 100)
                              : 0;
                          return (
                            <tr
                              key={item.key}
                              className="border-b border-[#E4DACB] last:border-b-0"
                            >
                              <td className="px-3 py-2.5 font-semibold text-[#2E2A26]">
                                {item.label}
                              </td>
                              <td className="px-3 py-2.5 tabular-nums">{count}</td>
                              <td className="px-3 py-2.5 tabular-nums text-[#6B635A]">
                                {share} %
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* ================= TAB 4: SITZUNGEN & TOKEN ================= */}
            {activeTab === 'nutzer' && (
              <section className="rounded-[14px] border border-[#E4DACB] bg-white p-5 shadow-xs">
                <h2 className="text-base font-semibold text-[#2E2A26]">
                  Sitzungen &amp; Zugriffs-Token
                </h2>
                <p className="mt-1 text-xs text-[#6B635A]">
                  Reale Sitzungen aus dem Backend. Wähle eine Sitzung aus, um ihren Fortschritt direkt in der Ladebalken-Steuerung zu visualisieren.
                </p>

                <div className="my-4 flex flex-wrap gap-2">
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
                      className={`min-h-[36px] rounded-[10px] border px-3 text-xs font-semibold transition cursor-pointer ${
                        sessionFilter === f.id
                          ? 'border-[#2E2A26] bg-[#2E2A26] text-white'
                          : 'border-[#E4DACB] bg-transparent text-[#2E2A26] hover:bg-[#F3ECE0]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {filteredSessions.length === 0 ? (
                  <div className="rounded-[10px] border border-dashed border-[#E4DACB] bg-[#FBF7F0] px-5 py-8 text-center text-sm text-[#6B635A]">
                    Keine Sitzungen in dieser Ansicht vorhanden.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E4DACB] text-left text-[11px] font-bold uppercase tracking-[0.05em] text-[#6B635A]">
                          <th className="px-3 py-2.5">Name</th>
                          <th className="px-3 py-2.5">Token</th>
                          <th className="px-3 py-2.5">Alter / Geschl.</th>
                          <th className="px-3 py-2.5">Sprache</th>
                          <th className="px-3 py-2.5">Modus</th>
                          <th className="px-3 py-2.5">Datenhaltung</th>
                          <th className="px-3 py-2.5">Gespräch</th>
                          <th className="px-3 py-2.5">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSessions.map((s) => {
                          const langLabel = getInterviewLanguage(s.interviewLang).label;
                          const isDeleted = Boolean(s.deletedAt);
                          return (
                            <tr
                              key={s.token}
                              className="border-b border-[#E4DACB] hover:bg-[#FBF7F0]"
                            >
                              <td className="px-3 py-3 whitespace-nowrap">
                                <span
                                  style={{ backgroundColor: avatarColorFor(s.token) }}
                                  className="mr-2 inline-flex h-[26px] w-[26px] items-center justify-center rounded-full text-[11px] font-bold text-white align-middle"
                                >
                                  {s.name.slice(0, 1).toUpperCase()}
                                </span>
                                <span className="font-medium text-[#2E2A26]">
                                  {s.name}
                                </span>
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap font-mono text-xs text-[#6B635A]">
                                {formatTokenPreview(s.token)}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {s.age}
                                {s.gender ? ` · ${s.gender}` : ''}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {langLabel}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap capitalize">
                                {s.konfrontation}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {s.forschungConsent ? (
                                  <span className="inline-block rounded-full bg-[#EAF1EB] px-2.5 py-0.5 text-xs font-bold text-[#4A7256]">
                                    bleibt (Opt-in)
                                  </span>
                                ) : (
                                  <span className="inline-block rounded-full bg-[#F3ECE0] px-2.5 py-0.5 text-xs font-bold text-[#6B635A]">
                                    Standard
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {isDeleted ? (
                                  <span className="inline-block rounded-full bg-[#F1EEEA] px-2.5 py-0.5 text-xs font-bold text-[#8A8178]">
                                    gelöscht
                                  </span>
                                ) : s.status === 'completed' ? (
                                  <span className="inline-block rounded-full bg-[#ECEBF2] px-2.5 py-0.5 text-xs font-bold text-[#4A4E69]">
                                    abgeschlossen ({s.messageCount})
                                  </span>
                                ) : (
                                  <span className="inline-block rounded-full bg-[#FDF3E2] px-2.5 py-0.5 text-xs font-bold text-[#B07A1E]">
                                    {s.status} ({s.messageCount})
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  {!isDeleted && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedSessionToken(s.token);
                                          setActiveTab('steuerung');
                                        }}
                                        className="inline-flex min-h-[34px] items-center gap-1 rounded-[8px] border border-[#E4DACB] bg-white px-2.5 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] cursor-pointer"
                                      >
                                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Balken</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setJourneySessionToken(s.token);
                                          setActiveTab('journey');
                                        }}
                                        className="inline-flex min-h-[34px] items-center gap-1 rounded-[8px] border border-[#E4DACB] bg-[#FBF7F0] px-2.5 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] cursor-pointer"
                                      >
                                        <span>Journey</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSoftDeleteSession(s.token)}
                                        aria-label={`Delete transcript for ${s.name}`}
                                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[#E4DACB] bg-white text-[#6B635A] hover:text-[#C76B5A] cursor-pointer"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </>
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

            {/* ================= TAB 5: GOOGLE DRIVE BACKUP ================= */}
            {activeTab === 'backup' && (
              <GoogleDriveBackupPanel
                scope="admin"
                variant="admin"
                onRestored={loadOverview}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
