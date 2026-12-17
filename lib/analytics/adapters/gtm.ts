/**
 * GTM dataLayer adapter.
 *
 * Pushes a normalized event object onto window.dataLayer.
 * GTM then routes it to GA4, Google Ads, Meta, or any other tag
 * configured inside the GTM container — no direct gtag/fbq calls needed
 * for events that go through GTM.
 *
 * We keep gtag direct-calls only for the initial config (already in layout.tsx).
 */

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
  }
}

export function pushToDataLayer(payload: Record<string, unknown>): void {
  try {
    if (typeof window === "undefined") return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
  } catch (err) {
    // Never let analytics errors propagate to user-facing code
    if (process.env.NODE_ENV === "development") {
      console.warn("[GTM Adapter] Failed to push to dataLayer:", err);
    }
  }
}
