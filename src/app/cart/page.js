'use client';
import { useState, useRef } from 'react';
import { useCart } from '@/components/store/CartContext';
import { StorePageSkeleton } from '@/components/ui/Skeletons';
import StoreHeader from '@/components/store/StoreHeader';
import StoreFooter from '@/components/store/StoreFooter';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Truck, ShieldCheck, Loader2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCart, subtotal, totalCount, settings, currencySymbol, isLoaded } = useCart();
  const router = useRouter();
  const [goingToCheckout, setGoingToCheckout] = useState(false);
  const checkoutLockRef = useRef(false);

  const handleCheckout = () => {
    if (checkoutLockRef.current) return;
    checkoutLockRef.current = true;
    setGoingToCheckout(true);
    router.push('/checkout');
  };

  const freeThreshold = settings?.freeShippingThreshold || 2000;
  const isFreeDelivery = subtotal >= freeThreshold;
  const progressPercent = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  if (!isLoaded) {
    return <StorePageSkeleton variant="catalog" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <StoreHeader settings={settings} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-5">
          <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
            Your Selection
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#22161A] tracking-tight mt-0.5">
            Shopping Bag
          </h1>
          <p className="text-xs text-[#8A797F] mt-1">
            Review your selected pieces, sizes, and quantities before proceeding to checkout.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EDE2E5] p-10 text-center space-y-4 max-w-xl mx-auto my-6 shadow-2xs">
            <div className="w-16 h-16 rounded-full bg-[#FDF2F6] border border-[#F9CEE0] flex items-center justify-center text-[#B01453] mx-auto">
              <ShoppingBag size={26} />
            </div>
            <h3 className="font-serif-luxury font-bold text-[#22161A] text-xl">Your bag is empty</h3>
            <p className="text-xs text-[#8A797F]">
              Browse our ethnic and contemporary collections to pick your favourite styles.
            </p>
            <Link
              href="/shop"
              className="inline-flex px-7 py-3 btn-berry font-bold text-xs rounded-full"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Items Column */}
            <div className="lg:col-span-2 space-y-4">
              {/* Items Card */}
              <div className="bg-white rounded-3xl border border-[#EDE2E5] shadow-2xs divide-y divide-[#F3EAED] overflow-hidden">
                {cart.map((item) => (
                  <div key={item.id} className="p-4 sm:p-5 flex gap-4 items-center">
                    <div className="w-20 h-24 rounded-2xl overflow-hidden bg-[#F7F1EE] border border-[#EDE2E5] shrink-0">
                      {item.productImage ? (
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-[#8A797F]">
                          No Photo
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <Link
                        href={`/product/${item.productSlug || item.productId}`}
                        className="font-serif-luxury font-bold text-[#22161A] text-base hover:text-[#B01453] line-clamp-1 transition-colors"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-[#5C4D52]">
                        Colour: <strong className="text-[#22161A]">{item.colour}</strong> | Size:{' '}
                        <strong className="text-[#22161A]">{item.size}</strong>
                      </p>
                      <p className="text-[11px] font-mono text-[#8A797F]">SKU: {item.sku}</p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div className="flex items-center border border-[#EDE2E5] rounded-xl overflow-hidden bg-[#FCF9F7]">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="p-2 text-[#3A2B30] hover:bg-[#F7F1EE] disabled:opacity-30"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-[#22161A] font-mono">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.maxStock}
                            className="p-2 text-[#3A2B30] hover:bg-[#F7F1EE] disabled:opacity-30"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-base font-bold text-[#22161A]">
                            {formatPrice(item.unitPrice * item.quantity, currencySymbol)}
                          </span>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-1.5 text-[#8A797F] hover:text-rose-600 rounded-lg transition-colors"
                            title="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center text-xs pt-2">
                <Link
                  href="/shop"
                  className="font-bold text-[#B01453] hover:underline"
                >
                  &larr; Continue Shopping
                </Link>
                <button
                  onClick={clearCart}
                  className="text-[#8A797F] hover:text-rose-600 font-medium transition-colors"
                >
                  Clear Bag
                </button>
              </div>
            </div>

            {/* Order Summary Column */}
            <div className="bg-white rounded-3xl border border-[#EDE2E5] p-6 shadow-2xs space-y-5">
              <h3 className="font-serif-luxury font-bold text-[#22161A] text-xl border-b border-[#F3EAED] pb-3">
                Order Summary
              </h3>

              <div className="space-y-2.5 text-xs text-[#5C4D52]">
                <div className="flex justify-between">
                  <span>Bag Subtotal ({totalCount} items):</span>
                  <span className="font-bold text-[#22161A]">{formatPrice(subtotal, currencySymbol)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Delivery:</span>
                  <span className="font-bold text-[#9F723B]">
                    {isFreeDelivery
                      ? 'FREE'
                      : `${formatPrice(settings?.shippingCharge || 100, currencySymbol)}`}
                  </span>
                </div>
                <div className="border-t border-[#F3EAED] pt-3 flex justify-between text-base font-bold text-[#22161A]">
                  <span>Subtotal Amount:</span>
                  <span className="text-[#B01453] text-lg">{formatPrice(subtotal, currencySymbol)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={goingToCheckout}
                className={`w-full py-3.5 btn-berry font-bold text-xs sm:text-sm rounded-full flex items-center justify-center gap-2 cursor-pointer ${
                  goingToCheckout ? 'btn-processing' : ''
                }`}
              >
                {goingToCheckout ? (
                  <Loader2 size={16} className="btn-spinner" />
                ) : null}
                <span>{goingToCheckout ? 'Opening Checkout...' : 'Proceed to WhatsApp Checkout'}</span>
                {!goingToCheckout && <ArrowRight size={16} />}
              </button>

              <div className="pt-2 text-[11px] text-[#8A797F] space-y-1.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-[#9F723B] shrink-0" />
                  <span>Live inventory verification at checkout.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck size={14} className="text-[#9F723B] shrink-0" />
                  <span>Doorstep delivery &amp; Cash on Delivery available.</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <StoreFooter settings={settings} />
    </div>
  );
}
