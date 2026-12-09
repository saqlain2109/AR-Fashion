import { NextResponse } from 'next/server';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import {
  checkRateLimit,
  resetRateLimit,
  verifyPassword,
  generateToken,
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_DURATION_MS,
} from '@/lib/auth';
import { verifyTOTP } from '@/lib/totp';

const JWT_SECRET =
  process.env.JWT_SECRET || 'ar-fashion-house-super-secure-jwt-secret-key-2026';

function getClientIp(req) {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || '127.0.0.1';
}

async function completeLogin(user, ip) {
  const sessionId = crypto.randomUUID();
  const now = new Date();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      activeSessionId: sessionId,
      lastActiveAt: now,
      lastLoginAt: now,
      lastLoginIp: ip,
    },
  });

  resetRateLimit(ip);
  const token = generateToken(user, sessionId);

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
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 12, // 12 hours max (plus 15-min idle timeout)
  });

  return response;
}

async function recordFailedAttempt(user) {
  const nextAttempts = (user.failedLoginAttempts || 0) + 1;
  const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: nextAttempts,
      lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_DURATION_MS) : null,
    },
  });

  if (shouldLock) {
    return NextResponse.json(
      {
        error:
          'Account frozen for 15 minutes due to 3 consecutive failed login attempts.',
        locked: true,
      },
      { status: 429 }
    );
  }

  const remaining = MAX_FAILED_ATTEMPTS - nextAttempts;
  return NextResponse.json(
    {
      error: `Invalid credentials. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before 15-minute account freeze.`,
    },
    { status: 401 }
  );
}

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip, 6, 15 * 60 * 1000)) {
      return NextResponse.json(
        {
          error:
            'Too many login requests from your IP. Access temporarily frozen for 15 minutes.',
        },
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
        return NextResponse.json(
          { error: '2FA is not configured for this account.' },
          { status: 400 }
        );
      }

      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const minsLeft = Math.ceil(
          (new Date(user.lockedUntil).getTime() - Date.now()) / 60000
        );
        return NextResponse.json(
          {
            error: `Account is frozen due to failed attempts. Try again in ${minsLeft} minute${minsLeft === 1 ? '' : 's'}.`,
            locked: true,
          },
          { status: 429 }
        );
      }

      const valid = verifyTOTP(user.twoFactorSecret, totpCode);
      if (!valid) {
        return await recordFailedAttempt(user);
      }

      return await completeLogin(user, ip);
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

    // Check if account is currently frozen
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const minsLeft = Math.ceil(
        (new Date(user.lockedUntil).getTime() - Date.now()) / 60000
      );
      return NextResponse.json(
        {
          error: `Account is frozen for ${minsLeft} more minute${minsLeft === 1 ? '' : 's'} due to 3 failed attempts.`,
          locked: true,
        },
        { status: 429 }
      );
    }

    // Clear expired lock if time has passed
    if (user.lockedUntil && new Date(user.lockedUntil) <= new Date()) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
    }

    const isMatch = await verifyPassword(password, user.password);
    if (!isMatch) {
      return await recordFailedAttempt(user);
    }

    // If 2FA is enabled, require TOTP verification before issuing session cookie
    if (user.twoFactorEnabled && user.twoFactorSecret) {
      if (totpCode) {
        const valid = verifyTOTP(user.twoFactorSecret, totpCode);
        if (!valid) {
          return await recordFailedAttempt(user);
        }
        return await completeLogin(user, ip);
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

    return await completeLogin(user, ip);
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An unexpected server error occurred during login.' },
      { status: 500 }
    );
  }
}
