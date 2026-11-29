import { NextRequest, NextResponse } from 'next/server';
import {
  authAdapter,
  getAppBaseUrl,
  issueOAuthExchangeTicket,
  renderOAuthPopupResultHtml,
  verifyOAuthState,
} from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const oauthError = searchParams.get('error');

  if (oauthError || !code || !state || !verifyOAuthState(state, 'line')) {
    return new NextResponse(
      renderOAuthPopupResultHtml({
        ok: false,
        provider: 'line',
        error: oauthError || 'Ungültiger LINE-OAuth-Status.',
      }),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const channelId = process.env.LINE_CHANNEL_ID?.trim();
  const channelSecret = process.env.LINE_CHANNEL_SECRET?.trim();
  const redirectUri = `${getAppBaseUrl(req)}/api/auth/oauth/line/callback`;

  if (!channelId || !channelSecret) {
    return new NextResponse(
      renderOAuthPopupResultHtml({
        ok: false,
        provider: 'line',
        error: 'LINE Login ist serverseitig nicht konfiguriert.',
      }),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  try {
    const tokenRes = await fetch('https://api.line.me/oauth2/v2.1/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: channelId,
        client_secret: channelSecret,
      }),
    });

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      id_token?: string;
      error?: string;
    };

    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error || 'LINE token exchange failed');
    }

    // Fetch LINE profile
    const profileRes = await fetch('https://api.line.me/v2/profile', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = (await profileRes.json()) as {
      userId?: string;
      displayName?: string;
    };

    if (!profileRes.ok || !profile.userId) {
      throw new Error('Could not load LINE profile');
    }

    // Optionally verify ID token with LINE to retrieve verified email if granted
    let email: string | undefined;
    if (tokenData.id_token) {
      try {
        const verifyRes = await fetch('https://api.line.me/oauth2/v2.1/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            id_token: tokenData.id_token,
            client_id: channelId,
          }),
        });
        if (verifyRes.ok) {
          const verified = (await verifyRes.json()) as { email?: string };
          if (verified.email) email = verified.email;
        }
      } catch {
        // Email scope is optional in LINE Login
      }
    }

    const user = await authAdapter.upsertOAuthUser({
      provider: 'line',
      providerUserId: profile.userId,
      email,
      displayName: profile.displayName || 'LINE User',
    });

    const ticket = issueOAuthExchangeTicket(user);
    return new NextResponse(
      renderOAuthPopupResultHtml({
        ok: true,
        provider: 'line',
        ticket,
      }),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  } catch {
    return new NextResponse(
      renderOAuthPopupResultHtml({
        ok: false,
        provider: 'line',
        error: 'LINE-Anmeldung konnte nicht abgeschlossen werden.',
      }),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}
