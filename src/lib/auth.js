import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

const JWT_SECRET =
  process.env.JWT_SECRET || 'ar-fashion-house-super-secure-jwt-secret-key-2026';

export const SESSION_IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes inactivity timeout
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes freeze after 3 failed attempts
export const MAX_FAILED_ATTEMPTS = 3;

// In-memory IP rate limiting (protects against brute-force across unknown emails)
const loginAttempts = new Map();

export function checkRateLimit(ip, maxAttempts = 5, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const userAttempts = loginAttempts.get(ip) || [];
  const recentAttempts = userAttempts.filter((timestamp) => now - timestamp < windowMs);

  if (recentAttempts.length >= maxAttempts) {
    return false;
  }

  recentAttempts.push(now);
  loginAttempts.set(ip, recentAttempts);
  return true;
}

export function resetRateLimit(ip) {
  loginAttempts.delete(ip);
}

export function generateToken(user, sessionId) {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      sid: sessionId || user.activeSessionId || null,
    },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function hashPassword(plainPassword) {
  return await bcrypt.hash(plainPassword, 10);
}

export async function verifyPassword(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

export function extractTokenFromRequest(req) {
  try {
    const authHeader = req.headers.get ? req.headers.get('authorization') : req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    const cookieHeader = req.headers.get ? req.headers.get('cookie') : req.headers['cookie'];
    if (cookieHeader) {
      const cookies = Object.fromEntries(
        cookieHeader.split(';').map((c) => {
          const [k, ...v] = c.trim().split('=');
          return [k, decodeURIComponent(v.join('='))];
        })
      );
      return cookies['ar_admin_token'] || null;
    }
    return null;
  } catch {
    return null;
  }
}

export function getAuthUser(req) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}

/**
 * Full server-side session verification:
 * 1. Validates JWT signature & expiry
 * 2. Enforces single active session (sid === user.activeSessionId)
 * 3. Enforces 15-minute server-side inactivity timeout (lastActiveAt)
 */
export async function verifyAdminSession(req) {
  const payload = getAuthUser(req);
  if (!payload || !payload.id) {
    return { valid: false, reason: 'unauthorized' };
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      twoFactorEnabled: true,
      activeSessionId: true,
      lastActiveAt: true,
      lastLoginAt: true,
      lastLoginIp: true,
      createdAt: true,
    },
  });

  if (!user) {
    return { valid: false, reason: 'unauthorized' };
  }

  // Enforce single-session login: if another login replaced activeSessionId, reject this session
  if (!user.activeSessionId || !payload.sid || user.activeSessionId !== payload.sid) {
    return { valid: false, reason: 'session_replaced' };
  }

  // Enforce 15-minute inactivity timeout
  if (user.lastActiveAt) {
    const idleMs = Date.now() - new Date(user.lastActiveAt).getTime();
    if (idleMs > SESSION_IDLE_TIMEOUT_MS) {
      await prisma.user.update({
        where: { id: user.id },
        data: { activeSessionId: null },
      });
      return { valid: false, reason: 'timeout' };
    }
  }

  // Refresh lastActiveAt (throttled: only write if > 30s since last update)
  const shouldRefresh =
    !user.lastActiveAt || Date.now() - new Date(user.lastActiveAt).getTime() > 30_000;
  if (shouldRefresh) {
    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    });
  }

  return { valid: true, user };
}
