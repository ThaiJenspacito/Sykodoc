import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/server/auth';
import { softDeleteSession } from '@/lib/server/store';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const user = await requireAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { token } = await context.params;
  const deleted = softDeleteSession(token);
  if (!deleted) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  return NextResponse.json({
    token: deleted.token,
    deletedAt: deleted.deletedAt,
  });
}
