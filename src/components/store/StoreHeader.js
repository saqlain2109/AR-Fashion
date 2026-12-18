'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from './CartContext';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Phone,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { DEFAULT_BRAND_NAME, DEFAULT_LOGO_PATH } from '@/lib/seo';
import BrandWordmark from '@/components/ui/BrandWordmark';

export default function StoreHeader({ settings = null, content = null, categories: initialCategories = null }) {
  const { totalCount, setDrawerOpen, settings: contextSettings } = useCart();
  const [headerSettings, setHeaderSettings] = useState(contextSettings || settings);
  const activeSettings = headerSettings || contextSettings || settings;
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState(initialCategories || []);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (contextSettings) {
      setHeaderSettings(contextSettings);
    } else if (settings) {
      setHeaderSettings(settings);
    }
  }, [contextSettings, settings]);

  // Close the mobile menu after the route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleSettingsUpdated = (e) => {
      if (e?.detail) {
        setHeaderSettings(e.detail);
      }
    };
    window.addEventListener('store_settings_updated', handleSettingsUpdated);
    return () => window.removeEventListener('store_settings_updated', handleSettingsUpdated);
  }, []);

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) {
      setCategories(initialCategories);
    }
  }, [initialCategories]);

  useEffect(() => {
    async function loadNavCats() {
      try {
        const res = await fetch('/api/categories?t=' + Date.now(), { cache: 'no-store' });
        const data = await res.json();
        if (data.success && data.categories) {
          setCategories(data.categories);
        }
      } catch (e) {
        console.error(e);
      }
    }

    if (!initialCategories || initialCategories.length === 0) {
      loadNavCats();
    }

    const handleCatsUpdated = () => {
      loadNavCats();
    };
    window.addEventListener('categories_updated', handleCatsUpdated);
    return () => window.removeEventListener('categories_updated', handleCatsUpdated);
  }, [initialCategories]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCatDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const currencySym = activeSettings?.currencySymbol || '₹';
  const showAnnouncement = activeSettings ? activeSettings.announcementActive !== false : true;
  const rawAnnouncement =
    activeSettings?.storeAnnouncement ||
    content?.announcementBar ||
    'Handcrafted Sarees, Kurtis & Festive Wear • Direct WhatsApp Ordering';
  const announcement = rawAnnouncement
    ? rawAnnouncement.replace(/[\uFFFD\?](?=\d)/g, currencySym).replace(/\uFFFD/g, currencySym)
    : '';

  const businessName = activeSettings?.businessName || DEFAULT_BRAND_NAME;
  const storeLogo = activeSettings?.storeLogo || DEFAULT_LOGO_PATH;

  const waPhone = activeSettings?.primaryPhone || '+917304396709';
  const cleanPhone = waPhone.replace(/[^0-9]/g, '');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EDE2E5]">
      {/* 1. Compact Top Announcement Strip */}
      {showAnnouncement && (
        <div className="bg-[#24141B] text-[#F7EDE2] text-[11px] font-medium py-1.5 px-4 sm:px-6 lg:px-10">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C9A476] shrink-0" />
              <span className="truncate tracking-wide">{announcement}</span>
            </div>

            <div className="hidden md:flex items-center gap-4 shrink-0 text-[#E5D7DC] text-[11px]">
              <a
                href={`https://wa.me/${cleanPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Phone size={12} className="text-[#C9A476]" />
                <span>WhatsApp: {waPhone}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 2. Main Boutique Navigation Bar */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 h-[70px] sm:h-[74px] flex items-center justify-between gap-4 lg:gap-6">
        {/* Left: Mobile Menu Toggle + Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 rounded-xl text-[#22161A] hover:bg-[#F7F1EE] transition-colors shrink-0"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full overflow-hidden border border-[#E9DCC7] bg-white shadow-xs shrink-0">
              <img
                src={storeLogo}
                alt={businessName}
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            <div className="min-w-0">
              <BrandWordmark name={businessName} size="md" />
            </div>
          </Link>
        </div>

        {/* Center: Desktop Menu */}
        <nav className="hidden lg:flex items-center gap-7 text-[13px] font-semibold text-[#3A2B30]">
          <Link href="/" className="hover:text-[#B01453] transition-colors py-1.5 tracking-wide">
            Home
          </Link>

          <Link href="/shop" className="hover:text-[#B01453] transition-colors py-1.5 tracking-wide">
            Shop All
          </Link>

          {/* Collections Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCatDropdownOpen(!catDropdownOpen)}
              onMouseEnter={() => setCatDropdownOpen(true)}
              className="flex items-center gap-1.5 hover:text-[#B01453] transition-colors py-1.5 group tracking-wide"
            >
              <span>Collections</span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 text-[#8A797F] group-hover:text-[#B01453] ${
                  catDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {catDropdownOpen && (
              <div
                onMouseLeave={() => setCatDropdownOpen(false)}
                className="absolute top-full -left-10 w-80 bg-white rounded-2xl shadow-xl border border-[#EDE2E5] p-3 grid gap-1 z-50 animate-fade-in"
              >
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A797F] border-b border-[#F3EAED] mb-1">
                  Shop by Category
                </div>
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/shop?category=${c.slug}`}
                    onClick={() => setCatDropdownOpen(false)}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-[#FDF2F6] transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#F7F1EE] border border-[#EDE2E5] shrink-0">
                        {c.image ? (
                          <img src={c.image} alt={c.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-[#B01453] font-bold">
                            {c.name?.slice(0, 2).toUpperCase() || 'AB'}
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-[#22161A] group-hover:text-[#B01453] transition-colors">
                        {c.name}
                      </span>
                    </div>
                    <ArrowRight size={13} className="text-[#B8A8AE] group-hover:text-[#B01453] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
                <div className="border-t border-[#F3EAED] pt-2 px-1">
                  <Link
                    href="/shop"
                    onClick={() => setCatDropdownOpen(false)}
                    className="block text-center py-2 btn-berry font-bold text-xs rounded-xl tracking-wide"
                  >
                    View Complete Catalog &rarr;
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link href="/#about" className="hover:text-[#B01453] transition-colors py-1.5 tracking-wide text-[#5C4D52]">
            Our Story
          </Link>
        </nav>

        {/* Right: Integrated Desktop Search + Mobile Search + WhatsApp & Shopping Bag */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 lg:flex-1 lg:justify-end">
          {/* Always-visible sleek search bar on desktop (eliminates empty navbar gap) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:flex items-center relative flex-1 max-w-xs xl:max-w-sm"
          >
            <Search size={14} className="absolute left-3.5 text-[#8A797F] pointer-events-none" />
            <input
              type="text"
              placeholder="Search sarees, kurtis, festive wear..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-[#FCF9F7] border border-[#E5D7DC] rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/25 focus:border-[#B01453] text-[#22161A] placeholder-[#8A797F] transition-all"
            />
          </form>

          {/* Mobile Search Toggle */}
          <div className="relative lg:hidden">
            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5 animate-fade-in">
                <input
                  type="text"
                  autoFocus
                  placeholder="Search sarees, kurtis..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-32 sm:w-48 px-3 py-1.5 text-xs bg-[#FCF9F7] border border-[#DFCFD4] rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/30 focus:border-[#B01453] text-[#22161A] placeholder-[#8A797F]"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 text-[#8A797F] hover:text-[#22161A]"
                  aria-label="Close Search"
                >
                  <X size={16} />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 rounded-full text-[#3A2B30] hover:text-[#B01453] hover:bg-[#FDF2F6] transition-colors"
                title="Search Products"
                aria-label="Search Products"
              >
                <Search size={18} />
              </button>
            )}
          </div>

          <a
            href={`https://wa.me/${cleanPhone}?text=Hello%20${encodeURIComponent(businessName)},%20I%20would%20like%20assistance%20with%20an%20order.`}
            target="_blank"
            rel="noopener noreferrer"
            title="Order or inquire on WhatsApp"
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FBF8F3] hover:bg-[#F5EFE4] text-[#583E27] border border-[#E9DCC7] rounded-full text-xs font-semibold transition-all"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <Phone size={12} className="text-[#9F723B]" />
            <span>WhatsApp</span>
          </a>

          <button
            onClick={() => setDrawerOpen(true)}
            className="relative px-3 sm:px-4 py-2 rounded-full btn-berry flex items-center gap-2 group cursor-pointer"
            aria-label="View Shopping Bag"
          >
            <ShoppingBag size={15} className="group-hover:scale-105 transition-transform" />
            <span className="hidden md:inline text-xs font-bold tracking-wide">Bag</span>
            {totalCount > 0 && (
              <span className="w-4.5 h-4.5 px-1 bg-white text-[#B01453] font-extrabold text-[10px] rounded-full flex items-center justify-center shadow-xs">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3. Mobile Slide-Down Navigation Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#EDE2E5] bg-white p-4 space-y-3 animate-fade-in shadow-xl">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A797F]" />
            <input
              type="text"
              placeholder="Search by outfit, fabric, SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#FCF9F7] border border-[#EDE2E5] rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/30 focus:border-[#B01453] text-[#22161A]"
            />
          </form>

          <nav className="flex flex-col space-y-1 text-sm font-semibold text-[#22161A]">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 hover:bg-[#FDF2F6] rounded-xl transition-colors"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 hover:bg-[#FDF2F6] rounded-xl text-[#B01453] font-bold flex items-center justify-between"
            >
              <span>Shop All Collections</span>
              <span>&rarr;</span>
            </Link>

            <div className="pt-2 pb-1 border-t border-[#F3EAED] text-[10px] font-bold uppercase tracking-widest text-[#8A797F] px-2">
              Categories
            </div>

            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/shop?category=${c.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 hover:bg-[#FDF2F6] rounded-xl text-[#3A2B30] hover:text-[#B01453] flex items-center justify-between transition-colors"
              >
                <span>{c.name}</span>
                <span className="text-xs text-[#8A797F]">&rarr;</span>
              </Link>
            ))}

            <Link
              href="/#about"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 hover:bg-[#FDF2F6] rounded-xl text-[#5C4D52] border-t border-[#F3EAED] pt-2.5 transition-colors"
            >
              Our Story
            </Link>
          </nav>

          <a
            href={`https://wa.me/${cleanPhone}?text=Hello%20${encodeURIComponent(businessName)},%20I%20have%20an%20order%20inquiry.`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs"
          >
            <Phone size={14} />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      )}
    </header>
  );
}
