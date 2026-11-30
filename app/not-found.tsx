import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <div className="glass-panel max-w-md w-full rounded-3xl p-6 sm:p-8 text-center space-y-5">
        <p className="font-mono text-xs uppercase tracking-widest text-[#54625e]">
          404
        </p>
        <h1 className="font-display text-3xl font-medium text-[#1c2422]">
          Seite nicht gefunden
        </h1>
        <p className="text-sm leading-relaxed text-[#54625e]">
          Die angeforderte Ansicht existiert nicht oder wurde verschoben.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2c4a43] px-5 py-2.5 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors"
          >
            Zurück zur Startseite
          </Link>
        </div>
      </div>
    </div>
  );
}
