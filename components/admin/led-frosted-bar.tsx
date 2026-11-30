'use client';

import React, { useEffect, useRef, useState } from 'react';

export type FrostedGlassLevel = 0 | 1 | 2;

interface LedCrumb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  settled: boolean;
  color: string;
}

interface LedFrostedBarProps {
  /** Target completion ratio in [0, 1] */
  targetRatio: number;
  /** Completed checkpoints count */
  completedCount: number;
  /** Total checkpoints count */
  totalCount: number;
  /** Optional subtitle context label */
  contextLabel?: string;
  /** Frosted glass diffuser intensity: 0 = Klar, 1 = Dezent, 2 = Stark */
  frostedLevel: FrostedGlassLevel;
  /** Incrementing signal to spawn a crumb burst at the progress frontier */
  burstSignal: { seq: number; count: number };
  /** Incrementing signal to clear active crumbs on reset */
  resetSeq: number;
}

const ROWS_LED = 100;

/**
 * Interactive 100-row amber LED dot matrix behind a frosted-glass diffuser plate
 * with physics-simulated falling/settling amber "Krümelchen" particles.
 */
export function LedFrostedBar({
  targetRatio,
  completedCount,
  totalCount,
  contextLabel,
  frostedLevel,
  burstSignal,
  resetSeq,
}: LedFrostedBarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetRatioRef = useRef(targetRatio);
  const renderRatioRef = useRef(targetRatio);
  const crumbsRef = useRef<LedCrumb[]>([]);
  const metricsRef = useRef({
    colsLed: 200,
    ledStepX: 1,
    ledStepY: 1,
    dotRadius: 1,
  });

  const [displayPct, setDisplayPct] = useState(() =>
    (targetRatio * 100).toFixed(1)
  );
  const [isReady, setIsReady] = useState(targetRatio >= 0.998);
  const [activeCrumbs, setActiveCrumbs] = useState(0);
  const [hoverPos, setHoverPos] = useState<{
    x: number;
    y: number;
    col: number;
    row: number;
  } | null>(null);

  useEffect(() => {
    targetRatioRef.current = Math.max(0, Math.min(1, targetRatio));
  }, [targetRatio]);

  useEffect(() => {
    if (resetSeq === 0) return;
    crumbsRef.current = [];
  }, [resetSeq]);

  useEffect(() => {
    if (burstSignal.seq === 0 || burstSignal.count <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.offsetWidth || 600;
    const height = canvas.offsetHeight || 112;
    const frontierX = renderRatioRef.current * width;
    const dotRadius = metricsRef.current.dotRadius;

    for (let i = 0; i < burstSignal.count; i++) {
      crumbsRef.current.push({
        x: Math.max(4, Math.min(width - 4, frontierX + (Math.random() * 24 - 12))),
        y: Math.random() * (height * 0.3),
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.6 + Math.random() * 1.6,
        radius: dotRadius * (1.2 + Math.random() * 0.8),
        alpha: 1,
        life: 0,
        maxLife: 90 + Math.random() * 120,
        settled: false,
        color: Math.random() > 0.3 ? '#ffb703' : '#fbbf24',
      });
    }
  }, [burstSignal.seq, burstSignal.count]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const ledStepY = rect.height / ROWS_LED;
      const ledStepX = ledStepY;
      metricsRef.current = {
        colsLed: Math.floor(rect.width / ledStepX),
        ledStepX,
        ledStepY,
        dotRadius: Math.max(0.65, ledStepY * 0.32),
      };
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let frameCount = 0;
    let rafId = 0;
    let lastHudUpdate = 0;

    const spawnSingleFrontierCrumb = (width: number, height: number) => {
      const frontierX = renderRatioRef.current * width;
      const dotRadius = metricsRef.current.dotRadius;
      crumbsRef.current.push({
        x: Math.max(4, Math.min(width - 4, frontierX + (Math.random() * 20 - 10))),
        y: Math.random() * (height * 0.3),
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.6 + Math.random() * 1.4,
        radius: dotRadius * (1.2 + Math.random() * 0.7),
        alpha: 1,
        life: 0,
        maxLife: 90 + Math.random() * 110,
        settled: false,
        color: Math.random() > 0.3 ? '#ffb703' : '#fbbf24',
      });
    };

    const tick = () => {
      frameCount += 1;
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        const target = targetRatioRef.current;
        const diff = target - renderRatioRef.current;
        renderRatioRef.current = prefersReducedMotion
          ? target
          : renderRatioRef.current + diff * 0.05;

        const currentRatio = renderRatioRef.current;
        const readyNow = currentRatio >= 0.998;

        if (!prefersReducedMotion) {
          if (Math.abs(diff) > 0.001 && frameCount % 12 === 0) {
            spawnSingleFrontierCrumb(width, height);
          } else if (frameCount % 48 === 0 && currentRatio > 0.02 && !readyNow) {
            spawnSingleFrontierCrumb(width, height);
          }
        }

        const { colsLed, ledStepX, ledStepY, dotRadius } = metricsRef.current;
        const filledBorderX = currentRatio * width;
        const borderColIndex = Math.floor(filledBorderX / ledStepX);

        // Unlit LED dots
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.beginPath();
        for (let c = borderColIndex; c < colsLed; c++) {
          const cx = c * ledStepX + ledStepX * 0.5;
          for (let r = 0; r < ROWS_LED; r += 2) {
            const cy = r * ledStepY + ledStepY * 0.5;
            ctx.moveTo(cx + dotRadius, cy);
            ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
          }
        }
        ctx.fill();

        // Lit amber LED dots
        ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
        ctx.beginPath();
        for (let c = 0; c < borderColIndex && c < colsLed; c++) {
          const cx = c * ledStepX + ledStepX * 0.5;
          const isEdge = !prefersReducedMotion && c >= borderColIndex - 3;
          for (let r = 0; r < ROWS_LED; r += 2) {
            const cy = r * ledStepY + ledStepY * 0.5;
            if (isEdge && Math.sin(frameCount * 0.1 + r) > 0.8) {
              continue;
            }
            ctx.moveTo(cx + dotRadius, cy);
            ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
          }
        }
        ctx.fill();

        // Full warm backlight glow when 100% ready
        if (readyNow) {
          ctx.fillStyle = 'rgba(255, 183, 3, 0.22)';
          ctx.fillRect(0, 0, width, height);
        }

        // Falling & settling LED crumbs
        const crumbs = crumbsRef.current;
        for (let i = crumbs.length - 1; i >= 0; i--) {
          const p = crumbs[i];
          p.life += 1;

          if (!p.settled) {
            p.y += p.vy;
            p.x += p.vx;
            p.vy += 0.04;

            if (p.y >= height - ledStepY * 2) {
              p.y = height - ledStepY * (1 + Math.random());
              p.settled = true;
              p.vx = 0;
              p.vy = 0;
            }
          } else {
            p.alpha -= 0.008;
          }

          if (p.alpha <= 0 || p.life > p.maxLife || p.x > width || p.x < 0) {
            crumbs.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowColor = 'rgba(245, 158, 11, 0.8)';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Throttle React HUD state updates (~15fps) to keep DOM crisp & low-CPU
        const now = performance.now();
        if (now - lastHudUpdate > 70) {
          lastHudUpdate = now;
          setDisplayPct((currentRatio * 100).toFixed(1));
          setIsReady(readyNow);
          setActiveCrumbs(crumbs.length);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { ledStepX, ledStepY } = metricsRef.current;
    setHoverPos({
      x: Math.min(rect.width - 140, Math.max(10, x - 50)),
      y: Math.max(6, y - 28),
      col: Math.floor(x / ledStepX),
      row: Math.min(ROWS_LED, Math.max(0, Math.floor(y / ledStepY))),
    });
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const dotRadius = metricsRef.current.dotRadius;
    for (let i = 0; i < 6; i++) {
      crumbsRef.current.push({
        x: clickX + (Math.random() * 20 - 10),
        y: 4 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 0.8,
        vy: 1.0 + Math.random() * 1.8,
        radius: dotRadius * (1.3 + Math.random()),
        alpha: 1,
        life: 0,
        maxLife: 110,
        settled: false,
        color: '#f59e0b',
      });
    }
  };

  const frostedOverlayClass =
    frostedLevel === 0
      ? 'backdrop-blur-none bg-transparent'
      : frostedLevel === 1
      ? 'backdrop-blur-[3px] bg-slate-950/20'
      : 'backdrop-blur-[7px] bg-slate-950/35 mix-blend-screen';

  const remaining = Math.max(0, totalCount - completedCount);

  return (
    <div className="pointer-events-none sticky bottom-4 z-20 px-4 sm:px-6">
      <div className="relative w-full rounded-2xl bg-gradient-to-br from-white/20 via-white/[0.04] to-black/50 p-[1px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)]">
        <div className="pointer-events-auto relative flex h-24 sm:h-28 w-full items-center overflow-hidden rounded-2xl border border-white/10 bg-slate-950/55 backdrop-blur-2xl">
          {/* Scanline frosted texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-30 [background:repeating-linear-gradient(to_bottom,transparent_0px,transparent_2px,rgba(0,0,0,0.25)_2px,rgba(0,0,0,0.25)_4px)]"
          />

          {/* Side & vertical vignette gradients */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-slate-950/90 via-transparent to-slate-950/90"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-white/[0.04] via-transparent to-black/60"
          />

          {/* 100-row LED Matrix Canvas */}
          <canvas
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoverPos(null)}
            onClick={handleCanvasClick}
            aria-label="Interaktiver LED-Milchglas-Fortschrittsindikator"
            className="absolute inset-0 block h-full w-full cursor-crosshair"
          />

          {/* Frosted Diffuser Plate */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-all duration-300 ${frostedOverlayClass}`}
          />

          {/* HUD Overlay */}
          <div className="pointer-events-none relative z-20 flex w-full items-center justify-between gap-4 px-4 sm:px-6">
            <div className="hidden md:flex flex-col min-w-0">
              <span className="font-mono text-[10px] tracking-wider text-slate-400">
                100-Raster Milchglas-Indikator
              </span>
              <span className="truncate font-mono text-xs text-amber-400/90">
                {contextLabel
                  ? contextLabel
                  : isReady
                  ? 'Systembereit · Vollständig'
                  : 'Analyse im Gange'}
              </span>
            </div>

            {/* Center Status ("READY." or exact percentage) */}
            <div className="mx-auto md:absolute md:left-1/2 md:-translate-x-1/2 flex flex-col items-center text-center">
              <div
                role="status"
                aria-live="polite"
                className={`font-mono tabular-nums font-bold tracking-[0.28em] transition-all duration-300 ${
                  isReady
                    ? 'text-xl sm:text-3xl text-amber-300 drop-shadow-[0_0_18px_rgba(255,183,3,0.95)]'
                    : 'text-lg sm:text-2xl text-amber-400/95 drop-shadow-[0_0_12px_rgba(245,158,11,0.65)]'
                }`}
              >
                {isReady ? 'READY.' : `${displayPct} %`}
              </div>
              <span className="font-mono text-[10px] tracking-wide text-slate-300/80">
                {isReady
                  ? '100% vollständige Analyse erreicht'
                  : `${remaining} Kriterien verbleibend`}
              </span>
            </div>

            {/* Right metrics */}
            <div className="hidden sm:block text-right font-mono tabular-nums shrink-0">
              <div className="text-[11px] text-slate-400">
                {activeCrumbs} Krümel aktiv
              </div>
              <div className="text-xs font-semibold text-slate-200">
                Vollständigkeit: {completedCount} / {totalCount}
              </div>
            </div>
          </div>

          {/* Interactive LED Coordinate Tooltip */}
          {hoverPos && (
            <div
              style={{ left: hoverPos.x, top: hoverPos.y }}
              className="pointer-events-none absolute z-30 rounded border border-slate-700 bg-slate-900/95 px-2 py-0.5 font-mono text-[10px] text-amber-300 tabular-nums"
            >
              LED Dot: [X:{hoverPos.col}, Y:{hoverPos.row} / {ROWS_LED}]
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
