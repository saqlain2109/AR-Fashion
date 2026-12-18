import { prisma } from '@/lib/prisma';
import { getStoreSettings } from '@/lib/cache';
import StoreHeader from '@/components/store/StoreHeader';
import StoreFooter from '@/components/store/StoreFooter';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CheckCircle,
  ShoppingBag,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function OrderSuccessPage({ params, searchParams }) {
  const { orderNumber } = params;
  const waUrl = searchParams?.wa;

  const [settings, order] = await Promise.all([
    getStoreSettings(),
    prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    }),
  ]);

  if (!order) {
    notFound();
  }

  const currencySymbol = settings?.currencySymbol || '₹';

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <StoreHeader settings={settings} />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white rounded-3xl border border-[#EDE2E5] p-8 sm:p-10 shadow-sm space-y-8 text-center">
          <div className="w-16 h-16 rounded-full bg-[#FDF2F6] text-[#B01453] border border-[#F9CEE0] flex items-center justify-center mx-auto">
            <CheckCircle size={32} />
          </div>

          <div>
            <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-widest bg-[#FBF8F3] px-3 py-1 rounded-full border border-[#E9DCC7] inline-block">
              Order Recorded
            </span>
            <h1 className="font-serif-luxury text-3xl font-semibold text-[#22161A] tracking-tight mt-3">
              Thank You for Your Order
            </h1>
            <p className="text-xs sm:text-sm text-[#5C4D52] mt-1">
              Your order reference is{' '}
              <strong className="text-[#B01453] font-mono text-sm">{order.orderNumber}</strong>
            </p>
          </div>

          <div className="bg-[#FBF8F3] border border-[#E9DCC7] rounded-2xl p-6 space-y-3 text-left">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <MessageSquare size={20} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-[#22161A] text-sm">
                  Confirm Dispatch on WhatsApp
                </h3>
                <p className="text-xs text-[#5C4D52] mt-0.5">
                  Send your order summary directly to our boutique team for quick confirmation.
                </p>
              </div>
            </div>

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs rounded-full flex items-center justify-center gap-2 transition-colors"
              >
                <span>Send Order Summary on WhatsApp</span>
                <ArrowRight size={15} />
              </a>
            )}
          </div>

          <div className="bg-[#FCF9F7] rounded-2xl p-5 border border-[#EDE2E5] text-left text-xs space-y-3">
            <h4 className="font-bold text-[#8A797F] uppercase tracking-wider text-[11px] border-b border-[#EDE2E5] pb-2">
              Order Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#5C4D52]">
              <div>
                <span>Recipient:</span>{' '}
                <strong className="text-[#22161A]">{order.customerName}</strong>
              </div>
              <div>
                <span>Phone:</span>{' '}
                <strong className="text-[#22161A]">{order.customerPhone}</strong>
              </div>
              <div className="sm:col-span-2">
                <span>Address:</span>{' '}
                <strong className="text-[#22161A]">{order.deliveryAddress}</strong>
              </div>
              <div>
                <span>Date:</span>{' '}
                <strong className="text-[#22161A]">{formatDate(order.createdAt)}</strong>
              </div>
              <div>
                <span>Total Amount:</span>{' '}
                <strong className="text-[#B01453] font-bold text-sm">
                  {formatPrice(order.total ?? 0, currencySymbol)}
                </strong>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-7 py-3 btn-berry font-bold text-xs rounded-full"
            >
              <ShoppingBag size={15} />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </main>

      <StoreFooter settings={settings} />
    </div>
  );
}
