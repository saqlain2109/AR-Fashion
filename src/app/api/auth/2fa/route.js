import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';
import { getAuthUser, verifyPassword } from '@/lib/auth';
import { generateBase32Secret, verifyTOTP, buildOtpAuthUri } from '@/lib/totp';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { name: true, email: true, twoFactorEnabled: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      name: user.name,
      email: user.email,
      twoFactorEnabled: user.twoFactorEnabled,
    });
  } catch (error) {
    console.error('2FA GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch 2FA status' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action, secret, code, password } = body;

    const user = await prisma.user.findUnique({ where: { id: authUser.id } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (action === 'setup') {
      const newSecret = generateBase32Secret(20);
      const otpauthUri = buildOtpAuthUri(user.email, newSecret, 'Adaa Boutique');
      const qrCodeDataUrl = await QRCode.toDataURL(otpauthUri, {
        width: 240,
        margin: 2,
        color: { dark: '#22161A', light: '#FFFFFF' },
      });

      return NextResponse.json({
        success: true,
        secret: newSecret,
        qrCodeDataUrl,
        otpauthUri,
      });
    }

    if (action === 'verify') {
      if (!secret || !code) {
        return NextResponse.json(
          { error: 'Secret and 6-digit authenticator code are required.' },
          { status: 400 }
        );
      }

      const valid = verifyTOTP(secret, code);
      if (!valid) {
        return NextResponse.json(
          { error: 'Invalid 6-digit code. Please check Microsoft Authenticator and try again.' },
          { status: 400 }
        );
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          twoFactorEnabled: true,
          twoFactorSecret: secret,
        },
      });

      return NextResponse.json({
        success: true,
        twoFactorEnabled: true,
        message: 'Two-Factor Authentication enabled successfully!',
      });
    }

    if (action === 'disable') {
      if (!password) {
        return NextResponse.json(
          { error: 'Please enter your account password to disable 2FA.' },
          { status: 400 }
        );
      }

      const isMatch = await verifyPassword(password, user.password);
      if (!isMatch) {
        return NextResponse.json(
          { error: 'Incorrect password.' },
          { status: 401 }
        );
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          twoFactorEnabled: false,
          twoFactorSecret: null,
        },
      });

      return NextResponse.json({
        success: true,
        twoFactorEnabled: false,
        message: 'Two-Factor Authentication has been disabled.',
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('2FA POST error:', error);
    return NextResponse.json({ error: 'Failed to process 2FA request' }, { status: 500 });
  }
}
