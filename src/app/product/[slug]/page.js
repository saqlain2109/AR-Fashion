import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getStoreSettings, getWebsiteContent, getActiveCategories } from '@/lib/cache';
import StoreHeader from '@/components/store/StoreHeader';
import StoreFooter from '@/components/store/StoreFooter';
import ProductDetailClient from '@/components/store/ProductDetailClient';
import ProductReviews from '@/components/store/ProductReviews';
import StoreImage from '@/components/ui/StoreImage';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';
import { getSiteUrl, DEFAULT_BRAND_NAME } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const siteUrl = getSiteUrl();
  const [settings, product] = await Promise.all([
    getStoreSettings().catch(() => null),
    prisma.product.findUnique({
      where: { slug: params.slug },
      include: { category: true },
    }),
  ]);

  const brandName = settings?.businessName || DEFAULT_BRAND_NAME;

  if (!product || product.status !== 'PUBLISHED') {
    return { title: `Product Not Found | ${brandName}` };
  }

  const description =
    product.description?.slice(0, 155) ||
    `Shop ${product.name} from ${brandName} with doorstep delivery.`;
  const ogImages =
    product.mainImage && !product.mainImage.startsWith('data:')
      ? [{ url: product.mainImage, alt: product.name }]
      : [];

  return {
    title: product.name,
    description,
    alternates: {
      canonical: `/product/${encodeURIComponent(product.slug)}`,
    },
    openGraph: {
      title: `${product.name} | ${brandName}`,
      description,
      url: `${siteUrl}/product/${encodeURIComponent(product.slug)}`,
      type: 'website',
      images: ogImages,
    },
  };
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProductDetailPage({ params }) {
  const [settings, content, product, categories] = await Promise.all([
    getStoreSettings(),
    getWebsiteContent(),
    prisma.product.findUnique({
      where: { slug: params.slug },
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
        variants: { orderBy: { size: 'asc' } },
        reviews: { orderBy: { createdAt: 'desc' } },
      },
    }),
    getActiveCategories(),
  ]);

  if (!product || product.status !== 'PUBLISHED') {
    notFound();
  }

  const brandName = settings?.businessName || DEFAULT_BRAND_NAME;
  const currencySymbol = settings?.currencySymbol || '₹';
  const currencyCode = settings?.currency || 'INR';
  const siteUrl = getSiteUrl();

  const totalStock = product.variants?.reduce((s, v) => s + (v.stock || 0), 0) ?? 0;

  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      status: 'PUBLISHED',
      id: { not: product.id },
    },
    take: 4,
  });

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: product.mainImage && !product.mainImage.startsWith('data:') ? [product.mainImage] : undefined,
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/product/${encodeURIComponent(product.slug)}`,
      priceCurrency: currencyCode,
      price: product.sellingPrice,
      availability:
        totalStock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <StoreHeader categories={categories} settings={settings} content={content} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#8A797F] font-medium flex-wrap">
          <Link href="/" className="hover:text-[#B01453] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#B01453] transition-colors">
            Shop
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.category?.slug}`}
            className="hover:text-[#B01453] capitalize transition-colors"
          >
            {product.category?.name}
          </Link>
          <span>/</span>
          <span className="text-[#22161A] font-semibold truncate max-w-xs">{product.name}</span>
        </div>

        {/* Interactive Client PDP */}
        <ProductDetailClient product={product} settings={settings} />

        {/* Customer Reviews */}
        <ProductReviews productId={product.id} initialReviews={product.reviews || []} />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="border-t border-[#EDE2E5] pt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#22161A] tracking-tight">
                You May Also Like
              </h2>
              <Link
                href={`/shop?category=${product.category?.slug}`}
                className="text-xs text-[#B01453] hover:text-[#8E0E42] font-bold"
              >
                View Category &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="group bg-white rounded-2xl overflow-hidden border border-[#EDE2E5] hover:border-[#C9A476] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#F7F1EE]">
                    {p.mainImage && (
                      <StoreImage
                        src={p.mainImage}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                    <h3 className="font-serif-luxury font-bold text-[#22161A] text-sm sm:text-base line-clamp-1 group-hover:text-[#B01453] transition-colors">
                      {p.name}
                    </h3>
                    <p className="font-bold text-[#22161A] text-sm mt-2">
                      {formatPrice(p.sellingPrice, currencySymbol)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <StoreFooter settings={settings} />
    </div>
  );
}
