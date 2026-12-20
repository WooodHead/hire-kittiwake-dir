// Production browser analytics guard and unified event helpers.
export const GA4_ID = "G-L2ZKRC9SKG";
export const CLARITY_ID = "wder27n1t7";
export const PROD_HOST = "hirekittiwake.windseed.app";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function isProdHumanBrowser(): boolean {
  if (typeof window === "undefined") return false;
  if (window.location.hostname !== PROD_HOST) return false;
  if (navigator.webdriver) return false;
  const ua = navigator.userAgent || "";
  if (/HeadlessChrome|Playwright|Puppeteer|Googlebot|Bingbot|crawler|spider/i.test(ua)) return false;
  return true;
}

export function trackEvent(eventName: string, meta: Record<string, string | number | boolean> = {}): void {
  if (!isProdHumanBrowser()) return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, meta);
    }
    const payload = JSON.stringify({
      api_key: "phc_windseed_proxy",
      event: eventName,
      properties: {
        distinct_id: getOrCreateDistinctId(),
        site: PROD_HOST,
        path: window.location.pathname,
        ...meta,
      },
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/ph/capture/", new Blob([payload], { type: "application/json" }));
    }
    fetch("/api/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName,
        routePath: window.location.pathname,
        locale: document.documentElement.lang || "en",
        meta,
      }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Ignore telemetry network errors.
  }
}

function getOrCreateDistinctId(): string {
  try {
    const key = "hk_visitor_id";
    let id = window.localStorage.getItem(key);
    if (!id) {
      id = `hk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "hk_anon";
  }
}
