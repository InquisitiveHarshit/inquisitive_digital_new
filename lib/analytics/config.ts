export const analyticsConfig = {
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID ?? "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "",
  googleAdsId: process.env.NEXT_PUBLIC_GADS_ID ?? "",
  appVersion: process.env.NEXT_PUBLIC_APP_VERSION ?? "1.0.0",
  isDev: process.env.NODE_ENV === "development",
  debugMode: process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "true",
} as const;

/**
 * isBrowser is a FUNCTION, not a property baked at module load time.
 * The config object is evaluated during SSR where window doesn't exist.
 */
export function isBrowser(): boolean {
  return typeof window !== "undefined";
}
