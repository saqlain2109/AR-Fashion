import { NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const result = await verifyAdminSession(req);

  if (!result.valid) {
    const response = NextResponse.json(
      {
        error:
          result.reason === 'session_replaced'
            ? 'Signed out because your account was logged in from another device.'
            : result.reason === 'timeout'
            ? 'Session expired due to 15 minutes of inactivity.'
            : 'Unauthorized',
        reason: result.reason,
      },
      { status: 401 }
    );
    response.cookies.set('ar_admin_token', '', {
      httpOnly: true,
      expires: new Date(0),
      path: '/',
    });
    return response;
  }

  return NextResponse.json({ success: true, user: result.user });
}
