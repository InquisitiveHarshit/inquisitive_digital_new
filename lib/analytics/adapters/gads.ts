/**
 * Google Ads conversion adapter.
 *
 * Fires Google Ads conversion events via gtag.
 * Only active when NEXT_PUBLIC_GADS_ID is set.
 *
 * Conversion labels are configured per event type below.
 * To activate: set NEXT_PUBLIC_GADS_ID=AW-XXXXXXXXX in .env.local,
 * then add the conversion label for each action you want to track.
 *
 * Example .env.local additions:
 *   NEXT_PUBLIC_GADS_ID=AW-XXXXXXXXX
 *   NEXT_PUBLIC_GADS_FORM_SUCCESS_LABEL=XXXXXXXXXXXX
 *   NEXT_PUBLIC_GADS_CALL_LABEL=XXXXXXXXXXXX
 *   NEXT_PUBLIC_GADS_WHATSAPP_LABEL=XXXXXXXXXXXX
 */

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

/** Events that should fire a Google Ads conversion */
const CONVERSION_EVENTS = new Set([
  "form_success",
  "inquiry_generated",
  "call_click",
  "whatsapp_click",
  "booking_click",
  "purchase",
]);

export function sendGAdsConversion(
  eventName: string,
  params: Record<string, unknown> = {}
): void {
  try {
    const adsId = process.env.NEXT_PUBLIC_GADS_ID;
    if (!adsId || typeof window === "undefined" || typeof window.gtag !== "function") return;
    if (!CONVERSION_EVENTS.has(eventName)) return;

    const label = getConversionLabel(eventName);
    if (!label) return; // No label configured — skip silently

    window.gtag("event", "conversion", {
      send_to: `${adsId}/${label}`,
      value: params.value ?? 0,
      currency: params.currency ?? "INR",
      transaction_id: params.transaction_id ?? "",
    });
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[GAds Adapter] Failed to send conversion:", err);
    }
  }
}

function getConversionLabel(eventName: string): string {
  const labels: Record<string, string | undefined> = {
    form_success: process.env.NEXT_PUBLIC_GADS_FORM_SUCCESS_LABEL,
    inquiry_generated: process.env.NEXT_PUBLIC_GADS_INQUIRY_LABEL,
    call_click: process.env.NEXT_PUBLIC_GADS_CALL_LABEL,
    whatsapp_click: process.env.NEXT_PUBLIC_GADS_WHATSAPP_LABEL,
    booking_click: process.env.NEXT_PUBLIC_GADS_BOOKING_LABEL,
    purchase: process.env.NEXT_PUBLIC_GADS_PURCHASE_LABEL,
  };
  return labels[eventName] ?? "";
}
