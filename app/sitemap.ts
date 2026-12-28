import type { MetadataRoute } from "next";
import { client } from "@/sanity/lib/client";
import { departments } from "@/lib/departments";
import { treatmentPath, treatments } from "@/lib/treatments";

const BASE_URL = "https://smilecare.ae";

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
];

type SitemapRoute = {
  path: string;
  lastModified?: Date;
  hasArabic: boolean;
};

function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  return BASE_URL;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = siteUrl();
  const [doctors, blogPosts, services] = await client.fetch<[SitemapDoc[], SitemapDoc[], SitemapDoc[]]>(
    `[
      *[_type == "doctor" && isActive != false && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt},
      *[_type == "post" && isActive != false && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt, "hasArabic": defined(titleAr) || defined(rawHtmlAr)},
      *[_type == "service" && isActive != false && defined(slug.current)]{"slug": coalesce(route, "/services/" + slug.current), "updatedAt": _updatedAt}
    ]`,
    {},
    {next: {revalidate: 300}},
  ).catch(() => [[], [], []] as [SitemapDoc[], SitemapDoc[], SitemapDoc[]]);

  const servicePaths = new Set<string>([
    ...departments.map((department) => department.route),
    ...services.map((service) => (service.slug.startsWith("/") ? service.slug : `/services/${service.slug}`)),
  ]);

  const routes: SitemapRoute[] = [
    ...baseRoutes.map((path) => ({ path, hasArabic: true })),
    ...[...servicePaths].map((path) => {
      const match = services.find((service) => (service.slug.startsWith("/") ? service.slug : `/services/${service.slug}`) === path);
      return { path, lastModified: match?.updatedAt ? new Date(match.updatedAt) : undefined, hasArabic: true };
    }),
    ...treatments.map((treatment) => ({ path: treatmentPath(treatment), hasArabic: true })),
    ...doctors.map((doctor) => ({ path: "/doctors/" + doctor.slug, lastModified: doctor.updatedAt ? new Date(doctor.updatedAt) : undefined, hasArabic: true })),
    ...blogPosts.map((article) => ({
      path: "/blog/" + article.slug,
      lastModified: article.updatedAt ? new Date(article.updatedAt) : undefined,
      hasArabic: Boolean(article.hasArabic),
    })),
  ];

  const now = new Date();

  return routes.flatMap(({ path, lastModified, hasArabic }) => {
    const isRoot = path === "" || path === "/";
    const clean = isRoot ? "" : path;
    const en = `${site}/en${clean}`;
    const ar = `${site}/ar${clean}`;
    const modDate = lastModified && !Number.isNaN(lastModified.getTime()) ? lastModified : now;

    const priority = isRoot ? 1.0 : path.startsWith("/doctors/") || path.startsWith("/services/") ? 0.8 : 0.7;
    const changeFrequency = path.startsWith("/blog/") ? ("monthly" as const) : ("weekly" as const);

    const languages: Record<string, string> = {
      en,
      "x-default": en,
    };
    if (hasArabic) {
      languages.ar = ar;
    }

    const entries: MetadataRoute.Sitemap = [
      {
        url: en,
        lastModified: modDate,
        changeFrequency,
        priority,
        alternates: { languages },
      },
    ];

    if (hasArabic) {
      entries.push({
        url: ar,
        lastModified: modDate,
        changeFrequency,
        priority,
        alternates: { languages },
      });
    }

    return entries;
  });
}

type SitemapDoc = {slug: string; updatedAt?: string; hasArabic?: boolean};
