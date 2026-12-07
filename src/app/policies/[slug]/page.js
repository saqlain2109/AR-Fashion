import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import StoreHeader from '@/components/store/StoreHeader';
import StoreFooter from '@/components/store/StoreFooter';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { Shield, Truck, RotateCcw, Scale } from 'lucide-react';
import { DEFAULT_BRAND_NAME } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const [settings, policy] = await Promise.all([
    prisma.storeSettings.findUnique({ where: { id: 'default' } }).catch(() => null),
    prisma.policy.findUnique({ where: { slug: params.slug } }),
  ]);

  const brandName = settings?.businessName || DEFAULT_BRAND_NAME;

  if (!policy) return { title: `Policy | ${brandName}` };

  return {
    title: policy.title,
    description: `${policy.title} for ${brandName}.`,
    alternates: {
      canonical: `/policies/${encodeURIComponent(policy.slug)}`,
    },
  };
}

export default async function PolicyDetailPage({ params }) {
  const [settings, policy, allPolicies] = await Promise.all([
    prisma.storeSettings.findUnique({ where: { id: 'default' } }),
    prisma.policy.findUnique({ where: { slug: params.slug } }),
    prisma.policy.findMany({ orderBy: { title: 'asc' } }),
  ]);

  if (!policy) {
    notFound();
  }

  const brandName = settings?.businessName || DEFAULT_BRAND_NAME;
  const icons = {
    'privacy-policy': Shield,
    'shipping-policy': Truck,
    'return-policy': RotateCcw,
    'terms-conditions': Scale,
  };
  const Icon = icons[policy.slug] || Shield;

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <StoreHeader settings={settings} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#8A797F] font-medium mb-6">
          <Link href="/" className="hover:text-[#B01453] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#5C4D52] font-semibold">Policies</span>
          <span>/</span>
          <span className="text-[#B01453] font-semibold">{policy.title}</span>
        </div>

        {/* Policy Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {allPolicies.map((p) => (
            <Link
              key={p.slug}
              href={`/policies/${p.slug}`}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                p.slug === policy.slug
                  ? 'btn-berry'
                  : 'bg-white text-[#5C4D52] hover:bg-[#F7F1EE] border border-[#EDE2E5]'
              }`}
            >
              {p.title}
            </Link>
          ))}
        </div>

        {/* Content Card */}
        <article className="bg-white rounded-3xl border border-[#EDE2E5] p-8 sm:p-12 shadow-2xs space-y-6">
          <div className="border-b border-[#F3EAED] pb-5">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF2F6] text-[#B01453] border border-[#F9CEE0] flex items-center justify-center mb-4">
              <Icon size={22} />
            </div>
            <h1 className="font-serif-luxury text-3xl font-semibold text-[#22161A] tracking-tight">
              {policy.title}
            </h1>
            <p className="text-xs text-[#8A797F] mt-1">
              Last updated: {formatDate(policy.updatedAt)} &bull; {brandName}
            </p>
          </div>

          <div className="text-xs sm:text-sm leading-relaxed text-[#5C4D52] whitespace-pre-line space-y-4">
            {policy.content}
          </div>
        </article>
      </main>

      <StoreFooter settings={settings} />
    </div>
  );
}
