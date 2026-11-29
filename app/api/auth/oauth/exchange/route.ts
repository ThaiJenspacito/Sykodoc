import { NextRequest, NextResponse } from 'next/server';
import {
  consumeOAuthExchangeTicket,
  issueSessionToken,
} from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { ticket?: unknown };
    const ticket = typeof body.ticket === 'string' ? body.ticket.trim() : '';
    if (!ticket) {
      return NextResponse.json({ error: 'Missing ticket' }, { status: 400 });
    }

    const user = consumeOAuthExchangeTicket(ticket);
    if (!user) {
      return NextResponse.json(
        { error: 'OAuth-Ticket ungültig oder abgelaufen.' },
        { status: 401 }
      );
    }

    const { token, expiresAt } = issueSessionToken(user);
    return NextResponse.json({ user, token, expiresAt });
  } catch {
    return NextResponse.json(
      { error: 'OAuth-Sitzung konnte nicht abgeschlossen werden.' },
      { status: 500 }
    );
  }
}
