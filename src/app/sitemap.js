import { prisma } from '@/lib/prisma';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  try {
    const [categories, products, policies] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.product.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
      }),
      prisma.policy.findMany({
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const categoryRoutes = categories.map((cat) => ({
      url: `${baseUrl}/shop?category=${encodeURIComponent(cat.slug)}`,
      lastModified: cat.updatedAt || now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    const productRoutes = products.map((prod) => ({
      url: `${baseUrl}/product/${encodeURIComponent(prod.slug)}`,
      lastModified: prod.updatedAt || now,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    const policyRoutes = policies.map((pol) => ({
      url: `${baseUrl}/policies/${encodeURIComponent(pol.slug)}`,
      lastModified: pol.updatedAt || now,
      changeFrequency: 'monthly',
      priority: 0.4,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...policyRoutes];
  } catch {
    return staticRoutes;
  }
}
