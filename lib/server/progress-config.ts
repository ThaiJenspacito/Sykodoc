import type { LifeStageKey, LifeStageProgress } from './store';

export const ADMIN_PALETTE = [
  '#C76B5A',
  '#7FA188',
  '#E8C577',
  '#4A4E69',
  '#B07A9E',
  '#5B8A9A',
  '#D98E5A',
  '#8A9A5B',
] as const;

export interface ProgressCategoryConfig {
  id: string;
  /** Optional mapping to one of Sykodoc's 6 core biographical stages */
  stageKey?: LifeStageKey | null;
  name: string;
  color: string;
  visible: boolean;
  /** Segment width weight (1..8) */
  weight: number;
  /** Required material units for full completion (1..12) */
  threshold: number;
  /** Preview simulation material value (0..20) */
  material: number;
}

export interface ProgressConfigState {
  categories: ProgressCategoryConfig[];
  updatedAt: string;
}

export function createDefaultProgressCategories(): ProgressCategoryConfig[] {
  return [
    {
      id: 'cat_geburt',
      stageKey: 'geburt',
      name: 'Birth & Origin',
      color: ADMIN_PALETTE[0],
      visible: true,
      weight: 3,
      threshold: 6,
      material: 0,
    },
    {
      id: 'cat_kleinkind',
      stageKey: 'kleinkind',
      name: 'Early Childhood',
      color: ADMIN_PALETTE[1],
      visible: true,
      weight: 4,
      threshold: 7,
      material: 0,
    },
    {
      id: 'cat_vorschule',
      stageKey: 'vorschule',
      name: 'Preschool',
      color: ADMIN_PALETTE[2],
      visible: true,
      weight: 3,
      threshold: 6,
      material: 0,
    },
    {
      id: 'cat_schule',
      stageKey: 'schule',
      name: 'School Years',
      color: ADMIN_PALETTE[3],
      visible: true,
      weight: 4,
      threshold: 8,
      material: 0,
    },
    {
      id: 'cat_pubertaet',
      stageKey: 'pubertaet',
      name: 'Adolescence',
      color: ADMIN_PALETTE[4],
      visible: true,
      weight: 4,
      threshold: 8,
      material: 0,
    },
    {
      id: 'cat_eltern',
      stageKey: 'eltern',
      name: 'Parents & Family',
      color: ADMIN_PALETTE[5],
      visible: true,
      weight: 4,
      threshold: 7,
      material: 0,
    },
  ];
}

const VALID_STAGE_KEYS = new Set<LifeStageKey>([
  'geburt',
  'kleinkind',
  'vorschule',
  'schule',
  'pubertaet',
  'eltern',
]);

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const globalForProgressConfig = globalThis as unknown as {
  __sykodocProgressConfig?: ProgressConfigState;
};

export function getProgressConfig(): ProgressConfigState {
  if (!globalForProgressConfig.__sykodocProgressConfig) {
    globalForProgressConfig.__sykodocProgressConfig = {
      categories: createDefaultProgressCategories(),
      updatedAt: new Date().toISOString(),
    };
  }
  return globalForProgressConfig.__sykodocProgressConfig;
}

export function resetProgressConfig(): ProgressConfigState {
  const next: ProgressConfigState = {
    categories: createDefaultProgressCategories(),
    updatedAt: new Date().toISOString(),
  };
  globalForProgressConfig.__sykodocProgressConfig = next;
  return next;
}

export function sanitizeProgressCategories(
  raw: unknown
): ProgressCategoryConfig[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 16) {
    return null;
  }

  const result: ProgressCategoryConfig[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') return null;

    const name =
      typeof item.name === 'string' ? item.name.trim().slice(0, 64) : '';
    if (!name) return null;

    const id =
      typeof item.id === 'string' && item.id.trim().length > 0
        ? item.id.trim().slice(0, 48)
        : `cat_${i + 1}`;

    const stageKeyRaw =
      typeof item.stageKey === 'string' ? item.stageKey.trim() : null;
    const stageKey: LifeStageKey | null =
      stageKeyRaw && VALID_STAGE_KEYS.has(stageKeyRaw as LifeStageKey)
        ? (stageKeyRaw as LifeStageKey)
        : null;

    const colorRaw = typeof item.color === 'string' ? item.color.trim() : '';
    const color = HEX_COLOR_RE.test(colorRaw)
      ? colorRaw
      : ADMIN_PALETTE[i % ADMIN_PALETTE.length];

    const visible = Boolean(item.visible);
    const weight = Math.max(1, Math.min(8, Math.round(Number(item.weight) || 3)));
    const threshold = Math.max(
      1,
      Math.min(12, Math.round(Number(item.threshold) || 6))
    );
    const material = Math.max(
      0,
      Math.min(20, Math.round(Number(item.material) || 0))
    );

    result.push({
      id,
      stageKey,
      name,
      color,
      visible,
      weight,
      threshold,
      material,
    });
  }

  return result;
}

export function saveProgressConfig(
  categories: ProgressCategoryConfig[]
): ProgressConfigState {
  const next: ProgressConfigState = {
    categories,
    updatedAt: new Date().toISOString(),
  };
  globalForProgressConfig.__sykodocProgressConfig = next;
  return next;
}

/**
 * Projects a real InterviewSession's `fortschritt` onto the admin's configured
 * progress categories so both the Admin Board and live interview bar share one
 * consistent weighted visualization.
 */
export function mapSessionToProgressCategories(
  stages: LifeStageProgress[],
  categories: ProgressCategoryConfig[]
): ProgressCategoryConfig[] {
  const stageMap = new Map(stages.map((s) => [s.key, s]));
  return categories.map((cat) => {
    if (!cat.stageKey) {
      return { ...cat, material: 0 };
    }
    const stage = stageMap.get(cat.stageKey);
    if (!stage) {
      return { ...cat, material: 0 };
    }
    const ratio =
      stage.status === 'abgedeckt' || stage.status === 'nicht_erhebbar'
        ? 1
        : Math.max(0, Math.min(1, stage.voll || stage.blass * 0.5));
    return {
      ...cat,
      material: Math.round(ratio * cat.threshold * 10) / 10,
    };
  });
}
