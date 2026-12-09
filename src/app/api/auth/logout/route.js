import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req) {
  try {
    const authUser = getAuthUser(req);
    if (authUser?.id) {
      await prisma.user.update({
        where: { id: authUser.id },
        data: { activeSessionId: null },
      });
    }
  } catch {
    // Ignore DB errors on logout
  }

  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.cookies.set('ar_admin_token', '', {
    httpOnly: true,
    expires: new Date(0),
    path: '/',
  });
  return response;
}
