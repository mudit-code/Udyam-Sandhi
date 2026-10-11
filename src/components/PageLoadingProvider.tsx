'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { LogoLoader } from './LogoLoader';

export function PageLoadingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const pathname = usePathname();
  const isInitialMount = useRef(true);

  // Handle Initial Page Load and Hard Reload (F5 / Refresh)
  useEffect(() => {
    // Keep loader visible briefly so the user enjoys the smooth animation
    const minDisplayTimer = setTimeout(() => {
      setIsFadingOut(true);
      const hideTimer = setTimeout(() => {
        setIsLoading(false);
      }, 300); // 300ms smooth fade transition
      return () => clearTimeout(hideTimer);
    }, 650);

    return () => clearTimeout(minDisplayTimer);
  }, []);

  // Handle Route Transitions (when navigating between pages)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Trigger loader on navigation
    setIsLoading(true);
    setIsFadingOut(false);

    const navTimer = setTimeout(() => {
      setIsFadingOut(true);
      const hideTimer = setTimeout(() => {
        setIsLoading(false);
      }, 250);
      return () => clearTimeout(hideTimer);
    }, 450);

    return () => clearTimeout(navTimer);
  }, [pathname]);

  return (
    <>
      {isLoading && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[99999] flex items-center justify-center bg-white/95 dark:bg-slate-950/95 backdrop-blur-md transition-opacity duration-300 ${
            isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
          }`}
        >
          <LogoLoader
            size="lg"
            variant="merge"
            showText={true}
            showProgressBar={true}
            message="Connecting Innovators & Scale..."
          />
        </div>
      )}
      {children}
    </>
  );
}

export default PageLoadingProvider;
