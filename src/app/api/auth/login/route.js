import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, verifyPassword, generateToken } from '@/lib/auth';
import { verifyTOTP } from '@/lib/totp';

const JWT_SECRET =
  process.env.JWT_SECRET || 'ar-fashion-house-super-secure-jwt-secret-key-2026';

function issueLoginResponse(user) {
  const token = generateToken(user);

  const response = NextResponse.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  });

  response.cookies.set('ar_admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}

export async function POST(req) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait 15 minutes before trying again.' },
        { status: 429 }
      );
    }

    const { email, password, totpCode, tempToken } = await req.json();

    // Step 2: Verify 2FA code using short-lived tempToken
    if (tempToken) {
      if (!totpCode) {
        return NextResponse.json(
          { error: 'Please enter the 6-digit code from your Authenticator app.' },
          { status: 400 }
        );
      }

      let decoded;
      try {
        decoded = jwt.verify(tempToken, JWT_SECRET);
      } catch {
        return NextResponse.json(
          { error: '2FA session expired. Please sign in again.' },
          { status: 401 }
        );
      }

      if (decoded?.purpose !== '2fa_pending' || !decoded?.id) {
        return NextResponse.json({ error: 'Invalid 2FA session.' }, { status: 401 });
      }

      const user = await prisma.user.findUnique({ where: { id: decoded.id } });
      if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
        return NextResponse.json({ error: '2FA is not configured for this account.' }, { status: 400 });
      }

      const valid = verifyTOTP(user.twoFactorSecret, totpCode);
      if (!valid) {
        return NextResponse.json(
          { error: 'Invalid or expired authenticator code. Please try again.' },
          { status: 401 }
        );
      }

      return issueLoginResponse(user);
    }

    // Step 1: Email + Password verification
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const isMatch = await verifyPassword(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    // If 2FA is enabled, require TOTP verification before issuing session cookie
    if (user.twoFactorEnabled && user.twoFactorSecret) {
      if (totpCode) {
        const valid = verifyTOTP(user.twoFactorSecret, totpCode);
        if (!valid) {
          return NextResponse.json(
            { error: 'Invalid 6-digit authenticator code.' },
            { status: 401 }
          );
        }
        return issueLoginResponse(user);
      }

      const pendingToken = jwt.sign(
        { id: user.id, purpose: '2fa_pending' },
        JWT_SECRET,
        { expiresIn: '5m' }
      );

      return NextResponse.json({
        success: true,
        requires2FA: true,
        tempToken: pendingToken,
      });
    }

    return issueLoginResponse(user);
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An unexpected server error occurred during login.' },
      { status: 500 }
    );
  }
}
