import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/server/auth';
import { getProgressConfig } from '@/lib/server/progress-config';
import { listAllSessions, listUserSessions } from '@/lib/server/store';

const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';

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
  const proxyReq = {
    headers: clonedHeaders,
  } as NextRequest;
  return requireAuthUser(proxyReq);
}

/**
 * GET /api/drive/backups
 * Lists existing Sykodoc JSON backup files in the authenticated user's Google Drive.
 */
export async function GET(req: NextRequest) {
  const googleToken = extractGoogleBearer(req);
  if (!googleToken) {
    return NextResponse.json({ error: 'Missing Google Drive access token.' }, { status: 401 });
  }

  const query = encodeURIComponent(
    "name contains 'sykodoc-backup-' and mimeType = 'application/json' and trashed = false"
  );
  const fields = encodeURIComponent(
    'files(id,name,createdTime,modifiedTime,size,webViewLink)'
  );
  const orderBy = encodeURIComponent('modifiedTime desc');

  const res = await fetch(
    `${DRIVE_FILES_URL}?q=${query}&fields=${fields}&orderBy=${orderBy}&pageSize=25`,
    {
      headers: { Authorization: `Bearer ${googleToken}` },
      cache: 'no-store',
    }
  );

  const data = (await res.json().catch(() => ({}))) as {
    files?: Array<{
      id: string;
      name: string;
      createdTime?: string;
      modifiedTime?: string;
      size?: string;
      webViewLink?: string;
    }>;
    error?: { message?: string };
  };

  if (!res.ok) {
    return NextResponse.json(
      { error: data.error?.message || 'Failed to list Google Drive backups.' },
      { status: res.status }
    );
  }

  return NextResponse.json({ files: data.files ?? [] });
}

/**
 * POST /api/drive/backups
 * Creates a new JSON backup file in Google Drive (or overwrites a confirmed fileId)
 * containing real Sykodoc sessions, transcripts, reports, and progress-bar settings.
 */
export async function POST(req: NextRequest) {
  const googleToken = extractGoogleBearer(req);
  if (!googleToken) {
    return NextResponse.json({ error: 'Missing Google Drive access token.' }, { status: 401 });
  }

  const sykoUser = await resolveSykodocUser(req);
  if (!sykoUser) {
    return NextResponse.json({ error: 'Sykodoc session unauthorized.' }, { status: 401 });
  }

  let body: { scope?: 'user' | 'admin'; overwriteFileId?: string; label?: string } = {};
  try {
    body = (await req.json()) as {
      scope?: 'user' | 'admin';
      overwriteFileId?: string;
      label?: string;
    };
  } catch {
    body = {};
  }

  const isAdminScope = body.scope === 'admin';
  const sessions = isAdminScope
    ? listAllSessions()
    : listUserSessions(sykoUser.id);
  const progressConfig = getProgressConfig();

  const exportedAt = new Date().toISOString();
  const backupPayload = {
    schemaVersion: 1,
    app: 'Sykodoc',
    scope: isAdminScope ? 'admin' : 'user',
    exportedAt,
    exportedBy: {
      id: sykoUser.id,
      displayName: sykoUser.displayName,
      email: sykoUser.email,
    },
    progressConfig,
    sessions,
  };

  const jsonContent = JSON.stringify(backupPayload, null, 2);
  const fields = encodeURIComponent('id,name,createdTime,modifiedTime,size,webViewLink');

  // Overwrite existing backup file when explicitly confirmed by user
  if (typeof body.overwriteFileId === 'string' && body.overwriteFileId.trim().length > 0) {
    const fileId = encodeURIComponent(body.overwriteFileId.trim());
    const updateRes = await fetch(
      `${DRIVE_UPLOAD_URL}/${fileId}?uploadType=media&fields=${fields}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${googleToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: jsonContent,
      }
    );

    const updated = (await updateRes.json().catch(() => ({}))) as {
      id?: string;
      name?: string;
      error?: { message?: string };
    };

    if (!updateRes.ok) {
      return NextResponse.json(
        { error: updated.error?.message || 'Failed to update backup in Google Drive.' },
        { status: updateRes.status }
      );
    }

    return NextResponse.json({
      file: updated,
      sessionCount: sessions.length,
      exportedAt,
    });
  }

  // Create new timestamped backup via multipart upload
  const stamp = exportedAt.replace(/[:.]/g, '-').slice(0, 19);
  const safeSuffix =
    typeof body.label === 'string' && body.label.trim().length > 0
      ? `-${body.label
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]/g, '')
          .slice(0, 24)}`
      : '';
  const fileName = `sykodoc-backup-${isAdminScope ? 'admin-' : ''}${stamp}${safeSuffix}.json`;

  const boundary = `sykodoc_boundary_${Date.now()}`;
  const metadata = JSON.stringify({
    name: fileName,
    mimeType: 'application/json',
    description: `Sykodoc encrypted-in-transit backup (${sessions.length} session(s))`,
  });

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    jsonContent,
    `--${boundary}--`,
  ].join('\r\n');

  const uploadRes = await fetch(
    `${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=${fields}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${googleToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );

  const created = (await uploadRes.json().catch(() => ({}))) as {
    id?: string;
    name?: string;
    error?: { message?: string };
  };

  if (!uploadRes.ok) {
    return NextResponse.json(
      { error: created.error?.message || 'Failed to upload backup to Google Drive.' },
      { status: uploadRes.status }
    );
  }

  return NextResponse.json(
    {
      file: created,
      sessionCount: sessions.length,
      exportedAt,
    },
    { status: 201 }
  );
}
