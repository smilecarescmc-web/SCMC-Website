import { client } from "@/sanity/lib/client";
import { departments } from "@/lib/departments";
import { treatmentPath, treatments } from "@/lib/treatments";

export const BASE_SITE_URL = "https://smilecare.ae";

const baseRoutes = [
  "",
  "/services",
  "/doctors",
  "/about",
  "/contact",
  "/blog",
  "/faqs",
  "/clinic-gallery",
  "/events",
  "/privacy-policy",
] as const;

export type SitemapCategory = "static" | "service" | "treatment" | "doctor" | "article";

export type SitemapEntry = {
  path: string;
  url: string;
  locale: "en" | "ar";
  category: SitemapCategory;
  lastModified: Date;
  changeFrequency: "weekly" | "monthly";
  priority: number;
  alternates: {
    languages: Record<string, string>;
  };
};

type SitemapDoc = { slug: string; updatedAt?: string; hasArabic?: boolean };

export function getSitemapSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  return BASE_SITE_URL;
}

export async function getSitemapEntries({ fresh = false }: { fresh?: boolean } = {}): Promise<{
  site: string;
  sitemapUrl: string;
  entries: SitemapEntry[];
  counts: {
    total: number;
    en: number;
    ar: number;
    static: number;
    service: number;
    treatment: number;
    doctor: number;
    article: number;
  };
  sanityConnected: boolean;
}> {
  const site = getSitemapSiteUrl();
  const queryClient = fresh
    ? client.withConfig({ useCdn: false, perspective: "published" })
    : client.withConfig({ useCdn: false, perspective: "published" });

  let sanityConnected = true;
  const [doctors, blogPosts, services] = await queryClient
    .fetch<[SitemapDoc[], SitemapDoc[], SitemapDoc[]]>(
      `[
        *[_type == "doctor" && isActive != false && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt},
        *[_type == "post" && isActive != false && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt, "hasArabic": defined(titleAr) || defined(rawHtmlAr)},
        *[_type == "service" && isActive != false && defined(slug.current)]{"slug": coalesce(route, "/services/" + slug.current), "updatedAt": _updatedAt}
      ]`,
      {},
      fresh ? { cache: "no-store" } : { next: { revalidate: 300 } },
    )
    .catch(() => {
      sanityConnected = false;
      return [[], [], []] as [SitemapDoc[], SitemapDoc[], SitemapDoc[]];
    });

  const servicePaths = new Set<string>([
    ...departments.map((department) => department.route),
    ...services.map((service) => (service.slug.startsWith("/") ? service.slug : `/services/${service.slug}`)),
  ]);

  type RawRoute = { path: string; category: SitemapCategory; lastModified?: Date; hasArabic: boolean };

  const routes: RawRoute[] = [
    ...baseRoutes.map((path) => ({ path, category: "static" as const, hasArabic: true })),
    ...[...servicePaths].map((path) => {
      const match = services.find((service) => (service.slug.startsWith("/") ? service.slug : `/services/${service.slug}`) === path);
      return {
        path,
        category: "service" as const,
        lastModified: match?.updatedAt ? new Date(match.updatedAt) : undefined,
        hasArabic: true,
      };
    }),
    ...treatments.map((treatment) => ({ path: treatmentPath(treatment), category: "treatment" as const, hasArabic: true })),
    ...doctors.map((doctor) => ({
      path: "/doctors/" + doctor.slug,
      category: "doctor" as const,
      lastModified: doctor.updatedAt ? new Date(doctor.updatedAt) : undefined,
      hasArabic: true,
    })),
    ...blogPosts.map((article) => ({
      path: "/blog/" + article.slug,
      category: "article" as const,
      lastModified: article.updatedAt ? new Date(article.updatedAt) : undefined,
      hasArabic: Boolean(article.hasArabic),
    })),
  ];

  const now = new Date();
  const entries: SitemapEntry[] = [];

  for (const { path, category, lastModified, hasArabic } of routes) {
    const isRoot = path === "" || path === "/";
    const clean = isRoot ? "" : path;
    const en = `${site}/en${clean}`;
    const ar = `${site}/ar${clean}`;
    const modDate = lastModified && !Number.isNaN(lastModified.getTime()) ? lastModified : now;

    const priority = isRoot ? 1.0 : category === "doctor" || category === "service" || category === "treatment" ? 0.8 : 0.7;
    const changeFrequency = category === "article" ? "monthly" : "weekly";

    const languages: Record<string, string> = {
      en,
      "x-default": en,
      ...(hasArabic ? { ar } : {}),
    };

    entries.push({
      path: clean || "/",
      url: en,
      locale: "en",
      category,
      lastModified: modDate,
      changeFrequency,
      priority,
      alternates: { languages },
    });

    if (hasArabic) {
      entries.push({
        path: clean || "/",
        url: ar,
        locale: "ar",
        category,
        lastModified: modDate,
        changeFrequency,
        priority,
        alternates: { languages },
      });
    }
  }

  const counts = {
    total: entries.length,
    en: entries.filter((e) => e.locale === "en").length,
    ar: entries.filter((e) => e.locale === "ar").length,
    static: entries.filter((e) => e.category === "static").length,
    service: entries.filter((e) => e.category === "service").length,
    treatment: entries.filter((e) => e.category === "treatment").length,
    doctor: entries.filter((e) => e.category === "doctor").length,
    article: entries.filter((e) => e.category === "article").length,
  };

  return {
    site,
    sitemapUrl: `${site}/sitemap.xml`,
    entries,
    counts,
    sanityConnected,
  };
}
