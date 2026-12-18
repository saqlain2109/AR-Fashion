'use client';
import { useState, useRef } from 'react';
import { useCart } from './CartContext';
import { useRouter } from 'next/navigation';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import Portal from '@/components/ui/Portal';

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeFromCart, subtotal, totalCount, currencySymbol } =
    useCart();
  const router = useRouter();
  const [navigatingTo, setNavigatingTo] = useState(null);
  const navLockRef = useRef(false);

  const navigateTo = (path) => {
    if (navLockRef.current) return;
    navLockRef.current = true;
    setNavigatingTo(path);
    router.push(path);
    setTimeout(() => {
      navLockRef.current = false;
      setDrawerOpen(false);
    }, 250);
  };

  if (!drawerOpen) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-[9999] bg-[#24141B]/50 backdrop-blur-xs flex justify-end">
        <div className="bg-white text-[#22161A] w-full max-w-md h-full shadow-2xl border-l border-[#EDE2E5] flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#EDE2E5] flex items-center justify-between bg-[#FCF9F7]">
            <div className="flex items-center gap-2.5">
              <ShoppingBag size={18} className="text-[#B01453]" />
              <h3 className="font-serif-luxury font-bold text-[#22161A] text-lg">
                Shopping Bag ({totalCount})
              </h3>
            </div>
            <button
              onClick={() => setDrawerOpen(false)}
              className="p-1.5 rounded-lg text-[#8A797F] hover:text-[#22161A] hover:bg-[#F7F1EE] transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-[#FDF2F6] border border-[#F9CEE0] flex items-center justify-center text-[#B01453]">
                  <ShoppingBag size={26} />
                </div>
                <h4 className="font-serif-luxury font-bold text-[#22161A] text-lg">Your bag is empty</h4>
                <p className="text-xs text-[#8A797F] max-w-xs">
                  Explore our sarees, kurtis, and festive collections to add pieces to your bag.
                </p>
                <button
                  onClick={() => navigateTo('/shop')}
                  disabled={Boolean(navigatingTo)}
                  className={`px-6 py-2.5 btn-berry font-bold text-xs rounded-full cursor-pointer flex items-center gap-2 ${
                    navigatingTo ? 'btn-processing' : ''
                  }`}
                >
                  {navigatingTo ? <Loader2 size={14} className="btn-spinner" /> : null}
                  <span>Explore Catalog</span>
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border border-[#EDE2E5] bg-[#FCF9F7] flex gap-3"
                >
                  <div className="w-16 h-20 rounded-xl overflow-hidden bg-white border border-[#EDE2E5] shrink-0">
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
                        No Img
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#22161A] text-xs truncate leading-snug">
                      {item.productName}
                    </p>
                    <p className="text-[11px] text-[#8A797F] mt-0.5">
                      {item.colour} &bull; Size {item.size}
                    </p>
                    <p className="text-xs font-bold text-[#B01453] mt-1">
                      {formatPrice(item.unitPrice, currencySymbol)}
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-[#EDE2E5] rounded-lg overflow-hidden bg-white">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="px-2 py-0.5 text-[#3A2B30] hover:bg-[#F7F1EE] disabled:opacity-30 text-xs"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-[#22161A] font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="px-2 py-0.5 text-[#3A2B30] hover:bg-[#F7F1EE] disabled:opacity-30 text-xs"
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 text-[#8A797F] hover:text-rose-600 transition-colors"
                        title="Remove"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-[#EDE2E5] bg-[#FCF9F7] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5C4D52] font-medium">Estimated Subtotal:</span>
                <span className="text-base sm:text-lg font-bold text-[#22161A]">
                  {formatPrice(subtotal, currencySymbol)}
                </span>
              </div>
              <p className="text-[10px] text-[#8A797F]">
                Shipping charges calculated at checkout.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => navigateTo('/cart')}
                  disabled={Boolean(navigatingTo)}
                  className={`w-full py-2.5 border border-[#DFCFD4] bg-white text-[#22161A] hover:bg-[#F7F1EE] font-bold rounded-full text-xs transition-colors flex items-center justify-center gap-1.5 ${
                    navigatingTo === '/cart' ? 'btn-processing' : ''
                  }`}
                >
                  {navigatingTo === '/cart' && <Loader2 size={13} className="btn-spinner" />}
                  <span>View Bag</span>
                </button>
                <button
                  onClick={() => navigateTo('/checkout')}
                  disabled={Boolean(navigatingTo)}
                  className={`w-full py-2.5 btn-berry font-bold rounded-full text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                    navigatingTo === '/checkout' ? 'btn-processing' : ''
                  }`}
                >
                  {navigatingTo === '/checkout' && <Loader2 size={13} className="btn-spinner" />}
                  <span>Checkout</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
}
