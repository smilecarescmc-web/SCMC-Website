"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    gtag?: (...args: [string, ...unknown[]]) => void;
  }
}

export function SCMCGoogleAnalyticsPageViews() {
  const pathname = usePathname();

  useEffect(() => {
    const locale = pathname?.startsWith("/ar") ? "ar" : "en";
    window.gtag?.("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
      locale,
    });
  }, [pathname]);

  return null;
}
