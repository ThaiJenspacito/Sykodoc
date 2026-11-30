'use client';

import React, { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function GlobalError({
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
      window.location.reload();
    }
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-dvh flex items-center justify-center bg-[#f6f7f5] p-4 text-[#1c2422]">
        <div className="max-w-md w-full rounded-3xl border border-[#1c2422]/12 bg-white/85 p-6 sm:p-8 text-center space-y-5 shadow-sm">
          <h2 className="text-2xl font-medium">Sykodoc</h2>
          <p className="text-sm leading-relaxed text-[#54625e]">
            Die Anwendung wird neu synchronisiert. Bitte lade die Ansicht kurz neu.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2c4a43] px-5 py-2.5 text-sm font-medium text-[#f8faf9] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Neu laden</span>
            </button>
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1c2422]/15 bg-white px-5 py-2.5 text-sm font-medium text-[#1c2422] cursor-pointer"
            >
              <span>Erneut versuchen</span>
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
