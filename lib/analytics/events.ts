/**
 * Centralized event registry.
 *
 * All analytics event names live here. Never use raw strings at call sites.
 * Adding a new event means adding it here first — unknown events are rejected
 * by the analytics singleton in development.
 */

export const EVENTS = {
  // ── Page ────────────────────────────────────────────────────────────────
  PAGE_VIEW: "page_view",

  // ── CTA ─────────────────────────────────────────────────────────────────
  CTA_CLICK: "cta_click",

  // ── Contact channels ────────────────────────────────────────────────────
  WHATSAPP_CLICK: "whatsapp_click",
  CONTACT_CLICK: "contact_click",
  CALL_CLICK: "call_click",
  EMAIL_CLICK: "email_click",

  // ── Forms ───────────────────────────────────────────────────────────────
  FORM_VIEW: "form_view",
  FORM_START: "form_start",
  FORM_SUBMIT: "form_submit",
  FORM_SUCCESS: "form_success",
  FORM_ERROR: "form_error",

  // ── Booking / inquiry ────────────────────────────────────────────────────
  BOOKING_CLICK: "booking_click",
  INQUIRY_GENERATED: "inquiry_generated",

  // ── Auth ─────────────────────────────────────────────────────────────────
  LOGIN_CLICK: "login_click",
  SIGNUP_CLICK: "signup_click",

  // ── Commerce ─────────────────────────────────────────────────────────────
  PURCHASE: "purchase",
  PAYMENT_FAILURE: "payment_failure",

  // ── Navigation & UI ──────────────────────────────────────────────────────
  NAVIGATION_CLICK: "navigation_click",
  EXTERNAL_LINK_CLICK: "external_link_click",
  DOWNLOAD_CLICK: "download_click",
  SEARCH: "search",
  SCROLL_DEPTH: "scroll_depth",
  TAB_CHANGE: "tab_change",
  MODAL_OPEN: "modal_open",
  MODAL_CLOSE: "modal_close",
  FAQ_CLICK: "faq_click",

  // ── Video ─────────────────────────────────────────────────────────────────
  VIDEO_PLAY: "video_play",
  VIDEO_COMPLETE: "video_complete",

  // ── App-specific ──────────────────────────────────────────────────────────
  SERVICE_CLICK: "service_click",
  THEME_CHANGE: "theme_change",
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

/** Set used for O(1) validation */
export const EVENT_SET = new Set<string>(Object.values(EVENTS));
