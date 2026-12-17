/**
 * Payload normalization.
 *
 * Every event payload is run through normalizePayload() before it reaches
 * any tracking adapter. This ensures a consistent shape and strips any
 * fields that must never appear in analytics data.
 */

import { analyticsConfig, isBrowser } from "./config";
import type { EventName } from "./events";

/** Fields that are never allowed in a payload regardless of what the caller passes. */
const BLOCKED_KEYS = new Set([
  "password",
  "token",
  "secret",
  "credit_card",
  "card_number",
  "cvv",
  "ssn",
  "national_id",
]);

export interface BasePayload {
  event_name?: string;
  event_category?: string;
  event_label?: string;
  page_path?: string;
  page_title?: string;
  page_location?: string;
  timestamp?: number;
  app_version?: string;
  platform?: string;
  interaction_type?: string;
  interaction_source?: string;
  component_name?: string;
  element_id?: string;
  [key: string]: unknown;
}

function safePagePath(): string {
  return isBrowser() ? window.location.pathname : "";
}

function safePageTitle(): string {
  return isBrowser() ? document.title : "";
}

function safePageLocation(): string {
  if (!isBrowser()) return "";
  const url = new URL(window.location.href);
  // Only keep utm_* params — drop everything else
  const safe = new URL(url.origin + url.pathname);
  url.searchParams.forEach((v, k) => {
    if (k.startsWith("utm_") || k === "ref") safe.searchParams.set(k, v);
  });
  return safe.toString();
}

/**
 * Merges caller-supplied payload with standard fields,
 * removes blocked keys, and returns the normalized object.
 */
export function normalizePayload(
  eventName: EventName,
  callerPayload: Record<string, unknown> = {}
): Record<string, unknown> {
  const base: BasePayload = {
    event_name: eventName,
    page_path: safePagePath(),
    page_title: safePageTitle(),
    page_location: safePageLocation(),
    timestamp: Date.now(),
    app_version: analyticsConfig.appVersion,
    platform: "web",
  };

  const merged: Record<string, unknown> = { ...base, ...callerPayload };

  // Strip blocked / sensitive keys
  for (const key of BLOCKED_KEYS) {
    delete merged[key];
  }

  return merged;
}
