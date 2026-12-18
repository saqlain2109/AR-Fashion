'use client';
import { usePathname } from 'next/navigation';

// Re-plays a short fade/slide animation whenever the path changes.
export default function PageTransition({ children, className = '' }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className={`page-transition ${className}`}>
      {children}
    </div>
  );
}
