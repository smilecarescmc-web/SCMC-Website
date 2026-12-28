"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

const SITE_ORIGIN = "https://smilecare.ae";

export type BreadcrumbItem = {
  label: string;
  /** Locale-independent path such as "/services" or "/services/dental". */
  path: string;
};

function localizedUrl(path: string, locale: "en" | "ar") {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

export function Breadcrumbs({
  items,
  locale,
  className = "",
}: {
  items: readonly BreadcrumbItem[];
  locale: "en" | "ar";
  className?: string;
}) {
  if (!items.length) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${SITE_ORIGIN}${localizedUrl(item.path, locale)}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <nav
        className={`scmc-breadcrumbs ${className}`.trim()}
        aria-label={locale === "ar" ? "مسار التنقل" : "Breadcrumb"}
      >
        <ol>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={`${item.path}-${index}`}>
                {isLast ? (
                  <span aria-current="page">{item.label}</span>
                ) : (
                  <Link href={localizedUrl(item.path, locale)}>{item.label}</Link>
                )}
                {!isLast ? <ChevronRight size={12} aria-hidden="true" className="scmc-breadcrumbs__sep" /> : null}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
