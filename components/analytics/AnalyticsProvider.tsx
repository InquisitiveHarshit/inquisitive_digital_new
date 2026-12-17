"use client";

/**
 * AnalyticsProvider
 *
 * Mount this once in the root layout (client boundary).
 * It:
 *  1. Initializes the Analytics singleton on first mount.
 *  2. Fires a PAGE_VIEW event on every route change via usePathname().
 *  3. Tracks scroll depth milestones (25 / 50 / 75 / 90 / 100 %).
 *
 * Page-view deduplication: GTM fires its own page_view via the GA4 config
 * tag. To avoid double-counting in GA4, we do NOT send direct gtag page_views.
 * Instead we push a custom `page_view` event onto the dataLayer so GTM can
 * use it for other tags (Ads, Meta) while GA4 uses its own automatic tracking.
 *
 * If you want Analytics-sourced page_views to reach GA4 directly, turn off
 * the "Send page view" toggle in the GA4 Configuration tag inside GTM.
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Analytics } from "@/lib/analytics";

const SCROLL_DEPTHS = [25, 50, 75, 90, 100] as const;

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prevPath = useRef<string | null>(null);
  const firedDepths = useRef<Set<number>>(new Set());

  // ── Initialize once ──────────────────────────────────────────────────────
  useEffect(() => {
    Analytics.init();
  }, []);

  // ── Page-view tracking ───────────────────────────────────────────────────
  useEffect(() => {
    if (pathname === prevPath.current) return;
    prevPath.current = pathname;

    // Reset scroll depth tracking on route change
    firedDepths.current = new Set();

    Analytics.trackPageView({
      page_path: pathname,
      page_title: typeof document !== "undefined" ? document.title : "",
    });
  }, [pathname]);

  // ── Scroll depth tracking ────────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;

      const pct = Math.round((scrollTop / docHeight) * 100);

      for (const depth of SCROLL_DEPTHS) {
        if (pct >= depth && !firedDepths.current.has(depth)) {
          firedDepths.current.add(depth);
          Analytics.trackScrollDepth({ depth_percent: depth });
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]); // Re-attach on route change so docHeight recalculates

  return <>{children}</>;
}
