import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function GET(req, { params }) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }

    const { id } = params;

    // Allow lookup by ID or orderNumber
    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: {
        items: true,
        payments: { orderBy: { paidAt: 'desc' } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const { status, internalNotes, addPayment, removePaymentId } = body;

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true, payments: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updateData = {};

      if (status) {
        const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
        if (!validStatuses.includes(status)) {
          throw new Error(`Invalid status "${status}".`);
        }
        updateData.status = status;

        // If cancelling an order, restore variant stock
        if (status === 'CANCELLED' && existing.status !== 'CANCELLED') {
          for (const item of existing.items) {
            if (item.productId) {
              const variant = await tx.productVariant.findFirst({
                where: {
                  productId: item.productId,
                  colour: item.colour,
                  size: item.size,
                },
              });
              if (variant) {
                await tx.productVariant.update({
                  where: { id: variant.id },
                  data: { stock: variant.stock + item.quantity },
                });
              }
            }
          }
        }
      }

      if (internalNotes !== undefined) {
        updateData.internalNotes = internalNotes;
      }

      if (addPayment && addPayment.amount !== undefined) {
        const amt = parseFloat(addPayment.amount);
        if (isNaN(amt) || amt <= 0) {
          throw new Error('Payment amount must be greater than 0.');
        }
        await tx.orderPayment.create({
          data: {
            orderId: id,
            amount: amt,
            method: addPayment.method || 'UPI',
            reference: addPayment.reference?.trim() || null,
            note: addPayment.note?.trim() || null,
            paidAt: addPayment.paidAt ? new Date(addPayment.paidAt) : new Date(),
          },
        });
      }

      if (removePaymentId) {
        await tx.orderPayment.deleteMany({
          where: { id: removePaymentId, orderId: id },
        });
      }

      if (addPayment || removePaymentId) {
        const allPayments = await tx.orderPayment.findMany({
          where: { orderId: id },
          select: { amount: true },
        });
        const totalPaid = allPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        updateData.paidAmount = totalPaid;
        updateData.paymentStatus =
          totalPaid <= 0 ? 'UNPAID' : totalPaid >= existing.total ? 'PAID' : 'PARTIAL';
      }

      return await tx.order.update({
        where: { id },
        data: updateData,
        include: {
          items: true,
          payments: { orderBy: { paidAt: 'desc' } },
        },
      });
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update order' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    await prisma.order.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete order error:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete order' }, { status: 500 });
  }
}
