/**
 * Central analytics singleton.
 *
 * All tracking in the application routes through Analytics.track() or
 * through the semantic helper methods. No component should ever call
 * gtag(), fbq(), or window.dataLayer.push() directly.
 *
 * Usage:
 *   import { Analytics } from "@/lib/analytics/analytics";
 *   import { EVENTS } from "@/lib/analytics/events";
 *
 *   Analytics.track(EVENTS.CTA_CLICK, { cta_name: "get_quote", ... });
 *   Analytics.trackWhatsAppClick({ source: "hero" });
 */

import { EVENTS, EVENT_SET, type EventName } from "./events";
import { analyticsConfig, isBrowser } from "./config";
import { normalizePayload } from "./payload";
import { sendGA4Event } from "./adapters/ga4";
import { sendMetaEvent } from "./adapters/meta";
import { sendGAdsConversion } from "./adapters/gads";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TrackPayload {
  event_category?: string;
  event_label?: string;
  interaction_source?: string;
  interaction_type?: string;
  component_name?: string;
  element_id?: string;
  page_path?: string;
  [key: string]: unknown;
}

interface WhatsAppPayload {
  source: string;
  button_name?: string;
  phone_number?: string;
}

interface ContactPayload {
  source: string;
  element_id?: string;
}

interface CallPayload {
  source: string;
  phone_number?: string;
}

interface EmailPayload {
  source: string;
  element_id?: string;
}

interface FormPayload {
  form_name: string;
  source?: string;
  error_type?: string;
}

interface CTAPayload {
  cta_name: string;
  cta_type?: "primary" | "secondary" | "outline" | string;
  interaction_source?: string;
  section?: string;
  element_id?: string;
}

interface NavigationPayload {
  link_text: string;
  link_url: string;
  nav_location?: string;
}

interface ServicePayload {
  service_name: string;
  service_slug?: string;
  interaction_source?: string;
}

interface FAQPayload {
  question: string;
  question_index?: number;
  is_open: boolean;
}

interface BookingPayload {
  source?: string;
  interaction_source?: string;
}

interface InquiryPayload {
  form_name: string;
  service_interested?: string;
  source?: string;
}

interface ExternalLinkPayload {
  url: string;
  link_text?: string;
  source?: string;
}

interface ScrollDepthPayload {
  depth_percent: 25 | 50 | 75 | 90 | 100;
}

interface ThemeChangePayload {
  theme: string;
  previous_theme?: string;
}

// ─── Duplicate-event guard ────────────────────────────────────────────────────

/**
 * Form events use a per-form-name set to prevent duplicate fires
 * within the same page lifecycle (e.g. double submission).
 */
const _firedFormSubmits = new Set<string>();
const _firedFormSuccesses = new Set<string>();

function formSubmitKey(formName: string): string {
  return `${formName}:${Date.now().toString().slice(0, -3)}`; // 1-second bucket
}

// ─── Singleton ───────────────────────────────────────────────────────────────

class AnalyticsSingleton {
  private static _instance: AnalyticsSingleton | null = null;
  private _initialized = false;

  private constructor() {}

  static getInstance(): AnalyticsSingleton {
    if (!AnalyticsSingleton._instance) {
      AnalyticsSingleton._instance = new AnalyticsSingleton();
    }
    return AnalyticsSingleton._instance;
  }

  /**
   * Call once during app bootstrap (e.g. in a client component that mounts
   * early). Safe to call multiple times — subsequent calls are no-ops.
   */
  init(): void {
    if (this._initialized || !isBrowser()) return;
    this._initialized = true;
    this._log("Analytics initialized", {
      ga4: analyticsConfig.ga4Id,
      meta: analyticsConfig.metaPixelId || "not configured",
      gads: analyticsConfig.googleAdsId || "not configured",
    });
  }

  /**
   * Core tracking method. All events funnel through here.
   *
   * In development the event is logged to the console.
   * In production all events go directly to GA4 via gtag().
   *
   * Unknown event names are rejected in development with a warning.
   */
  track(eventName: EventName, payload: TrackPayload = {}): void {
    // Validate event name
    if (!EVENT_SET.has(eventName)) {
      this._warn(`Unknown event name: "${eventName}". Add it to events.ts first.`);
      return;
    }

    if (!isBrowser()) return; // SSR guard

    const normalized = normalizePayload(eventName, payload);

    this._log(`Event: ${eventName}`, normalized);

    // ── Route to adapters ─────────────────────────────────────────────────
    // All events go directly to GA4 via gtag().
    sendGA4Event(eventName, normalized);

    // Meta Pixel (only if pixel ID is configured)
    if (analyticsConfig.metaPixelId) {
      sendMetaEvent(eventName, normalized);
    }

    // Google Ads conversions (only if ads ID is configured)
    if (analyticsConfig.googleAdsId) {
      sendGAdsConversion(eventName, normalized);
    }
  }

  // ── Semantic helpers ──────────────────────────────────────────────────────

  trackPageView(overrides: Partial<TrackPayload> = {}): void {
    this.track(EVENTS.PAGE_VIEW, {
      event_category: "navigation",
      interaction_type: "page_view",
      ...overrides,
    });
  }

  trackCTA(payload: CTAPayload): void {
    this.track(EVENTS.CTA_CLICK, {
      event_category: "engagement",
      event_label: payload.cta_name,
      interaction_type: "cta_click",
      ...payload,
    });
  }

