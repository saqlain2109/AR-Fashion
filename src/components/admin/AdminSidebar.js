'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  FolderTree,
  Boxes,
  ShoppingBag,
  Settings,
  Globe,
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Layers,
  Sparkles,
  X,
  ShieldCheck,
  Loader2,
  MessageSquare,
} from 'lucide-react';

export default function AdminSidebar({
  userRole = 'ADMIN',
  categoryCount = 0,
  initialStoreBrand = { name: 'Adaa Boutique', logo: '/images/adaa-boutique-logo.jpg' },
  isOpenMobile = false,
  onCloseMobile = null,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mastersOpen, setMastersOpen] = useState(true);
  const [storeBrand, setStoreBrand] = useState(initialStoreBrand);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('ar_admin_sidebar_collapsed');
    if (saved !== null) {
      setCollapsed(saved === 'true');
    }

    const handleUpdate = (e) => {
      if (e?.detail?.businessName) {
        setStoreBrand({
          name: e.detail.businessName,
          logo: e.detail.storeLogo || '/images/adaa-boutique-logo.jpg'
        });
      }
    };
    window.addEventListener('store_settings_updated', handleUpdate);
    return () => window.removeEventListener('store_settings_updated', handleUpdate);
  }, []);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('ar_admin_sidebar_collapsed', String(next));
  };

  const handleLinkClick = () => {
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      if (onCloseMobile) onCloseMobile();
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/adminarif');
      router.refresh();
    } catch (e) {
      console.error('Logout error:', e);
      router.push('/adminarif');
    }
  };

  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Products', href: '/admin/products', icon: Package },
    { label: 'Add New Product', href: '/admin/products/new', icon: PlusCircle },
    { label: 'Inventory / Stock', href: '/admin/inventory', icon: Boxes },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Reviews', href: '/admin/reviews', icon: MessageSquare },
  ];

  const adminOnlyItems = [
    { label: 'Store Settings', href: '/admin/settings', icon: Settings },
    { label: 'Website Content', href: '/admin/content', icon: Globe },
    { label: 'Policies', href: '/admin/policies', icon: FileText },
    { label: 'Security & 2FA', href: '/admin/security', icon: ShieldCheck },
  ];

  const isActive = (href) => {
    if (href === '/admin/dashboard') {
      return pathname === '/admin/dashboard' || pathname === '/admin';
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/70 z-40 backdrop-blur-xs lg:hidden animate-in fade-in"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen z-50 lg:z-40 transition-all duration-300 ease-in-out flex flex-col ${
          isOpenMobile
            ? 'translate-x-0 w-72 max-w-[85vw]'
            : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'lg:w-20' : 'lg:w-64'} bg-[#0F172A] border-r border-[#1E293B] text-slate-300 shadow-2xl lg:shadow-xl`}
      >
        {/* Sidebar Header & Brand */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-[#1E293B] bg-[#0B132B]">
          <Link
            href="/admin/dashboard"
            onClick={handleLinkClick}
            className="flex items-center gap-2 overflow-hidden"
          >
            <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-amber-500/30 bg-black flex items-center justify-center shadow-md">
              <img src={storeBrand.logo} alt={storeBrand.name} className="w-full h-full object-contain" />
            </div>
            <div className={`truncate ${collapsed ? 'lg:hidden' : 'block'}`}>
              <span className="font-bold text-white tracking-wide text-sm block truncate">{storeBrand.name}</span>
              <span className="text-[10px] text-amber-400 uppercase tracking-wider font-semibold">Admin Portal</span>
            </div>
          </Link>

          {/* Mobile Close Button (lg:hidden) */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close Sidebar"
          >
            <X size={20} />
          </button>

          {/* Desktop Collapse Toggle Button */}
          <button
            type="button"
            onClick={toggleCollapse}
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            className={`hidden lg:block p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ${
              collapsed ? 'mx-auto' : ''
            }`}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {collapsed && (
          <div className="pt-2 hidden lg:flex justify-center">
            <button
              onClick={toggleCollapse}
              title="Expand Sidebar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 scrollbar-thin">
          {/* Core Operational Workflows */}
          <div className="space-y-1">
            {(!collapsed || isOpenMobile) && (
              <p className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Core Operations
              </p>
            )}

            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  title={collapsed && !isOpenMobile ? item.label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-[#059669] text-white shadow-md shadow-emerald-900/30 font-bold'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  } ${collapsed && !isOpenMobile ? 'justify-center' : ''}`}
                >
                  <Icon size={19} className={active ? 'text-white' : 'text-slate-400'} />
                  {(!collapsed || isOpenMobile) && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>

          {/* Nested Accordion: Masters */}
          <div className="pt-3">
            {!collapsed || isOpenMobile ? (
              <div>
                <button
                  type="button"
                  onClick={() => setMastersOpen(!mastersOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors uppercase tracking-wider"
                >
                  <div className="flex items-center gap-2">
                    <Layers size={14} className="text-slate-500" />
                    <span>Masters</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-emerald-400 font-mono">
                      {categoryCount || 5}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${mastersOpen ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>

                {mastersOpen && (
                  <div className="pl-3 mt-1 space-y-1 border-l border-slate-800 ml-3">
                    <Link
                      href="/admin/categories"
                      onClick={handleLinkClick}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${
                        pathname.startsWith('/admin/categories')
                          ? 'bg-[#059669] text-white font-bold'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <FolderTree size={16} />
                        <span>Categories</span>
                      </div>
                      <span className="text-xs px-1.5 py-0.2 rounded bg-slate-800/80 text-slate-300">
                        {categoryCount || 5}
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/admin/categories"
                onClick={handleLinkClick}
                title="Categories (Masters)"
                className={`flex items-center justify-center p-2.5 rounded-xl transition-all ${
                  pathname.startsWith('/admin/categories')
                    ? 'bg-[#059669] text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <FolderTree size={19} />
              </Link>
            )}
          </div>

          {/* Administration Section */}
          {userRole === 'ADMIN' && (
            <div className="pt-3 space-y-1">
              {(!collapsed || isOpenMobile) && (
                <p className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Store Administration
                </p>
              )}
              {adminOnlyItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    title={collapsed && !isOpenMobile ? item.label : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      active
                        ? 'bg-[#059669] text-white shadow-md shadow-emerald-900/30 font-bold'
                        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                    } ${collapsed && !isOpenMobile ? 'justify-center' : ''}`}
                  >
                    <Icon size={19} className={active ? 'text-white' : 'text-slate-400'} />
                    {(!collapsed || isOpenMobile) && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar Footer with Role indicator & Logout */}
        <div className="p-3 border-t border-[#1E293B] bg-[#0B132B]/80">
          {(!collapsed || isOpenMobile) && (
            <div className="mb-2 px-2 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-xs font-semibold text-slate-300 truncate">Owner Account</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded">
                {userRole}
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            title={collapsed && !isOpenMobile ? 'Logout' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors ${
              collapsed && !isOpenMobile ? 'justify-center' : ''
            } ${loggingOut ? 'btn-processing' : ''}`}
          >
            {loggingOut ? <Loader2 size={18} className="btn-spinner" /> : <LogOut size={18} />}
            {(!collapsed || isOpenMobile) && <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
