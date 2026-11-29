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

  if (oauthError || !code || !state || !verifyOAuthState(state, 'google')) {
    return new NextResponse(
      renderOAuthPopupResultHtml({
        ok: false,
        provider: 'google',
        error: oauthError || 'Ungültiger OAuth-Status.',
      }),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = `${getAppBaseUrl(req)}/api/auth/oauth/google/callback`;

  if (!clientId || !clientSecret) {
    return new NextResponse(
      renderOAuthPopupResultHtml({
        ok: false,
        provider: 'google',
        error: 'Google OAuth ist serverseitig nicht konfiguriert.',
      }),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
    };

    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error || 'Token exchange failed');
    }

    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = (await userRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      given_name?: string;
    };

    if (!userRes.ok || !profile.sub) {
      throw new Error('Could not load Google profile');
    }

    const user = await authAdapter.upsertOAuthUser({
      provider: 'google',
      providerUserId: profile.sub,
      email: profile.email,
      displayName: profile.name || profile.given_name || 'Google User',
    });

    const ticket = issueOAuthExchangeTicket(user);
    return new NextResponse(
      renderOAuthPopupResultHtml({
        ok: true,
        provider: 'google',
        ticket,
      }),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  } catch {
    return new NextResponse(
      renderOAuthPopupResultHtml({
        ok: false,
        provider: 'google',
        error: 'Google-Anmeldung konnte nicht abgeschlossen werden.',
      }),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}
