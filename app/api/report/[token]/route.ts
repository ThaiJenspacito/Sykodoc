import { NextRequest, NextResponse } from 'next/server';
import { getSessionByToken } from '@/lib/server/store';

/**
 * Öffentlicher Lese-Endpunkt für den persönlichen Report-Link (`/report/[token]`).
 * Gibt ausschließlich den fertigen Report und Basis-Metadaten zurück —
 * niemals das vollständige Roh-Gesprächsprotokoll oder E-Mail-Adressen.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const session = getSessionByToken(token);
  if (!session) {
    return NextResponse.json({ error: 'Report not found' }, { status: 404 });
  }

  return NextResponse.json({
    token: session.token,
    name: session.name,
    age: session.age,
    interviewLang: session.interviewLang,
    konfrontation: session.konfrontation,
    reportStatus: session.reportStatus,
    reportContent: session.reportContent,
    updatedAt: session.updatedAt,
  });
}
