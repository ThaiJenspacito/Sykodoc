import { NextRequest, NextResponse } from 'next/server';
import { getAppBaseUrl, issueOAuthState } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = `${getAppBaseUrl(req)}/api/auth/oauth/google/callback`;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        configured: false,
        provider: 'google',
        callbackUrl: redirectUri,
        requiredEnv: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'],
      },
      { status: 503 }
    );
  }

  const state = issueOAuthState('google');
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });

  return NextResponse.json({
    configured: true,
    url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  });
}
