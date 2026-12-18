'use client';
import { useState, useMemo, useRef } from 'react';
import { useCart } from './CartContext';
import {
  ShoppingBag,
  Check,
  Phone,
  Truck,
  ShieldCheck,
  RotateCcw,
  Minus,
  Plus,
  Camera,
  Loader2,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { FALLBACK_PRODUCT_IMAGE } from '@/lib/imageUtils';
import { DEFAULT_BRAND_NAME } from '@/lib/seo';

export default function ProductDetailClient({ product, settings }) {
  const { addToCart } = useCart();

  const rawImages = useMemo(() => {
    const list = (product.images || []).map((img) => ({
      url: typeof img === 'string' ? img : img.url,
      colour: typeof img === 'object' ? img.colour || '' : '',
    }));
    if (product.mainImage && !list.some((i) => i.url === product.mainImage)) {
      list.unshift({ url: product.mainImage, colour: '' });
    }
    return list.length > 0
      ? list
      : [{ url: FALLBACK_PRODUCT_IMAGE, colour: '' }];
  }, [product]);

  const availableColours = useMemo(() => {
    const map = new Map();
    (product.variants || []).forEach((v) => {
      if (!map.has(v.colour)) {
        const colourImg = rawImages.find(
          (img) => img.colour && img.colour.toLowerCase() === v.colour.toLowerCase()
        );
        map.set(v.colour, {
          name: v.colour,
          code: v.colourCode || '#22161A',
          imageUrl: colourImg ? colourImg.url : rawImages[0]?.url,
        });
      }
    });
    return Array.from(map.values());
  }, [product.variants, rawImages]);

  const [selectedColour, setSelectedColour] = useState(
    availableColours[0]?.name || ''
  );

  const displayedImages = useMemo(() => {
    if (!selectedColour) return rawImages.map((i) => i.url);
    const colourSpecific = rawImages.filter(
      (img) => img.colour && img.colour.toLowerCase() === selectedColour.toLowerCase()
    );
    if (colourSpecific.length > 0) {
      const general = rawImages.filter((img) => !img.colour);
      return [...colourSpecific, ...general].map((i) => i.url);
    }
    return rawImages.map((i) => i.url);
  }, [rawImages, selectedColour]);

  const [activeImage, setActiveImage] = useState(
    displayedImages[0] || rawImages[0]?.url
  );

  const sizesForColour = useMemo(() => {
    return (product.variants || []).filter((v) => v.colour === selectedColour);
  }, [product.variants, selectedColour]);

  const [selectedVariantId, setSelectedVariantId] = useState(
    sizesForColour[0]?.id || ''
  );

  const [quantity, setQuantity] = useState(1);
  const [cartState, setCartState] = useState('idle'); // 'idle' | 'adding' | 'added'
  const cartLockRef = useRef(false);

  const handleColourChange = (colourObj) => {
    setSelectedColour(colourObj.name);

    const matchImg = rawImages.find(
      (img) => img.colour && img.colour.toLowerCase() === colourObj.name.toLowerCase()
    );

    if (matchImg) {
      setActiveImage(matchImg.url);
    } else if (colourObj.imageUrl) {
      setActiveImage(colourObj.imageUrl);
    }

    const availableVariants = (product.variants || []).filter((v) => v.colour === colourObj.name);
    if (availableVariants.length > 0) {
      const inStockOne = availableVariants.find((v) => v.stock > 0) || availableVariants[0];
      setSelectedVariantId(inStockOne.id);
      setQuantity(1);
    }
  };

  const activeVariant = useMemo(() => {
    return (
      (product.variants || []).find((v) => v.id === selectedVariantId) ||
      sizesForColour[0] ||
      null
    );
  }, [product.variants, selectedVariantId, sizesForColour]);

  const effectivePrice =
    activeVariant?.price !== null && activeVariant?.price !== undefined
      ? activeVariant.price
      : product.sellingPrice;

  const isOutOfStock = !activeVariant || activeVariant.stock <= 0;
  const maxStock = activeVariant?.stock || 0;

  const handleAddToCart = () => {
    if (cartLockRef.current || isOutOfStock || !activeVariant) return;
    cartLockRef.current = true;
    setCartState('adding');
    const variant = activeVariant;
    const qty = quantity;
    // Short spinner gives clear feedback and blocks double clicks
    setTimeout(() => {
      addToCart(product, variant, qty);
      setCartState('added');
      setTimeout(() => {
        cartLockRef.current = false;
        setCartState('idle');
      }, 1400);
    }, 250);
  };

  const brandName = settings?.businessName || DEFAULT_BRAND_NAME;
  const currencySymbol = settings?.currencySymbol || '₹';
  const waPhone = settings?.primaryPhone || '+917304396709';
  const cleanPhone = waPhone.replace(/[^0-9]/g, '');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
      {/* 1. Gallery */}
      <div className="space-y-4">
        <div className="aspect-[3/4] w-full rounded-3xl overflow-hidden bg-[#F7F1EE] border border-[#EDE2E5] shadow-md relative group">
          <img
            key={activeImage}
            src={activeImage}
            alt={`${product.name} in ${selectedColour}`}
            loading="eager"
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            className="w-full h-full object-cover transition-all duration-500 animate-fade-in group-hover:scale-105"
          />

          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md text-[#22161A] text-xs font-semibold px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-md border border-[#EDE2E5]">
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
              style={{
                backgroundColor:
                  availableColours.find((c) => c.name === selectedColour)?.code || '#22161A',
              }}
            />
            <span className="font-bold">{selectedColour}</span>
            {displayedImages.length > 1 && (
              <span className="text-[10px] text-[#8A797F] border-l border-[#EDE2E5] pl-2">
                {displayedImages.length} photos
              </span>
            )}
          </div>

          <div className="absolute top-4 left-4 flex flex-col gap-1.5">
            {product.isNewArrival && (
              <span className="bg-white/95 text-[#B01453] border border-[#EDE2E5] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
                New Arrival
              </span>
            )}
            {isOutOfStock && (
              <span className="bg-[#24141B] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
                Out of Stock
              </span>
            )}
          </div>
        </div>

        {displayedImages.length > 1 ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#8A797F] px-1">
              <span className="flex items-center gap-1.5">
                <Camera size={13} className="text-[#9F723B]" />
                <span>Views in {selectedColour}</span>
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {displayedImages.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-24 rounded-2xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImage === img
                      ? 'border-[#B01453] ring-2 ring-[#B01453]/20 scale-105 shadow-sm'
                      : 'border-[#EDE2E5] opacity-75 hover:opacity-100 hover:border-[#C9A476]'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* 2. Details & Variant Selectors */}
      <div className="space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#EDE2E5] shadow-xs">
        <div>
          <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-widest bg-[#FBF8F3] px-3 py-1 rounded-full border border-[#E9DCC7] inline-block">
            {product.category?.name || 'Boutique Collection'}
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#22161A] tracking-tight mt-3 leading-snug">
            {product.name}
          </h1>
          <p className="text-xs font-mono text-[#8A797F] mt-1.5">
            SKU: <strong className="text-[#3A2B30]">{activeVariant?.sku || product.sku}</strong>
          </p>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-3 pb-4 border-b border-[#F3EAED]">
          <span className="text-3xl sm:text-4xl font-bold text-[#22161A]">
            {formatPrice(effectivePrice, currencySymbol)}
          </span>
          {product.originalPrice && product.originalPrice > effectivePrice && (
            <>
              <span className="text-lg text-[#8A797F] line-through">
                {formatPrice(product.originalPrice, currencySymbol)}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FDF2F6] text-[#B01453] border border-[#F9CEE0]">
                Save {formatPrice(product.originalPrice - effectivePrice, currencySymbol)}
              </span>
            </>
          )}
        </div>

        {/* Colour Selector */}
        {availableColours.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#3A2B30]">
              <span>
                Colour: <strong className="text-[#B01453]">{selectedColour}</strong>
              </span>
              <span className="text-[#8A797F] font-normal">
                {availableColours.length} shade(s)
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {availableColours.map((c) => {
                const isSelected = selectedColour === c.name;
                const colourStock = (product.variants || [])
                  .filter((v) => v.colour === c.name)
                  .reduce((sum, v) => sum + v.stock, 0);

                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleColourChange(c)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#B01453] bg-[#FDF2F6] text-[#B01453] font-bold'
                        : 'border-[#EDE2E5] hover:border-[#C9A476] text-[#3A2B30] bg-white'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: c.code }}
                    />
                    <span className="text-xs">{c.name}</span>
                    {colourStock <= 0 ? (
                      <span className="text-[10px] text-rose-600 font-bold">(Sold Out)</span>
                    ) : isSelected ? (
                      <Check size={13} className="text-[#B01453]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size Selector */}
        {sizesForColour.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#3A2B30]">
              <span>Select Size:</span>
              {activeVariant && (
                <span className="text-[#8A797F] font-medium">
                  {activeVariant.stock > 0 ? (
                    <span className="text-[#9F723B] font-bold">
                      {activeVariant.stock <= 5
                        ? `Only ${activeVariant.stock} left`
                        : `In Stock (${activeVariant.stock} available)`}
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold">Out of stock in this size</span>
                  )}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {sizesForColour.map((v) => {
                const isSelected = selectedVariantId === v.id;
                const outOfStock = v.stock <= 0;

                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      setQuantity(1);
                    }}
                    className={`py-3 px-2 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                      isSelected
                        ? 'bg-[#B01453] border-[#B01453] text-white font-bold shadow-sm'
                        : outOfStock
                        ? 'border-[#F3EAED] bg-[#FCF9F7] text-[#B8A8AE] cursor-not-allowed line-through'
                        : 'border-[#EDE2E5] bg-white hover:border-[#C9A476] text-[#22161A] font-semibold'
                    }`}
                  >
                    <span className="text-xs font-mono">{v.size}</span>
                    {v.price && v.price !== product.sellingPrice && (
                      <span
                        className={`text-[10px] ${
                          isSelected ? 'text-white/90' : 'text-[#8A797F]'
                        }`}
                      >
                        {formatPrice(v.price, currencySymbol)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quantity */}
        <div className="space-y-2 pt-2">
          <label className="text-xs font-semibold text-[#3A2B30] block">Quantity:</label>
          <div className="flex items-center gap-4">
            <div className="flex items-center border border-[#EDE2E5] rounded-2xl overflow-hidden bg-[#FCF9F7]">
              <button
                type="button"
                disabled={quantity <= 1 || isOutOfStock}
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2.5 hover:bg-[#F7F1EE] text-[#3A2B30] disabled:opacity-40 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span className="w-12 text-center text-sm font-bold text-[#22161A] font-mono">
                {quantity}
              </span>
              <button
                type="button"
                disabled={quantity >= maxStock || isOutOfStock}
                onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                className="p-2.5 hover:bg-[#F7F1EE] text-[#3A2B30] disabled:opacity-40 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>
            <div className="text-xs text-[#5C4D52]">
              Total: <strong className="text-[#22161A] font-bold text-sm">{formatPrice(effectivePrice * quantity, currencySymbol)}</strong>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-3">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock || cartState !== 'idle'}
            className={`w-full py-4 rounded-full font-bold text-xs sm:text-sm tracking-wide transition-all flex items-center justify-center gap-2.5 ${
              isOutOfStock
                ? 'bg-[#EDE2E5] text-[#8A797F] cursor-not-allowed'
                : cartState === 'added'
                ? 'bg-[#059669] text-white cursor-pointer'
                : 'btn-berry cursor-pointer active:scale-[0.99]'
            } ${cartState === 'adding' ? 'btn-processing' : ''}`}
          >
            {cartState === 'adding' ? (
              <Loader2 size={18} className="btn-spinner" />
            ) : cartState === 'added' ? (
              <Check size={18} />
            ) : (
              <ShoppingBag size={18} />
            )}
            <span>
              {isOutOfStock
                ? 'Sold Out in this Combination'
                : cartState === 'adding'
                ? 'Adding to Bag...'
                : cartState === 'added'
                ? 'Added to Shopping Bag'
                : 'Add to Shopping Bag'}
            </span>
          </button>

          <a
            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
              `Hello ${brandName}, I want to inquire about "${product.name}" in Colour: ${selectedColour}, Size: ${activeVariant?.size || 'Standard'}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 rounded-full font-bold text-xs bg-[#FBF8F3] hover:bg-[#F5EFE4] text-[#583E27] border border-[#E9DCC7] flex items-center justify-center gap-2 transition-all"
          >
            <Phone size={15} className="text-[#9F723B]" />
            <span>Ask on WhatsApp about this piece</span>
          </a>
        </div>

        {/* Guarantees */}
        <div className="pt-4 border-t border-[#F3EAED] grid grid-cols-2 gap-3 text-xs text-[#5C4D52]">
          <div className="flex items-center gap-2">
            <Truck size={16} className="text-[#9F723B] shrink-0" />
            <span>Doorstep Delivery</span>
          </div>
          <div className="flex items-center gap-2">
            <RotateCcw size={16} className="text-[#9F723B] shrink-0" />
            <span>7-Day Easy Size Exchange</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-[#9F723B] shrink-0" />
            <span>Quality-Checked Fabrics</span>
          </div>
        </div>

        {/* Description */}
        <div className="pt-4 border-t border-[#F3EAED] space-y-2">
          <h3 className="font-bold text-[#22161A] text-sm">Details &amp; Fabric Care</h3>
          <p className="text-xs text-[#5C4D52] leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>
      </div>
    </div>
  );
}
