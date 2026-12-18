import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const DEFAULT_MARQUEE =
  'Handpicked Ethnic & Contemporary Silhouettes|Free Local Delivery in Mumbra|Direct WhatsApp Styling & Order Support|Authentic Silks, Linens & Combed Cotton|7-Day Easy Size Exchange';

export async function GET() {
  try {
    let content = await prisma.websiteContent.findUnique({ where: { id: 'default' } });
    if (!content) {
      content = await prisma.websiteContent.create({
        data: {
          id: 'default',
          heroBadgeText: '2026 Collection',
          heroHeading: 'Crafted to drape with effortless grace',
          heroSubheading:
            'From handwoven Banarasi silks and embroidered kurtis to tailored festive ensembles, discover silhouettes made for celebrations and everyday elegance.',
          heroImage:
            'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80',
          heroPrimaryBtnText: 'Explore Collection',
          heroPrimaryBtnLink: '/shop',
          heroSecondaryBtnText: 'Browse Categories',
          heroSecondaryBtnLink: '#categories',
          heroHighlight1Title: 'Free',
          heroHighlight1Sub: 'Delivery in Mumbra',
          heroHighlight2Sub: 'Curated Categories',
          heroHighlight3Title: 'Direct',
          heroHighlight3Sub: 'WhatsApp Styling',
          heroCardBadgeTitle: 'New Season Edit',
          heroCardBadgeSub: 'Shop Latest Styles',
          announcementBar: 'Handcrafted Sarees, Kurtis & Festive Wear • Direct WhatsApp Ordering',
          marqueeItems: DEFAULT_MARQUEE,
          assurance1Title: 'Careful Dispatch',
          assurance1Sub: 'Quality-checked before packing',
          assurance2Title: 'WhatsApp Styling',
          assurance2Sub: 'Direct sizing & order help',
          assurance3Title: 'Authentic Fabrics',
          assurance3Sub: 'Pure silks, linens & cotton',
          assurance4Title: '7-Day Size Exchange',
          assurance4Sub: 'Simple guided exchange',
          categoriesEyebrow: 'Curated Edit',
          categoriesTitle: 'Shop by Category',
          categoriesCtaText: 'View All Outfits',
          featuredEyebrow: 'Signature Selection',
          featuredTitle: 'Featured Pieces',
          featuredCtaText: 'See All Featured',
          newArrivalsEyebrow: 'Just Arrived',
          newArrivalsTitle: 'Latest Additions',
          newArrivalsCtaText: 'View All New Arrivals',
          brandStoryEyebrow: 'The Adaa Boutique Story',
          brandStoryTitle: 'Rooted in heritage weaves, tailored for today',
          brandStoryText:
            'At Adaa Boutique, every silhouette is thoughtfully selected for breathable natural fabrics, balanced drape, and enduring hand-finishing.',
          brandStoryImage:
            'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80',
        },
      });
    }
    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error('Fetch content error:', error);
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }

    const body = await req.json();

    const dataPayload = {
      heroBadgeText: body.heroBadgeText?.trim() || '2026 Collection',
      heroHeading: body.heroHeading?.trim() || 'Crafted to drape with effortless grace',
      heroSubheading:
        body.heroSubheading?.trim() ||
        'From handwoven Banarasi silks and embroidered kurtis to tailored festive ensembles.',
      heroImage: body.heroImage !== undefined ? body.heroImage : null,
      heroPrimaryBtnText: body.heroPrimaryBtnText?.trim() || 'Explore Collection',
      heroPrimaryBtnLink: body.heroPrimaryBtnLink?.trim() || '/shop',
      heroSecondaryBtnText: body.heroSecondaryBtnText?.trim() || 'Browse Categories',
      heroSecondaryBtnLink: body.heroSecondaryBtnLink?.trim() || '#categories',
      heroHighlight1Title: body.heroHighlight1Title?.trim() || 'Free',
      heroHighlight1Sub: body.heroHighlight1Sub?.trim() || 'Delivery in Mumbra',
      heroHighlight2Sub: body.heroHighlight2Sub?.trim() || 'Curated Categories',
      heroHighlight3Title: body.heroHighlight3Title?.trim() || 'Direct',
      heroHighlight3Sub: body.heroHighlight3Sub?.trim() || 'WhatsApp Styling',
      heroCardBadgeTitle: body.heroCardBadgeTitle?.trim() || 'New Season Edit',
      heroCardBadgeSub: body.heroCardBadgeSub?.trim() || 'Shop Latest Styles',
      announcementBar: body.announcementBar !== undefined ? body.announcementBar : null,
      marqueeItems: body.marqueeItems !== undefined ? body.marqueeItems : DEFAULT_MARQUEE,
      assurance1Title: body.assurance1Title?.trim() || 'Careful Dispatch',
      assurance1Sub: body.assurance1Sub?.trim() || 'Quality-checked before packing',
      assurance2Title: body.assurance2Title?.trim() || 'WhatsApp Styling',
      assurance2Sub: body.assurance2Sub?.trim() || 'Direct sizing & order help',
      assurance3Title: body.assurance3Title?.trim() || 'Authentic Fabrics',
      assurance3Sub: body.assurance3Sub?.trim() || 'Pure silks, linens & cotton',
      assurance4Title: body.assurance4Title?.trim() || '7-Day Size Exchange',
      assurance4Sub: body.assurance4Sub?.trim() || 'Simple guided exchange',
      categoriesEyebrow: body.categoriesEyebrow?.trim() || 'Curated Edit',
      categoriesTitle: body.categoriesTitle?.trim() || 'Shop by Category',
      categoriesCtaText: body.categoriesCtaText?.trim() || 'View All Outfits',
      featuredEyebrow: body.featuredEyebrow?.trim() || 'Signature Selection',
      featuredTitle: body.featuredTitle?.trim() || 'Featured Pieces',
      featuredCtaText: body.featuredCtaText?.trim() || 'See All Featured',
      newArrivalsEyebrow: body.newArrivalsEyebrow?.trim() || 'Just Arrived',
      newArrivalsTitle: body.newArrivalsTitle?.trim() || 'Latest Additions',
      newArrivalsCtaText: body.newArrivalsCtaText?.trim() || 'View All New Arrivals',
      brandStoryEyebrow: body.brandStoryEyebrow?.trim() || 'The Adaa Boutique Story',
      brandStoryTitle: body.brandStoryTitle?.trim() || 'Our Brand Story',
      brandStoryText: body.brandStoryText?.trim() || 'Handcrafted ethnic & contemporary wear.',
      brandStoryImage: body.brandStoryImage !== undefined ? body.brandStoryImage : null,
    };

    const updated = await prisma.websiteContent.upsert({
      where: { id: 'default' },
      update: dataPayload,
      create: { id: 'default', ...dataPayload },
    });

    try {
      revalidatePath('/', 'layout');
      revalidateTag('store-data');
      revalidatePath('/');
    } catch (e) {}

    return NextResponse.json({ success: true, content: updated });
  } catch (error) {
    console.error('Update content error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update website content' },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  return PUT(req);
}
