import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/server/auth';
import {
  resetProgressConfig,
  sanitizeProgressCategories,
  saveProgressConfig,
} from '@/lib/server/progress-config';

export async function PUT(req: NextRequest) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { categories?: unknown };
  try {
    body = (await req.json()) as { categories?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const sanitized = sanitizeProgressCategories(body.categories);
  if (!sanitized) {
    return NextResponse.json(
      { error: 'Invalid categories configuration' },
      { status: 400 }
    );
  }

  const saved = saveProgressConfig(sanitized);
  return NextResponse.json(saved);
}

export async function DELETE(req: NextRequest) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const reset = resetProgressConfig();
  return NextResponse.json(reset);
}
