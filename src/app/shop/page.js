import { prisma } from '@/lib/prisma';
import StoreHeader from '@/components/store/StoreHeader';
import StoreFooter from '@/components/store/StoreFooter';
import ShopCatalogClient from '@/components/store/ShopCatalogClient';
import Link from 'next/link';
import { DEFAULT_BRAND_NAME } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ searchParams }) {
  const categorySlug = searchParams?.category;
  const filterType = searchParams?.filter;
  let brandName = DEFAULT_BRAND_NAME;

  try {
    const settings = await prisma.storeSettings.findUnique({ where: { id: 'default' } });
    if (settings?.businessName) brandName = settings.businessName;
  } catch {
    // Fallback
  }

  let title = 'Shop All Collections';
  if (categorySlug) {
    const formatted = categorySlug
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
    title = `${formatted} Collection`;
  } else if (filterType === 'featured') {
    title = 'Featured Pieces';
  } else if (filterType === 'new') {
    title = 'New Arrivals';
  }

  return {
    title,
    description: `Browse ${title.toLowerCase()} at ${brandName}. Handcrafted sarees, kurtis, festive panjabis, and everyday apparel.`,
    alternates: {
      canonical: categorySlug ? `/shop?category=${encodeURIComponent(categorySlug)}` : '/shop',
    },
  };
}

export default async function ShopPage({ searchParams }) {
  const categorySlug = searchParams?.category;
  const searchQuery = searchParams?.search || '';
  const sort = searchParams?.sort || 'newest';
  const sizeFilter = searchParams?.size;
  const colourFilter = searchParams?.colour;
  const inStockOnly = searchParams?.inStock === 'true';
  const filterType = searchParams?.filter;

  const [settings, content, categories] = await Promise.all([
    prisma.storeSettings.findUnique({ where: { id: 'default' } }),
    prisma.websiteContent.findUnique({ where: { id: 'default' } }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    }),
  ]);

  const currencySymbol = settings?.currencySymbol || '₹';

  const where = {
    status: 'PUBLISHED',
  };

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (filterType === 'featured') {
    where.isFeatured = true;
  } else if (filterType === 'new') {
    where.isNewArrival = true;
  }

  if (searchQuery.trim()) {
    where.OR = [
      { name: { contains: searchQuery.trim() } },
      { description: { contains: searchQuery.trim() } },
      { sku: { contains: searchQuery.trim() } },
    ];
  }

  if (sizeFilter || colourFilter || inStockOnly) {
    const variantWhere = {};
    if (sizeFilter) variantWhere.size = sizeFilter;
    if (colourFilter) variantWhere.colour = colourFilter;
    if (inStockOnly) variantWhere.stock = { gt: 0 };
    where.variants = { some: variantWhere };
  }

  let orderBy = { createdAt: 'desc' };
  if (sort === 'price_asc') orderBy = { sellingPrice: 'asc' };
  else if (sort === 'price_desc') orderBy = { sellingPrice: 'desc' };
  else if (sort === 'oldest') orderBy = { createdAt: 'asc' };

  const [products, allVariants] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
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
        images: { select: { url: true, colour: true } },
      },
    }),
    prisma.productVariant.findMany({
      where: { product: { status: 'PUBLISHED' } },
      select: { size: true, colour: true, colourCode: true },
      distinct: ['size', 'colour'],
    }),
  ]);

  const availableSizes = [...new Set(allVariants.map((v) => v.size).filter(Boolean))];
  const availableColours = [...new Set(allVariants.map((v) => v.colour).filter(Boolean))];

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <StoreHeader categories={categories} settings={settings} content={content} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        {/* Breadcrumb & Title */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-xs text-[#8A797F] font-medium mb-1.5">
            <Link href="/" className="hover:text-[#B01453] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#5C4D52] font-semibold">Catalog</span>
            {categorySlug && (
              <>
                <span>/</span>
                <span className="text-[#B01453] font-semibold capitalize">
                  {categorySlug.replace(/-/g, ' ')}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#22161A] tracking-tight">
              {categorySlug
                ? categories.find((c) => c.slug === categorySlug)?.name || 'Collection'
                : filterType === 'featured'
                ? 'Featured Pieces'
                : filterType === 'new'
                ? 'New Arrivals'
                : 'All Collections'}
            </h1>
            <p className="text-xs text-[#8A797F]">
              Showing <strong className="text-[#22161A] font-bold">{products.length}</strong> style(s)
            </p>
          </div>
        </div>

        <ShopCatalogClient
          products={products}
          categories={categories}
          availableSizes={availableSizes}
          availableColours={availableColours}
          allVariants={allVariants}
          currencySymbol={currencySymbol}
          categorySlug={categorySlug}
          searchQuery={searchQuery}
          sort={sort}
          sizeFilter={sizeFilter}
          colourFilter={colourFilter}
          inStockOnly={inStockOnly}
          filterType={filterType}
        />
      </main>

      <StoreFooter settings={settings} />
    </div>
  );
}
