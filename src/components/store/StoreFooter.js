import Link from 'next/link';
import { Phone, Mail, MapPin, ShieldCheck, MessageCircle } from 'lucide-react';
import { DEFAULT_BRAND_NAME, DEFAULT_LOGO_PATH } from '@/lib/seo';
import BrandWordmark from '@/components/ui/BrandWordmark';

export default function StoreFooter({ settings = null }) {
  const businessName = settings?.businessName || DEFAULT_BRAND_NAME;
  const primaryPhone = settings?.primaryPhone || '+917304396709';
  const secondaryPhone = settings?.secondaryPhone || '';
  const email = settings?.businessEmail || 'contact@adaaboutique.in';
  const address = settings?.address;
  const storeLogo = settings?.storeLogo || DEFAULT_LOGO_PATH;

  const cleanPrimary = primaryPhone.replace(/[^0-9]/g, '');
  const cleanSecondary = secondaryPhone ? secondaryPhone.replace(/[^0-9]/g, '') : null;

  return (
    <footer className="bg-[#24141B] text-[#D8C9CE] text-xs border-t border-[#3A232D]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full overflow-hidden border border-[#C9A476]/50 bg-white shrink-0">
              <img
                src={storeLogo}
                alt={businessName}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <BrandWordmark name={businessName} dark={true} size="md" />
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#C9A476] font-semibold block mt-1">
                Ethnic &amp; Contemporary Wear
              </span>
            </div>
          </div>
          <p className="text-xs text-[#C7B4BC] leading-relaxed">
            Curated handloom sarees, embroidered kurtis, and tailored festive ensembles crafted for comfort, grace, and lasting quality.
          </p>
          <div className="pt-1 text-[11px] text-[#E9DCC7] font-medium flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#C9A476]" />
            <span>Quality-checked fabrics &amp; fine finishing</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h4 className="font-serif-luxury text-white font-bold text-base tracking-wide">
            Explore
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/" className="hover:text-[#F4A6C5] transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-[#F4A6C5] transition-colors">
                Complete Catalog
              </Link>
            </li>
            <li>
              <Link href="/shop?filter=featured" className="hover:text-[#F4A6C5] transition-colors">
                Featured Pieces
              </Link>
            </li>
            <li>
              <Link href="/shop?filter=new" className="hover:text-[#F4A6C5] transition-colors">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link href="/#about" className="hover:text-[#F4A6C5] transition-colors">
                Our Story
              </Link>
            </li>
          </ul>
        </div>

        {/* Store Policies */}
        <div className="space-y-3">
          <h4 className="font-serif-luxury text-white font-bold text-base tracking-wide">
            Customer Care
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/policies/shipping-policy" className="hover:text-[#F4A6C5] transition-colors">
                Shipping &amp; Delivery
              </Link>
            </li>
            <li>
              <Link href="/policies/return-policy" className="hover:text-[#F4A6C5] transition-colors">
                Returns &amp; Size Exchange
              </Link>
            </li>
            <li>
              <Link href="/policies/privacy-policy" className="hover:text-[#F4A6C5] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/policies/terms-conditions" className="hover:text-[#F4A6C5] transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact & WhatsApp */}
        <div className="space-y-3">
          <h4 className="font-serif-luxury text-white font-bold text-base tracking-wide">
            Boutique Concierge
          </h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Phone size={14} className="text-[#C9A476] shrink-0 mt-0.5" />
              <div>
                <a
                  href={`https://wa.me/${cleanPrimary}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-white font-mono font-semibold hover:text-[#F4A6C5] transition-colors"
                >
                  {primaryPhone}
                </a>
                <span className="text-[10px] text-[#C9A476] font-medium flex items-center gap-1 mt-0.5">
                  <MessageCircle size={10} />
                  <span>WhatsApp Order &amp; Styling Support</span>
                </span>
              </div>
            </div>

            {cleanSecondary && (
              <div className="flex items-start gap-2.5">
                <Phone size={14} className="text-[#C9A476] shrink-0 mt-0.5" />
                <div>
                  <a
                    href={`https://wa.me/${cleanSecondary}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-[#E5D7DC] font-mono font-semibold hover:text-[#F4A6C5] transition-colors"
                  >
                    {secondaryPhone}
                  </a>
                  <span className="text-[10px] text-[#B8A8AE]">Secondary Helpline</span>
                </div>
              </div>
            )}

            {email && (
              <div className="flex items-center gap-2.5">
                <Mail size={14} className="text-[#C9A476] shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="text-[#E5D7DC] hover:text-[#F4A6C5] transition-colors truncate"
                >
                  {email}
                </a>
              </div>
            )}

            {address && (
              <div className="flex items-start gap-2.5">
                <MapPin size={14} className="text-[#C9A476] shrink-0 mt-0.5" />
                <span className="text-[#C7B4BC] leading-snug">{address}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 py-5 bg-[#1B0E14]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#A8959C]">
          <span>&copy; {new Date().getFullYear()} {businessName}. All rights reserved.</span>
          <span>Handcrafted Ethnic &amp; Contemporary Apparel</span>
        </div>
      </div>
    </footer>
  );
}
