'use client';

import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { UdyamPipelineLoader } from './UdyamPipelineLoader';

// Helper to determine if a route is inside the dashboard
export function isDashboardPath(path: string | null): boolean {
  if (!path) return false;
  const dashboardPrefixes = [
    '/dashboard',
    '/tasks',
    '/studio',
    '/applications',
    '/evaluations',
    '/discovery',
    '/pilots',
    '/records',
    '/roles',
    '/settings',
    '/help',
  ];
  return dashboardPrefixes.some((prefix) => path === prefix || path.startsWith(prefix + '/'));
}

interface LoadingContextType {
  isDashboardTabLoading: boolean;
  startNavigation: (targetPath: string) => void;
  endNavigation: () => void;
}

export const LoadingContext = createContext<LoadingContextType>({
  isDashboardTabLoading: false,
  startNavigation: () => {},
  endNavigation: () => {},
});

export const useLoading = () => useContext(LoadingContext);

export function PageLoadingProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // 1. Initial Website Load State: Loads properly on first visit to landing page only
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isInitialFadingOut, setIsInitialFadingOut] = useState(false);
  const initialMountRef = useRef(true);

  // Check on client mount after hydration to prevent hydration mismatch
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/login') || window.location.pathname.startsWith('/register')) {
      return;
    }
    if (window.location.pathname === '/') {
      try {
        if (!sessionStorage.getItem('udyam_intro_seen')) {
          setIsInitialLoading(true);
        }
      } catch {
        // ignore
      }
    }
  }, []);

  // 2. Full-View Loader State (subsequent navigation outside dashboard, over 50ms only)
  const [isFullViewLoading, setIsFullViewLoading] = useState(false);

  // 3. In-Tab Dashboard Loader State (subsequent navigation inside dashboard, over 50ms only)
  const [isDashboardTabLoading, setIsDashboardTabLoading] = useState(false);

  const navTimerRef = useRef<NodeJS.Timeout | null>(null);
  const failsafeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isNavigatingRef = useRef(false);

  // Promptly take user to site once initial animation sequence completes
  const handleInitialComplete = useCallback(() => {
    try {
      sessionStorage.setItem('udyam_intro_seen', 'true');
    } catch (_) {}
    setIsInitialFadingOut(true);
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 220); // Crisp 220ms fade transition into site
    return () => clearTimeout(timer);
  }, []);

  // First website load: smooth brief entry (~1.2s), then promptly reveal site
  useEffect(() => {
    if (!isInitialLoading) return;
    const initialAnimTimer = setTimeout(() => {
      handleInitialComplete();
    }, 1250);

    return () => clearTimeout(initialAnimTimer);
  }, [isInitialLoading, handleInitialComplete]);

  // Lock body scroll while initial full-screen or full-view loader is active
  useEffect(() => {
    if (isInitialLoading || isFullViewLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isInitialLoading, isFullViewLoading]);

  // End subsequent navigation immediately on the next rendered frame
  const endNavigation = useCallback(() => {
    // 1. Cancel the 50ms delay timer if it hasn't fired yet (0-50ms rule for subsequent nav)
    if (navTimerRef.current) {
      clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (failsafeTimerRef.current) {
      clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
    isNavigatingRef.current = false;

    // 2. Hide loaders immediately on the next rendered frame
    requestAnimationFrame(() => {
      setIsFullViewLoading(false);
      setIsDashboardTabLoading(false);
    });
  }, []);

  // Start subsequent navigation with 0-50ms debounce
  const startNavigation = useCallback((targetPath: string) => {
    // Cancel existing navigation timer if already navigating
    if (navTimerRef.current) {
      clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (failsafeTimerRef.current) {
      clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }

    const currentPath = window.location.pathname;
    // Never start navigation loading if staying on the same path or invalid target
    if (!targetPath || targetPath === currentPath) {
      return;
    }

    isNavigatingRef.current = true;
    const isCurrentDash = isDashboardPath(currentPath);
    const isTargetDash = isDashboardPath(targetPath);
    const isInsideDashboard = isCurrentDash && isTargetDash;

    // SUBSEQUENT LOADING RULES:
    // 0–50 ms: Do not show a loader.
    // Over 50 ms: Show the appropriate existing loader.
    navTimerRef.current = setTimeout(() => {
      if (!isNavigatingRef.current) return;

      if (isInsideDashboard) {
        // In dashboards: Load inside the tab only!
        setIsDashboardTabLoading(true);
        setIsFullViewLoading(false);
      } else {
        // Outside dashboard: full view loader without text
        setIsFullViewLoading(true);
        setIsDashboardTabLoading(false);
      }
    }, 50);

    // Errors, cancellations, and navigation: Ensure loading states always resolve promptly
    failsafeTimerRef.current = setTimeout(() => {
      endNavigation();
    }, 8000);
  }, [endNavigation]);

  // Handle Route Changes when pathname updates
  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      return;
    }

    // Pathname changed! The target route content has loaded and is now rendering.
    // Hide subsequent loader immediately on next frame.
    endNavigation();
  }, [pathname, endNavigation]);

  // Intercept internal link clicks and history navigation for subsequent loading
  useEffect(() => {
    const handleLinkClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (target.target && target.target !== '_self') return;
      if (target.hasAttribute('download')) return;

      try {
        const url = new URL(target.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname) return;

        startNavigation(url.pathname);
      } catch {
        // Ignore invalid URL
      }
    };

    const handlePopState = () => {
      if (window.location.pathname !== pathname) {
        startNavigation(window.location.pathname);
      }
    };

    // Listen to pushState for programmatic router.push to DIFFERENT routes
    const originalPushState = window.history.pushState;

    window.history.pushState = function (...args) {
      const url = args[2];
      if (url && typeof url === 'string') {
        try {
          const parsed = new URL(url, window.location.href);
          if (parsed.pathname !== window.location.pathname) {
            startNavigation(parsed.pathname);
          }
        } catch {
          // Ignore
        }
      }
      return originalPushState.apply(this, args);
    };

    // Error & Cancellation resolution: Ensure loading state always resolves
    const handleError = () => endNavigation();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') endNavigation();
    };

    document.addEventListener('click', handleLinkClick, true);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleError);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleLinkClick, true);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleError);
      window.removeEventListener('keydown', handleKeyDown);
      window.history.pushState = originalPushState;
    };
  }, [startNavigation, endNavigation]);

  return (
    <LoadingContext.Provider value={{ isDashboardTabLoading, startNavigation, endNavigation }}>
      {/* 1. FIRST LOADING SCREEN: Loads properly with text, then promptly enters site */}
      {isInitialLoading && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[99999] flex items-center justify-center transition-opacity duration-250 ease-out ${
            isInitialFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
          }`}
          style={{ backgroundColor: '#F7F6F1' }}
        >
          <UdyamPipelineLoader
            showText={true}
            loop={false}
            duration={1.15}
            onComplete={handleInitialComplete}
            fullScreen={false}
            transparent={true}
          />
        </div>
      )}

      {/* 2. SUBSEQUENT FULL-VIEW LOADING (Outside dashboard, over 50ms only, without text) */}
      {!isInitialLoading && isFullViewLoading && (
        <div 
          aria-hidden="true" 
          className="fixed inset-0 z-[99998] flex items-center justify-center bg-[#F7F6F1]/95 dark:bg-slate-950/95 backdrop-blur-md pointer-events-auto transition-opacity duration-200"
        >
          <UdyamPipelineLoader
            showText={false}
            loop={true}
            duration={1.35}
            fullScreen={false}
            transparent={true}
          />
        </div>
      )}

      {children}
    </LoadingContext.Provider>
  );
}

export default PageLoadingProvider;
