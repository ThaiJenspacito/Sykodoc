import { NextResponse } from 'next/server';
import { getProgressConfig } from '@/lib/server/progress-config';

/**
 * Liefert die aktuell gespeicherte Fortschritts-Konfiguration (Sichtbarkeit,
 * Gewichtung, Schwelle, Farben) für die Live-Visualisierung im Gespräch.
 */
export async function GET() {
  const config = getProgressConfig();
  return NextResponse.json(config);
}
