import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import StoreHeader from '@/components/store/StoreHeader';
import StoreFooter from '@/components/store/StoreFooter';
import StoreImage from '@/components/ui/StoreImage';
import {
  ArrowRight,
  ShieldCheck,
  PackageCheck,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { getSiteUrl, DEFAULT_BRAND_NAME, DEFAULT_LOGO_PATH } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata() {
  const siteUrl = getSiteUrl();
  let brandName = DEFAULT_BRAND_NAME;
  let description =
    'Discover handwoven Banarasi silk sarees, embroidered kurtis, festive panjabis, and tailored everyday wear at Adaa Boutique.';

  try {
    const [settings, content] = await Promise.all([
      prisma.storeSettings.findUnique({ where: { id: 'default' } }),
      prisma.websiteContent.findUnique({ where: { id: 'default' } }),
    ]);
    if (settings?.businessName) brandName = settings.businessName;
    if (content?.heroSubheading) description = content.heroSubheading;
  } catch {
    // Fallback
  }

  return {
    title: `${brandName} | Handpicked Ethnic & Contemporary Clothing`,
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title: `${brandName} | Handpicked Ethnic & Contemporary Clothing`,
      description,
      url: siteUrl,
      type: 'website',
    },
  };
}

export default async function HomePage() {
  const [settings, content, categories, featuredProducts, newArrivals] = await Promise.all([
    prisma.storeSettings.findUnique({ where: { id: 'default' } }),
    prisma.websiteContent.findUnique({ where: { id: 'default' } }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        _count: { select: { products: { where: { status: 'PUBLISHED' } } } },
      },
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', isFeatured: true },
      take: 8,
      select: {
        id: true,
        name: true,
        slug: true,
        sellingPrice: true,
        originalPrice: true,
        isNewArrival: true,
        mainImage: true,
        category: { select: { name: true, slug: true } },
        variants: { select: { colourCode: true, stock: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', isNewArrival: true },
      take: 8,
      select: {
        id: true,
        name: true,
        slug: true,
        sellingPrice: true,
        originalPrice: true,
        mainImage: true,
        category: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const brandName = settings?.businessName || DEFAULT_BRAND_NAME;
  const currencySymbol = settings?.currencySymbol || '₹';
  const siteUrl = getSiteUrl();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    name: brandName,
    url: siteUrl,
    logo: `${siteUrl}${DEFAULT_LOGO_PATH}`,
    telephone: settings?.primaryPhone || '+917304396709',
    email: settings?.businessEmail || 'contact@adaaboutique.in',
    priceRange: '₹₹',
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <StoreHeader categories={categories} settings={settings} content={content} />

      <main className="flex-1">
        {/* 1. Modern Editorial Split Hero Section */}
        <section className="relative bg-gradient-to-br from-[#FCF9F7] via-[#FDF2F6] to-[#F9EFE8] border-b border-[#EDE2E5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#E9DCC7] text-[#825B31] text-[11px] font-bold uppercase tracking-[0.2em] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B01453]" />
                  <span>{brandName} &bull; Curated Boutique</span>
                </div>

                <h1 className="font-serif-luxury text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight text-[#22161A] leading-[1.06]">
                  {content?.heroHeading || 'Crafted to drape with effortless grace'}
                </h1>

                <p className="text-sm sm:text-base text-[#5C4D52] leading-relaxed max-w-xl">
                  {content?.heroSubheading ||
                    'From handwoven Banarasi silks and embroidered kurtis to tailored festive ensembles, discover silhouettes made for celebrations and everyday elegance.'}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <Link
                    href={content?.heroPrimaryBtnLink || '/shop'}
                    className="px-8 py-3.5 btn-berry font-bold rounded-full text-xs sm:text-sm flex items-center justify-center gap-2 group tracking-wide"
                  >
                    <span>{content?.heroPrimaryBtnText || 'Explore Collection'}</span>
                    <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    href={content?.heroSecondaryBtnLink || '#categories'}
                    className="px-7 py-3.5 bg-white hover:bg-[#F7F1EE] text-[#22161A] font-semibold rounded-full text-xs sm:text-sm border border-[#DFCFD4] transition-colors text-center tracking-wide"
                  >
                    {content?.heroSecondaryBtnText || 'Browse Categories'}
                  </Link>
                </div>

                {/* Quick Boutique Highlights */}
                <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5C4D52] font-medium border-t border-[#EDE2E5]/80">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9F723B]" />
                    Free Delivery in Mumbra
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9F723B]" />
                    Handpicked Fabrics
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9F723B]" />
                    Direct WhatsApp Support
                  </span>
                </div>
              </div>

              {/* Right Modern Layered Showcase */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-sm lg:max-w-none">
                  <div className="aspect-[4/4] sm:aspect-[4/4.3] lg:max-h-[440px] w-full rounded-[28px] overflow-hidden border border-[#E9DCC7] bg-white shadow-xl shadow-[#24141B]/10">
                    <StoreImage
                      src={
                        content?.heroImage ||
                        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80'
                      }
                      alt={`${brandName} showcase`}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  {/* Floating Lookbook Pill */}
                  <Link
                    href="/shop?filter=new"
                    className="hidden sm:flex items-center gap-3 absolute -bottom-4 -left-4 bg-white/95 backdrop-blur-md border border-[#EDE2E5] rounded-2xl px-4 py-3 shadow-lg hover:border-[#B01453]/40 transition-colors"
                  >
                    <img
                      src={settings?.storeLogo || DEFAULT_LOGO_PATH}
                      alt={brandName}
                      className="w-10 h-10 rounded-full object-cover border border-[#E9DCC7]"
                    />
                    <div>
                      <p className="font-serif-luxury font-bold text-sm text-[#22161A] leading-tight">
                        New Season Edit
                      </p>
                      <p className="text-[11px] text-[#B01453] font-semibold">
                        Shop Latest Styles &rarr;
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Boutique Assurances Strip */}
        <section className="bg-white border-b border-[#EDE2E5] py-5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FDF2F6] text-[#B01453] flex items-center justify-center shrink-0 border border-[#F9CEE0]">
                <PackageCheck size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-xs sm:text-sm font-bold text-[#22161A] truncate">
                  Careful Dispatch
                </h3>
                <p className="text-[11px] text-[#8A797F] truncate">
                  Quality-checked before packing
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FBF8F3] text-[#9F723B] flex items-center justify-center shrink-0 border border-[#E9DCC7]">
                <MessageSquare size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-xs sm:text-sm font-bold text-[#22161A] truncate">
                  WhatsApp Styling
                </h3>
                <p className="text-[11px] text-[#8A797F] truncate">
                  Direct sizing &amp; order help
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FDF2F6] text-[#B01453] flex items-center justify-center shrink-0 border border-[#F9CEE0]">
                <ShieldCheck size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-xs sm:text-sm font-bold text-[#22161A] truncate">
                  Authentic Fabrics
                </h3>
                <p className="text-[11px] text-[#8A797F] truncate">
                  Pure silks, linens &amp; cotton
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FBF8F3] text-[#9F723B] flex items-center justify-center shrink-0 border border-[#E9DCC7]">
                <CheckCircle2 size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-xs sm:text-sm font-bold text-[#22161A] truncate">
                  7-Day Size Exchange
                </h3>
                <p className="text-[11px] text-[#8A797F] truncate">
                  Simple guided exchange
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Category Showcase Grid */}
        <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
                Curated Edit
              </span>
              <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#22161A] tracking-tight mt-0.5">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="flex items-center gap-1.5 text-xs font-bold text-[#B01453] hover:text-[#8E0E42] transition-colors"
            >
              <span>View All Outfits</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group relative rounded-2xl overflow-hidden bg-white border border-[#EDE2E5] hover:border-[#C9A476] hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#F7F1EE] relative">
                  {cat.image ? (
                    <StoreImage
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#8A797F] text-xs font-semibold px-3 text-center">
                      {cat.name}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#24141B]/85 via-[#24141B]/20 to-transparent" />
                </div>

                <div className="absolute bottom-0 inset-x-0 p-3.5 text-white flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-serif-luxury font-bold text-sm sm:text-base leading-snug truncate">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-[#E9DCC7] font-medium mt-0.5">
                      {cat._count?.products || 0} Styles
                    </p>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center text-white group-hover:bg-[#B01453] transition-colors shrink-0">
                    <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Featured Collection */}
        {featuredProducts.length > 0 && (
          <section className="bg-white py-9 sm:py-12 border-y border-[#EDE2E5]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
                    Signature Selection
                  </span>
                  <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#22161A] tracking-tight mt-0.5">
                    Featured Pieces
                  </h2>
                </div>
                <Link
                  href="/shop?filter=featured"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#B01453] hover:text-[#8E0E42] transition-colors"
                >
                  <span>See All Featured</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {featuredProducts.map((prod) => {
                  const totalStock = prod.variants.reduce((s, v) => s + (v.stock || 0), 0);
                  const isOutOfStock = totalStock <= 0;
                  const uniqueColours = [...new Set(prod.variants.map((v) => v.colourCode || '#22161A'))].slice(0, 4);
                  const discountPct =
                    prod.originalPrice && prod.originalPrice > prod.sellingPrice
                      ? Math.round(((prod.originalPrice - prod.sellingPrice) / prod.originalPrice) * 100)
                      : 0;

                  return (
                    <Link
                      key={prod.id}
                      href={`/product/${prod.slug}`}
                      className="group bg-white rounded-2xl overflow-hidden border border-[#EDE2E5] hover:border-[#C9A476] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-[#F7F1EE] relative">
                        {prod.mainImage ? (
                          <StoreImage
                            src={prod.mainImage}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#8A797F] text-xs">
                            No Photo
                          </div>
                        )}

                        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                          {prod.isNewArrival && (
                            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-white/95 text-[#B01453] border border-[#EDE2E5]">
                              New
                            </span>
                          )}
                          {discountPct > 0 && !isOutOfStock && (
                            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#B01453] text-white">
                              {discountPct}% Off
                            </span>
                          )}
                          {isOutOfStock && (
                            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#24141B] text-white">
                              Sold Out
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-semibold text-[#9F723B] uppercase tracking-wider">
                            {prod.category?.name}
                          </span>
                          <h3 className="font-serif-luxury font-bold text-[#22161A] text-sm sm:text-base mt-0.5 line-clamp-2 leading-snug group-hover:text-[#B01453] transition-colors">
                            {prod.name}
                          </h3>

                          {uniqueColours.length > 0 && (
                            <div className="flex items-center gap-1.5 mt-1.5">
                              {uniqueColours.map((code, idx) => (
                                <span
                                  key={idx}
                                  className="w-2.5 h-2.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: code }}
                                />
                              ))}
                              {prod.variants.length > 4 && (
                                <span className="text-[10px] text-[#8A797F]">
                                  +{prod.variants.length - 4}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="pt-2 mt-2 border-t border-[#F3EAED] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="text-xs sm:text-base font-bold text-[#22161A]">
                              {formatPrice(prod.sellingPrice, currencySymbol)}
                            </span>
                            {prod.originalPrice && prod.originalPrice > prod.sellingPrice && (
                              <span className="text-[10px] sm:text-xs text-[#8A797F] line-through">
                                {formatPrice(prod.originalPrice, currencySymbol)}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] sm:text-[11px] font-semibold text-[#B01453] bg-[#FDF2F6] px-2.5 py-0.5 rounded-full group-hover:bg-[#B01453] group-hover:text-white transition-colors self-start sm:self-auto shrink-0">
                            View &rarr;
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 5. New Arrivals */}
        {newArrivals.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
                  Just Arrived
                </span>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#22161A] tracking-tight mt-0.5">
                  Latest Additions
                </h2>
              </div>
              <Link
                href="/shop?filter=new"
                className="flex items-center gap-1.5 text-xs font-bold text-[#B01453] hover:text-[#8E0E42] transition-colors"
              >
                <span>View All New Arrivals</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {newArrivals.map((prod) => {
                const discountPct =
                  prod.originalPrice && prod.originalPrice > prod.sellingPrice
                    ? Math.round(((prod.originalPrice - prod.sellingPrice) / prod.originalPrice) * 100)
                    : 0;

                return (
                  <Link
                    key={prod.id}
                    href={`/product/${prod.slug}`}
                    className="group bg-white rounded-2xl overflow-hidden border border-[#EDE2E5] hover:border-[#C9A476] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden bg-[#F7F1EE] relative">
                      {prod.mainImage && (
                        <StoreImage
                          src={prod.mainImage}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      {discountPct > 0 && (
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#B01453] text-white">
                          {discountPct}% Off
                        </span>
                      )}
                    </div>
                    <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-semibold text-[#9F723B] uppercase tracking-wider">
                          {prod.category?.name}
                        </span>
                        <h3 className="font-serif-luxury font-bold text-[#22161A] text-sm sm:text-base mt-0.5 line-clamp-2 leading-snug group-hover:text-[#B01453] transition-colors">
                          {prod.name}
                        </h3>
                      </div>
                      <div className="pt-2 mt-2 border-t border-[#F3EAED] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="text-xs sm:text-base font-bold text-[#22161A]">
                            {formatPrice(prod.sellingPrice, currencySymbol)}
                          </span>
                          {prod.originalPrice && prod.originalPrice > prod.sellingPrice && (
                            <span className="text-[10px] sm:text-xs text-[#8A797F] line-through">
                              {formatPrice(prod.originalPrice, currencySymbol)}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-semibold text-[#B01453] bg-[#FDF2F6] px-2.5 py-0.5 rounded-full group-hover:bg-[#B01453] group-hover:text-white transition-colors self-start sm:self-auto shrink-0">
                          View &rarr;
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* 6. Brand Story Section */}
        <section id="about" className="bg-[#F9F0F3] py-10 sm:py-14 border-t border-[#EDE2E5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-4">
              <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
                The {brandName} Story
              </span>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#22161A] tracking-tight leading-[1.12]">
                {content?.brandStoryTitle || 'Rooted in heritage weaves, tailored for today'}
              </h2>
              <p className="text-sm sm:text-base text-[#5C4D52] leading-relaxed">
                {content?.brandStoryText ||
                  `At ${brandName}, every silhouette is thoughtfully selected for breathable natural fabrics, balanced drape, and enduring hand-finishing. From intimate family gatherings to grand celebrations, we craft pieces you will reach for season after season.`}
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="px-7 py-3 btn-berry font-bold rounded-full text-xs tracking-wide"
                >
                  Explore the Boutique
                </Link>
                <Link
                  href="/policies/shipping-policy"
                  className="px-6 py-3 bg-white border border-[#DFCFD4] text-[#22161A] hover:bg-[#FCF9F7] rounded-full text-xs font-semibold transition-colors"
                >
                  Shipping &amp; Delivery
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-[16/10] sm:aspect-[4/3] rounded-3xl overflow-hidden border border-[#E9DCC7] shadow-lg bg-white">
                {content?.brandStoryImage ? (
                  <StoreImage
                    src={content.brandStoryImage}
                    alt={`${brandName} studio`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3 bg-[#FCF9F7]">
                    <img
                      src={settings?.storeLogo || DEFAULT_LOGO_PATH}
                      alt={brandName}
                      className="w-20 h-20 rounded-full object-cover border border-[#E9DCC7]"
                    />
                    <span className="font-serif-luxury text-[#22161A] font-bold text-xl">
                      {brandName}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <StoreFooter settings={settings} />
    </div>
  );
}
