/**
 * GA4 / gtag direct adapter.
 *
 * Used for events that need to bypass GTM (e.g. if GTM is blocked)
 * or for GA4-specific parameters not easily mapped via GTM.
 *
 * GA4 event names must be <= 40 chars, snake_case.
 * Parameter names must be <= 40 chars; string values <= 100 chars.
 *
 * NOTE: Since GTM is already configured in layout.tsx with the GA4 config tag,
 * most events will reach GA4 automatically via GTM. This adapter is used for
 * events that require direct gtag() calls (e.g. conversion events, purchase).
 */

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

export function sendGA4Event(
  eventName: string,
  params: Record<string, unknown> = {}
): void {
  try {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    // Strip internal fields not meant for GA4
    const { event_name, timestamp, app_version, platform, ...ga4Params } = params;
    window.gtag("event", eventName, ga4Params);
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[GA4 Adapter] Failed to send event:", err);
    }
  }
}
