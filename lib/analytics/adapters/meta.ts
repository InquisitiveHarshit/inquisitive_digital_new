/**
 * Meta Pixel adapter.
 *
 * Sends standard and custom events to the Meta Pixel.
 * Only active when NEXT_PUBLIC_META_PIXEL_ID is set.
 *
 * Standard Meta events (Lead, Contact, etc.) are mapped automatically
 * from internal event names where applicable.
 *
 * To activate: add NEXT_PUBLIC_META_PIXEL_ID=<your_pixel_id> to .env.local
 * and add the Meta Pixel base code to app/layout.tsx (similar to GTM).
 */

declare global {
  interface Window {
    fbq: (...args: unknown[]) => void;
  }
}

/** Map internal event names to Meta standard events where appropriate */
const META_STANDARD_EVENT_MAP: Record<string, string> = {
  form_success: "Lead",
  inquiry_generated: "Lead",
  contact_click: "Contact",
  whatsapp_click: "Contact",
  call_click: "Contact",
  purchase: "Purchase",
  booking_click: "InitiateCheckout",
};

export function sendMetaEvent(
  eventName: string,
  params: Record<string, unknown> = {}
): void {
  try {
    if (typeof window === "undefined" || typeof window.fbq !== "function") return;

    const standardEvent = META_STANDARD_EVENT_MAP[eventName];
    const metaParams = buildMetaParams(params);

    if (standardEvent) {
      window.fbq("track", standardEvent, metaParams);
    } else {
      // Custom event — name must be <= 50 chars
      const customName = eventName.substring(0, 50);
      window.fbq("trackCustom", customName, metaParams);
    }
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[Meta Pixel Adapter] Failed to send event:", err);
    }
  }
}

function buildMetaParams(params: Record<string, unknown>): Record<string, unknown> {
  // Only pass safe, non-PII fields to Meta
  const safe: Record<string, unknown> = {};
  const allowedKeys = new Set([
    "content_name",
    "content_category",
    "content_ids",
    "value",
    "currency",
    "num_items",
    "search_string",
    "status",
  ]);
  for (const [k, v] of Object.entries(params)) {
    if (allowedKeys.has(k)) safe[k] = v;
  }
  return safe;
}
