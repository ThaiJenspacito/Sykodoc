'use client';

import React, { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    const msg = `${error?.name || ''} ${error?.message || ''}`;
    if (
      msg.includes('ChunkLoadError') ||
      msg.includes('Loading chunk') ||
      msg.includes('Failed to fetch dynamically imported module')
    ) {
      const key = 'sykodoc_error_boundary_reload_ts';
      try {
        const last = Number(window.sessionStorage.getItem(key) || '0');
        const now = Date.now();
        if (now - last > 10000) {
          window.sessionStorage.setItem(key, String(now));
          window.location.reload();
          return;
        }
      } catch {
        window.location.reload();
        return;
      }
    }
  }, [error]);

  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <div className="glass-panel max-w-md w-full rounded-3xl p-6 sm:p-8 text-center space-y-5">
        <h2 className="font-display text-2xl font-medium text-[#1c2422]">
          Sykodoc wird aktualisiert
        </h2>
        <p className="text-sm leading-relaxed text-[#54625e]">
          Die Seite wurde nach einer Aktualisierung neu geladen. Bitte klicke auf „Neu laden“, um fortzufahren.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2c4a43] px-5 py-2.5 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Neu laden</span>
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1c2422]/15 bg-white/80 px-5 py-2.5 text-sm font-medium text-[#1c2422] hover:bg-white transition-colors cursor-pointer"
          >
            <span>Erneut versuchen</span>
          </button>
        </div>
      </div>
    </div>
  );
}
