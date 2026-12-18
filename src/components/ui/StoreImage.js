'use client';
import { FALLBACK_PRODUCT_IMAGE } from '@/lib/imageUtils';

export default function StoreImage({
  src,
  alt = '',
  className = '',
  priority = false,
  loading,
  ...props
}) {
  return (
    <img
      src={src || FALLBACK_PRODUCT_IMAGE}
      alt={alt}
      className={className}
      loading={loading || (priority ? 'eager' : 'lazy')}
      decoding="async"
      onError={(e) => {
        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
      }}
      {...props}
    />
  );
}
