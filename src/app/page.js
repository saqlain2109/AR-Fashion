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
  Sparkles,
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

  const heroSideCats = categories.filter((c) => c.image).slice(0, 2);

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

  const marqueeItems = content?.marqueeItems
    ? content.marqueeItems.split('|').map((s) => s.trim()).filter(Boolean)
    : [
        'Handpicked Ethnic & Contemporary Silhouettes',
        'Free Local Delivery in Mumbra',
        'Direct WhatsApp Styling & Order Support',
        'Authentic Silks, Linens & Combed Cotton',
        '7-Day Easy Size Exchange',
      ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <StoreHeader categories={categories} settings={settings} content={content} />

      <main className="flex-1">
        {/* 1. Modern 2026 Full-Width Animated Bento Hero */}
        <section className="relative bg-gradient-to-br from-[#FCF9F7] via-[#FDF2F6] to-[#F7ECE6] border-b border-[#EDE2E5]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-7 lg:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6 space-y-4">
                <div className="animate-fade-up inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#E9DCC7] text-[#825B31] text-[11px] font-bold uppercase tracking-[0.2em] shadow-2xs">
                  <Sparkles size={12} className="text-[#B01453]" />
                  <span>{brandName} &bull; {content?.heroBadgeText || '2026 Collection'}</span>
                </div>

                <h1 className="animate-fade-up-1 font-serif-luxury text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight text-[#22161A] leading-[1.04]">
                  {content?.heroHeading || 'Crafted to drape with effortless grace'}
                </h1>

                <p className="animate-fade-up-2 text-sm sm:text-base text-[#5C4D52] leading-relaxed max-w-xl">
                  {content?.heroSubheading ||
                    'From handwoven Banarasi silks and embroidered kurtis to tailored festive ensembles, discover silhouettes made for celebrations and everyday elegance.'}
                </p>

                <div className="animate-fade-up-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <Link
                    href={content?.heroPrimaryBtnLink || '/shop'}
                    className="px-8 py-3.5 btn-berry font-bold rounded-full text-xs sm:text-sm flex items-center justify-center gap-2 group tracking-wide"
                  >
                    <span>{content?.heroPrimaryBtnText || 'Explore Collection'}</span>
                    <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    href={content?.heroSecondaryBtnLink || '#categories'}
                    className="px-7 py-3.5 bg-white hover:bg-[#F7F1EE] text-[#22161A] font-semibold rounded-full text-xs sm:text-sm border border-[#DFCFD4] transition-all text-center tracking-wide hover:border-[#C9A476]"
                  >
                    {content?.heroSecondaryBtnText || 'Browse Categories'}
                  </Link>
                </div>

                {/* Compact Boutique Highlights Grid */}
                <div className="pt-3 grid grid-cols-3 gap-2.5 sm:gap-3 border-t border-[#EDE2E5]">
                  <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-2.5 sm:p-3 border border-[#EDE2E5]">
                    <p className="font-serif-luxury font-bold text-base sm:text-lg text-[#B01453] leading-none">
                      {content?.heroHighlight1Title || 'Free'}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-[#5C4D52] font-medium mt-1">
                      {content?.heroHighlight1Sub || 'Delivery in Mumbra'}
                    </p>
                  </div>
                  <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-2.5 sm:p-3 border border-[#EDE2E5]">
                    <p className="font-serif-luxury font-bold text-base sm:text-lg text-[#22161A] leading-none">
                      {categories.length}+
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-[#5C4D52] font-medium mt-1">
                      {content?.heroHighlight2Sub || 'Curated Categories'}
                    </p>
                  </div>
                  <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-2.5 sm:p-3 border border-[#EDE2E5]">
                    <p className="font-serif-luxury font-bold text-base sm:text-lg text-[#9F723B] leading-none">
                      {content?.heroHighlight3Title || 'Direct'}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-[#5C4D52] font-medium mt-1">
                      {content?.heroHighlight3Sub || 'WhatsApp Styling'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right 2026 Bento Lookbook Grid */}
              <div className="lg:col-span-6">
                <div className="grid grid-cols-12 gap-3 sm:gap-4 items-stretch">
                  {/* Primary Editorial Showcase */}
                  <div
                    className={`${
                      heroSideCats.length >= 2 ? 'col-span-8' : 'col-span-12'
                    } relative rounded-3xl overflow-hidden border border-[#E9DCC7] bg-white shadow-xl shadow-[#24141B]/10 group min-h-[280px] sm:min-h-[360px] lg:h-[400px]`}
                  >
                    <StoreImage
                      src={
                        content?.heroImage ||
                        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80'
                      }
                      alt={`${brandName} showcase`}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#24141B]/55 via-transparent to-transparent pointer-events-none" />

                    {/* Floating Animated Badge */}
                    <Link
                      href="/shop?filter=new"
                      className="animate-float-slow flex items-center gap-2.5 absolute bottom-3.5 left-3.5 right-3.5 sm:right-auto bg-white/95 backdrop-blur-md border border-[#EDE2E5] rounded-2xl px-3.5 py-2.5 shadow-lg hover:border-[#B01453]/40 transition-colors"
                    >
                      <img
                        src={settings?.storeLogo || DEFAULT_LOGO_PATH}
                        alt={brandName}
                        className="w-9 h-9 rounded-full object-cover border border-[#E9DCC7] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-serif-luxury font-bold text-sm text-[#22161A] leading-tight truncate">
                          {content?.heroCardBadgeTitle || 'New Season Edit'}
                        </p>
                        <p className="text-[11px] text-[#B01453] font-semibold">
                          {content?.heroCardBadgeSub || 'Shop Latest Styles'} &rarr;
                        </p>
                      </div>
                    </Link>
                  </div>

                  {/* Secondary Category Peek Stack */}
                  {heroSideCats.length >= 2 && (
                    <div className="col-span-4 flex flex-col gap-3 sm:gap-4 lg:h-[400px]">
                      {heroSideCats.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/shop?category=${cat.slug}`}
                          className="relative flex-1 rounded-2xl overflow-hidden border border-[#E9DCC7] bg-white shadow-md group"
                        >
                          <StoreImage
                            src={cat.image}
                            alt={cat.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#24141B]/80 via-[#24141B]/15 to-transparent" />
                          <div className="absolute bottom-2.5 inset-x-2.5 text-white">
                            <p className="font-serif-luxury font-bold text-xs sm:text-sm leading-tight truncate">
                              {cat.name}
                            </p>
                            <span className="text-[10px] text-[#E9DCC7] font-medium">
                              Explore &rarr;
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Animated 2026 Editorial Marquee Strip */}
        <div className="bg-[#24141B] text-[#F7EDE2] py-2.5 overflow-hidden border-b border-[#3A232D]">
          <div className="animate-marquee flex items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.2em]">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span key={idx} className="flex items-center gap-8 shrink-0">
                <span>{item}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A476]" />
              </span>
            ))}
          </div>
        </div>

        {/* 3. Boutique Assurances Strip */}
        <section className="bg-white border-b border-[#EDE2E5] py-4">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FDF2F6] text-[#B01453] flex items-center justify-center shrink-0 border border-[#F9CEE0]">
                <PackageCheck size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-xs sm:text-sm font-bold text-[#22161A] truncate">
                  {content?.assurance1Title || 'Careful Dispatch'}
                </h3>
                <p className="text-[11px] text-[#8A797F] truncate">
                  {content?.assurance1Sub || 'Quality-checked before packing'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FBF8F3] text-[#9F723B] flex items-center justify-center shrink-0 border border-[#E9DCC7]">
                <MessageSquare size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-xs sm:text-sm font-bold text-[#22161A] truncate">
                  {content?.assurance2Title || 'WhatsApp Styling'}
                </h3>
                <p className="text-[11px] text-[#8A797F] truncate">
                  {content?.assurance2Sub || 'Direct sizing & order help'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FDF2F6] text-[#B01453] flex items-center justify-center shrink-0 border border-[#F9CEE0]">
                <ShieldCheck size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-xs sm:text-sm font-bold text-[#22161A] truncate">
                  {content?.assurance3Title || 'Authentic Fabrics'}
                </h3>
                <p className="text-[11px] text-[#8A797F] truncate">
                  {content?.assurance3Sub || 'Pure silks, linens & cotton'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FBF8F3] text-[#9F723B] flex items-center justify-center shrink-0 border border-[#E9DCC7]">
                <CheckCircle2 size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-xs sm:text-sm font-bold text-[#22161A] truncate">
                  {content?.assurance4Title || '7-Day Size Exchange'}
                </h3>
                <p className="text-[11px] text-[#8A797F] truncate">
                  {content?.assurance4Sub || 'Simple guided exchange'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Category Showcase Grid */}
        <section id="categories" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
                {content?.categoriesEyebrow || 'Curated Edit'}
              </span>
              <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#22161A] tracking-tight mt-0.5">
                {content?.categoriesTitle || 'Shop by Category'}
              </h2>
            </div>
            <Link
              href="/shop"
              className="flex items-center gap-1.5 text-xs font-bold text-[#B01453] hover:text-[#8E0E42] transition-colors"
            >
              <span>{content?.categoriesCtaText || 'View All Outfits'}</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group relative rounded-2xl overflow-hidden bg-white border border-[#EDE2E5] hover:border-[#C9A476] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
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

        {/* 5. Featured Collection */}
        {featuredProducts.length > 0 && (
          <section className="bg-white py-8 sm:py-10 border-y border-[#EDE2E5]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
                <div>
                  <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
                    {content?.featuredEyebrow || 'Signature Selection'}
                  </span>
                  <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#22161A] tracking-tight mt-0.5">
                    {content?.featuredTitle || 'Featured Pieces'}
                  </h2>
                </div>
                <Link
                  href="/shop?filter=featured"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#B01453] hover:text-[#8E0E42] transition-colors"
                >
                  <span>{content?.featuredCtaText || 'See All Featured'}</span>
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

        {/* 6. New Arrivals */}
        {newArrivals.length > 0 && (
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
              <div>
                <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
                  {content?.newArrivalsEyebrow || 'Just Arrived'}
                </span>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#22161A] tracking-tight mt-0.5">
                  {content?.newArrivalsTitle || 'Latest Additions'}
                </h2>
              </div>
              <Link
                href="/shop?filter=new"
                className="flex items-center gap-1.5 text-xs font-bold text-[#B01453] hover:text-[#8E0E42] transition-colors"
              >
                <span>{content?.newArrivalsCtaText || 'View All New Arrivals'}</span>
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

        {/* 7. Brand Story Section */}
        <section id="about" className="bg-[#F9F0F3] py-10 sm:py-12 border-t border-[#EDE2E5]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-4">
              <span className="text-[11px] font-bold text-[#9F723B] uppercase tracking-[0.2em]">
                {content?.brandStoryEyebrow || `The ${brandName} Story`}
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
