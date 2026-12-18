import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';

export const STORE_CACHE_TAG = 'store-data';

// Storefront data changes only from the admin panel, so cache it and
// invalidate with STORE_CACHE_TAG from the admin API routes.
export const getStoreSettings = unstable_cache(
  async () => {
    try {
      return await prisma.storeSettings.findUnique({ where: { id: 'default' } });
    } catch {
      return null;
    }
  },
  ['store-settings'],
  { tags: [STORE_CACHE_TAG], revalidate: 300 }
);

export const getWebsiteContent = unstable_cache(
  async () => {
    try {
      return await prisma.websiteContent.findUnique({ where: { id: 'default' } });
    } catch {
      return null;
    }
  },
  ['website-content'],
  { tags: [STORE_CACHE_TAG], revalidate: 300 }
);

export const getActiveCategories = unstable_cache(
  async () => {
    try {
      return await prisma.category.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        include: { _count: { select: { products: true } } },
      });
    } catch {
      return [];
    }
  },
  ['active-categories'],
  { tags: [STORE_CACHE_TAG], revalidate: 300 }
);

export const getHomeCategories = unstable_cache(
  async () => {
    try {
      return await prisma.category.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        select: {
          id: true,
          name: true,
          slug: true,
          image: true,
          _count: {
            select: { products: { where: { status: 'PUBLISHED' } } },
          },
        },
      });
    } catch {
      return [];
    }
  },
  ['home-categories'],
  { tags: [STORE_CACHE_TAG], revalidate: 300 }
);
