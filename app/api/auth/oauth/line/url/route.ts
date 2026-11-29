import { NextRequest, NextResponse } from 'next/server';
import { getAppBaseUrl, issueOAuthState } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  const channelId = process.env.LINE_CHANNEL_ID?.trim();
  const channelSecret = process.env.LINE_CHANNEL_SECRET?.trim();
  const redirectUri = `${getAppBaseUrl(req)}/api/auth/oauth/line/callback`;

  if (!channelId || !channelSecret) {
    return NextResponse.json(
      {
        configured: false,
        provider: 'line',
        callbackUrl: redirectUri,
        requiredEnv: ['LINE_CHANNEL_ID', 'LINE_CHANNEL_SECRET'],
      },
      { status: 503 }
    );
  }

  const state = issueOAuthState('line');
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: channelId,
    redirect_uri: redirectUri,
    state,
    scope: 'profile openid email',
  });

  return NextResponse.json({
    configured: true,
    url: `https://access.line.me/oauth2/v2.1/authorize?${params.toString()}`,
  });
}
