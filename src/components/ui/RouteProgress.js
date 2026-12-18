'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

// Slim top progress bar that appears at once when the user opens an
// internal link, so navigation feels instant while the next page loads.
export default function RouteProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const activeRef = useRef(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current = false;
      setActive(false);
    }
    clearTimeout(timeoutRef.current);
  }, [pathname]);

  useEffect(() => {
    const start = () => {
      if (activeRef.current) return;
      activeRef.current = true;
      setActive(true);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        activeRef.current = false;
        setActive(false);
      }, 8000);
    };

    const handleClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('javascript:')
      ) {
        return;
      }

      try {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (
          url.pathname === window.location.pathname &&
          url.search === window.location.search
        ) {
          return;
        }
      } catch {
        return;
      }

      start();
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[10000] h-[3px] pointer-events-none"
      role="progressbar"
      aria-label="Loading"
    >
      <div
        className="h-full rounded-r-full route-progress-bar"
        style={{
          background: 'linear-gradient(90deg, #B01453, #C9A476)',
          boxShadow: '0 0 10px rgba(176, 20, 83, 0.45)',
        }}
      />
    </div>
  );
}
