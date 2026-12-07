import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminLayoutClient from '@/components/admin/AdminLayoutClient';

export const metadata = {
  title: 'Admin Dashboard | Adaa Boutique',
  description: 'Store Management Portal for Adaa Boutique',
};

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }) {
  const cookieStore = cookies();
  const token = cookieStore.get('ar_admin_token')?.value;

  // Verify auth on server
  const serverUser = token ? verifyToken(token) : null;

  // Fetch category count & store brand in parallel once on server
  let categoryCount = 0;
  let initialStoreBrand = { name: 'Adaa Boutique', logo: '/images/adaa-boutique-logo.jpg' };
  try {
    const [count, settings] = await Promise.all([
      prisma.category.count(),
      prisma.storeSettings.findUnique({
        where: { id: 'default' },
        select: { businessName: true, storeLogo: true },
      }),
    ]);
    categoryCount = count;
    if (settings?.businessName) {
      initialStoreBrand = {
        name: settings.businessName,
        logo: settings.storeLogo || '/images/adaa-boutique-logo.jpg',
      };
    }
  } catch (_) {}

  return (
    <AdminLayoutClient
      serverUser={serverUser}
      categoryCount={categoryCount}
      initialStoreBrand={initialStoreBrand}
    >
      {children}
    </AdminLayoutClient>
  );
}
