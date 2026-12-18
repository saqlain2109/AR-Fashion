'use client';
import { useState, useRef } from 'react';
import { useCart } from '@/components/store/CartContext';
import StoreHeader from '@/components/store/StoreHeader';
import StoreFooter from '@/components/store/StoreFooter';
import { StorePageSkeleton } from '@/components/ui/Skeletons';
import { useRouter } from 'next/navigation';
import {
  Truck,
  MessageSquare,
  ShieldCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import Link from 'next/link';

export default function CheckoutPage() {
  const { cart, subtotal, totalCount, clearCart, settings, currencySymbol, isLoaded } = useCart();
  const router = useRouter();

  // Delivery Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('OTHER'); // 'MUMBRA' | 'OTHER'
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [errorMessage, setErrorMessage] = useState('');

  const isMumbra =
    deliveryArea === 'MUMBRA' ||
    /mumbra/i.test(deliveryAddress) ||
    postalCode.trim() === '400612';

  const freeThreshold = settings?.freeShippingThreshold ?? 2000;
  const hasFreeThreshold = freeThreshold !== null && freeThreshold !== undefined && Number(freeThreshold) > 0;
  const isFreeByThreshold = hasFreeThreshold && subtotal >= Number(freeThreshold);
  const isFreeShipping = isMumbra || isFreeByThreshold;
  const shippingCharge = isFreeShipping ? 0 : (settings?.shippingCharge ?? 100);
  const grandTotal = subtotal + shippingCharge;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    setErrorMessage('');

    if (cart.length === 0) {
      setErrorMessage('Your shopping bag is empty. Please add items before placing an order.');
      return;
    }

    if (!customerName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (!customerPhone.trim()) {
      setErrorMessage('Please enter your WhatsApp / mobile phone number.');
      return;
    }

    if (!deliveryAddress.trim()) {
      setErrorMessage('Please enter your full delivery address.');
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);

    try {
      const payload = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        city: isMumbra ? 'Mumbra' : '',
        isMumbra,
        postalCode: postalCode.trim() || null,
        notes: notes.trim() || null,
        items: cart.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          variantId: item.variantId,
          colour: item.colour,
          size: item.size,
          quantity: item.quantity,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to process order.');
      }

      clearCart();

      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, '_blank');
      }

      router.push(`/order-success/${data.order.orderNumber}?wa=${encodeURIComponent(data.whatsappUrl || '')}`);
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'An error occurred during order submission.');
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  if (!isLoaded) {
    return <StorePageSkeleton variant="detail" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <StoreHeader settings={settings} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6">
          <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
            WhatsApp Checkout
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#22161A] tracking-tight mt-1">
            Delivery &amp; Order Confirmation
          </h1>
          <p className="text-xs text-[#8A797F] mt-1">
            Enter your delivery details to place your order and connect directly on WhatsApp.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-2xl flex items-center gap-2.5">
            <AlertCircle size={18} className="text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EDE2E5] p-12 text-center space-y-3 max-w-md mx-auto my-8">
            <h3 className="font-serif-luxury font-bold text-[#22161A] text-xl">Your shopping bag is empty</h3>
            <p className="text-xs text-[#8A797F]">Please select your outfits before proceeding to checkout.</p>
            <Link
              href="/shop"
              className="inline-block px-6 py-3 btn-berry rounded-full text-xs font-bold"
            >
              Browse Collections
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Delivery Form */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl border border-[#EDE2E5] p-6 sm:p-8 shadow-2xs space-y-5">
                <h2 className="font-serif-luxury text-xl font-bold text-[#22161A] flex items-center gap-2 border-b border-[#F3EAED] pb-3">
                  <Truck size={19} className="text-[#B01453]" />
                  <span>Recipient &amp; Delivery Information</span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="font-semibold text-[#3A2B30]">
                      Full Name <span className="text-[#B01453]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ananya Sharma"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full p-3 bg-[#FCF9F7] border border-[#DFCFD4] rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/30 focus:border-[#B01453] text-[#22161A]"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="font-semibold text-[#3A2B30]">
                      WhatsApp / Mobile Number <span className="text-[#B01453]">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full p-3 bg-[#FCF9F7] border border-[#DFCFD4] rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/30 focus:border-[#B01453] text-[#22161A]"
                    />
                    <p className="text-[11px] text-[#8A797F]">
                      Order updates and dispatch tracking will be sent on this WhatsApp number.
                    </p>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="font-semibold text-[#3A2B30] block">
                      Delivery Area <span className="text-[#B01453]">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setDeliveryArea('MUMBRA')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isMumbra
                            ? 'bg-[#FDF2F6] border-[#B01453] text-[#B01453]'
                            : 'bg-[#FCF9F7] border-[#DFCFD4] text-[#3A2B30] hover:border-[#C9A476]'
                        }`}
                      >
                        <div className="font-bold text-xs">Mumbra (Local)</div>
                        <div className="text-[11px] opacity-80 mt-0.5">Free Delivery</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryArea('OTHER')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          !isMumbra
                            ? 'bg-[#FDF2F6] border-[#B01453] text-[#B01453]'
                            : 'bg-[#FCF9F7] border-[#DFCFD4] text-[#3A2B30] hover:border-[#C9A476]'
                        }`}
                      >
                        <div className="font-bold text-xs">Outside Mumbra</div>
                        <div className="text-[11px] opacity-80 mt-0.5">
                          {hasFreeThreshold
                            ? `${formatPrice(settings?.shippingCharge ?? 100, currencySymbol)} / Free over ${formatPrice(freeThreshold, currencySymbol)}`
                            : `Standard Fee: ${formatPrice(settings?.shippingCharge ?? 100, currencySymbol)}`}
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="font-semibold text-[#3A2B30]">
                      Full Delivery Address (House/Flat No, Street, Area, Landmark) <span className="text-[#B01453]">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="e.g. Flat 402, Sunshine Heights, MG Road, Near City Mall..."
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full p-3 bg-[#FCF9F7] border border-[#DFCFD4] rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/30 focus:border-[#B01453] text-[#22161A]"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="font-semibold text-[#3A2B30]">Postal / PIN Code (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. 400001"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full p-3 bg-[#FCF9F7] border border-[#DFCFD4] rounded-xl font-mono text-[#22161A]"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="font-semibold text-[#3A2B30]">Order Notes (Optional)</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Gift wrapping requested, call upon arrival..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-3 bg-[#FCF9F7] border border-[#DFCFD4] rounded-xl text-[#22161A]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Column */}
            <div className="bg-white rounded-3xl border border-[#EDE2E5] p-6 shadow-2xs space-y-5">
              <h3 className="font-serif-luxury font-bold text-[#22161A] text-xl border-b border-[#F3EAED] pb-3 flex items-center justify-between">
                <span>Order Summary</span>
                <span className="text-xs font-mono text-[#8A797F] font-normal">{totalCount} item(s)</span>
              </h3>

              <div className="max-h-56 overflow-y-auto space-y-2.5 divide-y divide-[#F3EAED] pr-1 scrollbar-thin text-xs">
                {cart.map((item) => (
                  <div key={item.id} className="pt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-[#F7F1EE] overflow-hidden border border-[#EDE2E5] shrink-0">
                        {item.productImage && (
                          <img
                            src={item.productImage}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#22161A] truncate max-w-[150px]">
                          {item.productName}
                        </p>
                        <p className="text-[10px] text-[#8A797F]">
                          {item.colour} &bull; {item.size} &bull; Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-[#22161A] shrink-0">
                      {formatPrice(item.unitPrice * item.quantity, currencySymbol)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#F3EAED] pt-3 space-y-2 text-xs text-[#5C4D52]">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-bold text-[#22161A]">{formatPrice(subtotal, currencySymbol)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge:</span>
                  <span className="font-bold text-[#22161A]">
                    {isFreeShipping ? (
                      <span className="text-[#9F723B] uppercase font-bold">
                        {isMumbra ? 'Free (Mumbra)' : `Free (Over ${formatPrice(freeThreshold, currencySymbol)})`}
                      </span>
                    ) : (
                      formatPrice(shippingCharge, currencySymbol)
                    )}
                  </span>
                </div>
                <div className="border-t border-[#F3EAED] pt-3 flex justify-between text-base font-bold text-[#22161A]">
                  <span>Total Payable:</span>
                  <span className="text-[#B01453] text-lg font-bold">{formatPrice(grandTotal, currencySymbol)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] active:bg-[#1da850] text-white font-bold text-xs sm:text-sm rounded-full shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer ${
                  submitting ? 'btn-processing' : ''
                }`}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Confirming Order...</span>
                  </>
                ) : (
                  <>
                    <MessageSquare size={18} />
                    <span>Confirm Order via WhatsApp</span>
                  </>
                )}
              </button>

              <div className="pt-2 text-[11px] text-[#8A797F] space-y-1.5 leading-relaxed">
                <p className="flex items-center gap-1.5 text-[#5C4D52]">
                  <CheckCircle2 size={13} className="text-[#9F723B] shrink-0" />
                  <span>Verified order created with tracking ID.</span>
                </p>
                <p className="flex items-center gap-1.5 text-[#5C4D52]">
                  <ShieldCheck size={13} className="text-[#9F723B] shrink-0" />
                  <span>Cash on Delivery available upon handover.</span>
                </p>
              </div>
            </div>
          </form>
        )}
      </main>

      <StoreFooter settings={settings} />
    </div>
  );
}
