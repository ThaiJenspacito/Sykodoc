import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/server/auth';
import {
  sanitizeProgressCategories,
  saveProgressConfig,
} from '@/lib/server/progress-config';
import { saveSession, type InterviewSession } from '@/lib/server/store';

const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';

function extractGoogleBearer(req: NextRequest): string | null {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 10 ? token : null;
}

async function resolveSykodocUser(req: NextRequest) {
  const sykoHeader = req.headers.get('x-sykodoc-auth');
  if (!sykoHeader || !sykoHeader.startsWith('Bearer ')) return null;
  const clonedHeaders = new Headers(req.headers);
  clonedHeaders.set('authorization', sykoHeader);
  const proxyReq = { headers: clonedHeaders } as NextRequest;
  return requireAuthUser(proxyReq);
}

/**
 * POST /api/drive/backups/[fileId]
 * Downloads a selected backup file from Google Drive and restores validated
 * progress configuration and sessions into the live Sykodoc store.
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const googleToken = extractGoogleBearer(req);
  if (!googleToken) {
    return NextResponse.json({ error: 'Missing Google Drive access token.' }, { status: 401 });
  }

  const sykoUser = await resolveSykodocUser(req);
  if (!sykoUser) {
    return NextResponse.json({ error: 'Sykodoc session unauthorized.' }, { status: 401 });
  }

  const { fileId } = await context.params;
  const safeId = encodeURIComponent(fileId);

  const downloadRes = await fetch(`${DRIVE_FILES_URL}/${safeId}?alt=media`, {
    headers: { Authorization: `Bearer ${googleToken}` },
    cache: 'no-store',
  });

  if (!downloadRes.ok) {
    return NextResponse.json(
      { error: 'Failed to download backup from Google Drive.' },
      { status: downloadRes.status }
    );
  }

  let parsed: {
    app?: string;
    progressConfig?: { categories?: unknown };
    sessions?: unknown[];
  };
  try {
    parsed = (await downloadRes.json()) as typeof parsed;
  } catch {
    return NextResponse.json(
      { error: 'Backup file is not valid JSON.' },
      { status: 400 }
    );
  }

  if (parsed.app !== 'Sykodoc') {
    return NextResponse.json(
      { error: 'Selected file is not a valid Sykodoc backup.' },
      { status: 400 }
    );
  }

  let restoredCategories = 0;
  if (parsed.progressConfig?.categories) {
    const validCategories = sanitizeProgressCategories(
      parsed.progressConfig.categories
    );
    if (validCategories) {
      saveProgressConfig(validCategories);
      restoredCategories = validCategories.length;
    }
  }

  let restoredSessions = 0;
  if (Array.isArray(parsed.sessions)) {
    for (const item of parsed.sessions) {
      const s = item as Partial<InterviewSession> | null;
      if (
        s &&
        typeof s.token === 'string' &&
        typeof s.name === 'string' &&
        Array.isArray(s.messages) &&
        Array.isArray(s.fortschritt)
      ) {
        saveSession({
          token: s.token,
          userId: sykoUser.id,
          name: s.name.slice(0, 60),
          age: typeof s.age === 'number' ? s.age : 30,
          gender: typeof s.gender === 'string' ? s.gender.slice(0, 40) : '',
          interviewLang:
            typeof s.interviewLang === 'string' ? s.interviewLang : 'en',
          konfrontation:
            s.konfrontation === 'sanft' ||
            s.konfrontation === 'mittel' ||
            s.konfrontation === 'hart'
              ? s.konfrontation
              : 'mittel',
          forschungConsent: Boolean(s.forschungConsent),
          status:
            s.status === 'active' ||
            s.status === 'paused' ||
            s.status === 'completed'
              ? s.status
              : 'paused',
          snapshotPending: false,
          messages: s.messages,
          fortschritt: s.fortschritt,
          reportStatus:
            s.reportStatus === 'none' ||
            s.reportStatus === 'pending' ||
            s.reportStatus === 'ready' ||
            s.reportStatus === 'failed'
              ? s.reportStatus
              : 'none',
          reportContent:
            typeof s.reportContent === 'string' ? s.reportContent : null,
          reviewStatus:
            s.reviewStatus === 'wait' ||
            s.reviewStatus === 'ready' ||
            s.reviewStatus === 'sent'
              ? s.reviewStatus
              : 'wait',
          notifyEmail: typeof s.notifyEmail === 'string' ? s.notifyEmail : null,
          deletedAt: typeof s.deletedAt === 'string' ? s.deletedAt : null,
          createdAt:
            typeof s.createdAt === 'string'
              ? s.createdAt
              : new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        restoredSessions += 1;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    restoredSessions,
    restoredCategories,
  });
}

/**
 * DELETE /api/drive/backups/[fileId]
 * Permanently deletes a selected backup file from Google Drive after explicit
 * user confirmation in the UI.
 */
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const googleToken = extractGoogleBearer(req);
  if (!googleToken) {
    return NextResponse.json({ error: 'Missing Google Drive access token.' }, { status: 401 });
  }

  const { fileId } = await context.params;
  const safeId = encodeURIComponent(fileId);

  const deleteRes = await fetch(`${DRIVE_FILES_URL}/${safeId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${googleToken}` },
  });

  if (!deleteRes.ok && deleteRes.status !== 204) {
    const err = (await deleteRes.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    return NextResponse.json(
      { error: err.error?.message || 'Failed to delete backup from Google Drive.' },
      { status: deleteRes.status }
    );
  }

  return NextResponse.json({ ok: true, deletedId: fileId });
}
