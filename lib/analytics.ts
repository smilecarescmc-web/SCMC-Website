export type ServiceTrackingPayload = {
  service_slug: string;
  locale: "en" | "ar";
  page_path: string;
  department_slug?: string;
};

declare global {
  interface Window {
    gtag?: (...args: [string, ...unknown[]]) => void;
    dataLayer?: Array<Record<string, unknown>>;
  }
}

function sendAnalyticsEvent(eventName: string, params: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", eventName, params);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...params });
  } catch {
    // Analytics must never interrupt navigation or rendering.
  }
}

export function trackServiceView(payload: ServiceTrackingPayload) {
  sendAnalyticsEvent("service_view", payload);
}

export function trackServiceClick(payload: ServiceTrackingPayload & { target_path?: string }) {
  sendAnalyticsEvent("service_click", payload);
}

export function trackBookingClick(payload: { locale: "en" | "ar"; page_path: string; service_slug?: string; channel: "form" | "whatsapp" | "phone" }) {
  sendAnalyticsEvent("booking_cta_click", payload);
}
