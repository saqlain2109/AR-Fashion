'use client';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import Link from 'next/link';
import { ExternalLink, ShieldCheck, Loader2, Menu } from 'lucide-react';
import BrandWordmark from '@/components/ui/BrandWordmark';

export default function AdminLayoutClient({
  children,
  serverUser = null,
  categoryCount = 0,
  initialStoreBrand = { name: 'Adaa Boutique', logo: '/images/adaa-boutique-logo.jpg' },
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';

  const [user, setUser] = useState(serverUser);
  const [checkingAuth, setCheckingAuth] = useState(!serverUser && !isLoginPage);
  const [storeName, setStoreName] = useState(initialStoreBrand?.name || 'Adaa Boutique');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (initialStoreBrand?.name) {
      setStoreName(initialStoreBrand.name);
    }
  }, [initialStoreBrand]);

  useEffect(() => {
    const handleSettingsUpdate = (e) => {
      if (e?.detail?.businessName) {
        setStoreName(e.detail.businessName);
      }
    };
    window.addEventListener('store_settings_updated', handleSettingsUpdate);
    return () => window.removeEventListener('store_settings_updated', handleSettingsUpdate);
  }, []);

  useEffect(() => {
    if (isLoginPage) {
      setCheckingAuth(false);
      return;
    }

    const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
    if (!token && !serverUser) {
      router.replace('/adminarif');
      return;
    }

    let cancelled = false;

    const verifySession = async () => {
      try {
        const latestToken = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
        const res = await fetch('/api/auth/me', {
          headers: latestToken ? { Authorization: `Bearer ${latestToken}` } : {},
          credentials: 'include',
        });
        const data = await res.json();
        if (cancelled) return;

        if (res.ok && data.success && data.user) {
          setUser(data.user);
        } else {
          localStorage.removeItem('ar_admin_token');
          const reasonParam = data?.reason ? `?reason=${encodeURIComponent(data.reason)}` : '';
          router.replace(`/adminarif${reasonParam}`);
        }
      } catch {
        if (!cancelled && !user && !serverUser) {
          localStorage.removeItem('ar_admin_token');
          router.replace('/adminarif');
        }
      } finally {
        if (!cancelled) setCheckingAuth(false);
      }
    };

    verifySession();

    // Poll every 60s to enforce single-session login & server-side idle expiry
    const interval = setInterval(verifySession, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [pathname, isLoginPage, serverUser]);

  // Client-side 15-minute inactivity auto-logout
  useEffect(() => {
    if (isLoginPage) return;

    const IDLE_LIMIT_MS = 15 * 60 * 1000;
    let idleTimer;

    const handleAutoLogout = async () => {
      try {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      } catch {}
      if (typeof window !== 'undefined') {
        localStorage.removeItem('ar_admin_token');
      }
      router.replace('/adminarif?reason=timeout');
    };

    const resetIdleTimer = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(handleAutoLogout, IDLE_LIMIT_MS);
    };

    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    activityEvents.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      activityEvents.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [isLoginPage, router]);

  // If on login page, render child directly without sidebar
  if (isLoginPage) {
    return <div className="w-full">{children}</div>;
  }

  // If checking authentication or unauthenticated, show clean loader while redirecting
  if (checkingAuth || (!user && !serverUser)) {
    return (
      <div className="min-h-screen w-full bg-[#070709] flex flex-col items-center justify-center text-stone-300">
        <Loader2 size={36} className="animate-spin text-amber-400 mb-3" />
        <p className="text-xs font-semibold tracking-wider uppercase text-stone-400">
          Verifying Administrator Session...
        </p>
      </div>
    );
  }

  const currentUser = user || serverUser;

  return (
    <div className="min-h-screen bg-[#F6F5F8] flex text-slate-800">
      {/* Collapsible Accordion Sidebar with Mobile Off-Canvas Support */}
      <AdminSidebar
        userRole={currentUser.role || 'ADMIN'}
        categoryCount={categoryCount}
        initialStoreBrand={initialStoreBrand}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Area Offset by Sidebar (pl-0 on mobile for 100% full screen width) */}
      <div className="flex-1 flex flex-col min-w-0 pl-0 lg:pl-64 transition-all duration-300">
        {/* Sticky Modern Admin Topbar */}
        <header className="h-[68px] bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              aria-label="Open Navigation Menu"
            >
              <Menu size={22} />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-[#E9DCC7] bg-white shrink-0 hidden sm:block shadow-2xs">
                <img
                  src={initialStoreBrand?.logo || '/images/adaa-boutique-logo.jpg'}
                  alt={storeName}
                  className="w-full h-full object-cover"
                />
              </div>
              <BrandWordmark name={storeName} size="sm" />
            </div>
            <span className="text-slate-300 hidden md:inline">|</span>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full uppercase tracking-wider hidden md:inline">
              Admin Workspace
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3.5">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800 text-slate-700 text-[11px] sm:text-xs font-bold transition-all"
            >
              <ExternalLink size={13} />
              <span className="hidden sm:inline">Live Storefront</span>
              <span className="sm:hidden">Store</span>
            </Link>

            <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-900 to-slate-700 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                {currentUser.name ? currentUser.name[0].toUpperCase() : 'A'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  {currentUser.name || 'Store Owner'}
                </p>
                <p className="text-[10px] text-slate-400 font-medium">{currentUser.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content: full width with responsive padding */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