  trackWhatsAppClick(payload: WhatsAppPayload): void {
    this.track(EVENTS.WHATSAPP_CLICK, {
      event_category: "contact",
      event_label: `whatsapp_${payload.source}`,
      interaction_type: "whatsapp",
      phone_number: "+917310777430",
      button_name: "chat_on_whatsapp",
      ...payload,
    });
  }

  trackContactClick(payload: ContactPayload): void {
    this.track(EVENTS.CONTACT_CLICK, {
      event_category: "contact",
      event_label: `contact_${payload.source}`,
      interaction_type: "contact",
      ...payload,
    });
  }

  trackCallClick(payload: CallPayload): void {
    this.track(EVENTS.CALL_CLICK, {
      event_category: "contact",
      event_label: `call_${payload.source}`,
      interaction_type: "phone_call",
      phone_number: payload.phone_number ?? "+917310777430",
      ...payload,
    });
  }

  trackEmailClick(payload: EmailPayload): void {
    this.track(EVENTS.EMAIL_CLICK, {
      event_category: "contact",
      event_label: `email_${payload.source}`,
      interaction_type: "email",
      ...payload,
    });
  }

  trackFormView(payload: FormPayload): void {
    this.track(EVENTS.FORM_VIEW, {
      event_category: "form",
      event_label: payload.form_name,
      interaction_type: "form_view",
      ...payload,
    });
  }

  trackFormStart(payload: FormPayload): void {
    this.track(EVENTS.FORM_START, {
      event_category: "form",
      event_label: payload.form_name,
      interaction_type: "form_interaction",
      ...payload,
    });
  }

  trackFormSubmit(payload: FormPayload): void {
    // Prevent duplicate submit events within the same second
    const key = formSubmitKey(payload.form_name);
    if (_firedFormSubmits.has(key)) return;
    _firedFormSubmits.add(key);
    setTimeout(() => _firedFormSubmits.delete(key), 1500);

    this.track(EVENTS.FORM_SUBMIT, {
      event_category: "form",
      event_label: payload.form_name,
      interaction_type: "form_submission",
      ...payload,
    });
  }

  trackFormSuccess(payload: InquiryPayload): void {
    // Prevent duplicate success events
    const key = `${payload.form_name}:success`;
    if (_firedFormSuccesses.has(key)) return;
    _firedFormSuccesses.add(key);
    setTimeout(() => _firedFormSuccesses.delete(key), 3000);

    this.track(EVENTS.FORM_SUCCESS, {
      event_category: "form",
      event_label: payload.form_name,
      interaction_type: "form_success",
      ...payload,
    });

    // Also fire INQUIRY_GENERATED as a business-level conversion
    this.track(EVENTS.INQUIRY_GENERATED, {
      event_category: "conversion",
      event_label: payload.form_name,
      interaction_type: "inquiry",
      ...payload,
    });
  }

  trackFormError(payload: FormPayload): void {
    this.track(EVENTS.FORM_ERROR, {
      event_category: "form",
      event_label: `${payload.form_name}_error`,
      interaction_type: "form_error",
      ...payload,
    });
  }

  trackBookingClick(payload: BookingPayload): void {
    this.track(EVENTS.BOOKING_CLICK, {
      event_category: "conversion",
      event_label: "booking_cta",
      interaction_type: "booking",
      ...payload,
    });
  }

  trackNavigation(payload: NavigationPayload): void {
    this.track(EVENTS.NAVIGATION_CLICK, {
      event_category: "navigation",
      event_label: payload.link_text,
      interaction_type: "navigation",
      ...payload,
    });
  }

  trackServiceClick(payload: ServicePayload): void {
    this.track(EVENTS.SERVICE_CLICK, {
      event_category: "engagement",
      event_label: payload.service_name,
      interaction_type: "service_selection",
      ...payload,
    });
  }

  trackFAQClick(payload: FAQPayload): void {
    this.track(EVENTS.FAQ_CLICK, {
      event_category: "engagement",
      event_label: payload.question.substring(0, 80),
      interaction_type: "accordion",
      ...payload,
    });
  }

  trackExternalLink(payload: ExternalLinkPayload): void {
    this.track(EVENTS.EXTERNAL_LINK_CLICK, {
      event_category: "outbound",
      event_label: payload.url,
      interaction_type: "external_link",
      ...payload,
    });
  }

  trackScrollDepth(payload: ScrollDepthPayload): void {
    this.track(EVENTS.SCROLL_DEPTH, {
      event_category: "engagement",
      event_label: `${payload.depth_percent}%`,
      interaction_type: "scroll",
      ...payload,
    });
  }

  trackThemeChange(payload: ThemeChangePayload): void {
    this.track(EVENTS.THEME_CHANGE, {
      event_category: "ui",
      event_label: payload.theme,
      interaction_type: "theme_switch",
      ...payload,
    });
  }

  // ── Internal ──────────────────────────────────────────────────────────────

  private _log(message: string, data?: unknown): void {
    if (analyticsConfig.debugMode || analyticsConfig.isDev) {
      console.log(
        `%c[Analytics] ${message}`,
        "color:#f5c200;font-weight:bold;background:#111;padding:2px 6px;border-radius:3px",
        data ?? ""
      );
    }
  }

  private _warn(message: string): void {
    if (analyticsConfig.isDev) {
      console.warn(
        `%c[Analytics] ${message}`,
        "color:#ff6b6b;font-weight:bold;background:#111;padding:2px 6px;border-radius:3px"
      );
    }
  }
}

// Export the single shared instance
export const Analytics = AnalyticsSingleton.getInstance();
