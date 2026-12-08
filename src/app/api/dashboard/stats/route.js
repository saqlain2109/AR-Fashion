import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [
      totalProducts,
      activeProducts,
      totalCategories,
      pendingOrders,
      confirmedOrders,
      allOrders,
      productsWithVariants,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { status: 'PUBLISHED' } }),
      prisma.category.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.count({ where: { status: 'CONFIRMED' } }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),
      prisma.product.findMany({
        select: {
          id: true,
          variants: { select: { stock: true } },
        },
      }),
    ]);

    // Count products where total stock across all variants is 0
    let outOfStockProducts = 0;
    for (const p of productsWithVariants) {
      const sumStock = p.variants.reduce((s, v) => s + (v.stock || 0), 0);
      if (sumStock <= 0) {
        outOfStockProducts++;
      }
    }

    // Revenue & payment collection calculation from non-cancelled orders
    const activeOrdersForFinance = await prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
      },
      select: { total: true, paidAmount: true, paymentStatus: true, status: true },
    });
    const totalRevenue = activeOrdersForFinance
      .filter((o) => ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(o.status))
      .reduce((sum, o) => sum + (o.total || 0), 0);
    const totalCollected = activeOrdersForFinance.reduce((sum, o) => sum + (o.paidAmount || 0), 0);
    const totalPendingBalance = activeOrdersForFinance.reduce(
      (sum, o) => sum + Math.max(0, (o.total || 0) - (o.paidAmount || 0)),
      0
    );
    const partialPaidOrders = activeOrdersForFinance.filter((o) => o.paymentStatus === 'PARTIAL').length;

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts,
        activeProducts,
        outOfStockProducts,
        totalCategories,
        pendingOrders,
        confirmedOrders,
        totalRevenue,
        totalCollected,
        totalPendingBalance,
        partialPaidOrders,
        recentOrders: allOrders,
      },
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
  }
}
