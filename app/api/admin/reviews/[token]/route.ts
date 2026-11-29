import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/server/auth';
import { getSessionByToken, saveSession, type ReviewStatus } from '@/lib/server/store';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { token } = await context.params;
  const session = getSessionByToken(token);
  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  let body: { status?: unknown };
  try {
    body = (await req.json()) as { status?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const allowed: ReviewStatus[] = ['wait', 'ready', 'sent'];
  if (typeof body.status !== 'string' || !allowed.includes(body.status as ReviewStatus)) {
    return NextResponse.json({ error: 'Invalid review status' }, { status: 400 });
  }

  session.reviewStatus = body.status as ReviewStatus;
  saveSession(session);

  return NextResponse.json({
    token: session.token,
    reviewStatus: session.reviewStatus,
  });
}
