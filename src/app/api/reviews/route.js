import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const isAdmin = searchParams.get('admin') === 'true';
    const productId = searchParams.get('productId');

    if (isAdmin) {
      const authUser = getAuthUser(req);
      if (!authUser) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const reviews = await prisma.review.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            select: { id: true, name: true, slug: true, mainImage: true },
          },
        },
      });

      return NextResponse.json({ success: true, reviews });
    }

    if (!productId) {
      return NextResponse.json({ error: 'Product is required' }, { status: 400 });
    }

    const reviews = await prisma.review.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error('Fetch reviews error:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const productId = String(body.productId || '').trim();
    const name = String(body.name || '').trim();
    const comment = String(body.comment || '').trim();

    if (!productId) {
      return NextResponse.json({ error: 'Product is required' }, { status: 400 });
    }
    if (name.length < 2 || name.length > 60) {
      return NextResponse.json({ error: 'Please enter your name (2 to 60 letters).' }, { status: 400 });
    }
    if (comment.length < 3 || comment.length > 1000) {
      return NextResponse.json({ error: 'Please write a comment (3 to 1000 letters).' }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, status: true },
    });
    if (!product || product.status !== 'PUBLISHED') {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const review = await prisma.review.create({
      data: { productId, name, comment },
    });

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (error) {
    console.error('Create review error:', error);
    return NextResponse.json({ error: 'Failed to post review' }, { status: 500 });
  }
}
