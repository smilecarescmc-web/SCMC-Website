import type { Metadata } from "next";
import { headers } from "next/headers";
import { getServiceByKey } from "@/sanity/lib/fetchers";
import { getScmcMetadata } from "@/lib/seo";
import { getDepartment } from "@/lib/departments";

export async function getDepartmentMetadata(slug: string): Promise<Metadata> {
  const service = await getServiceByKey(slug);
  const dept = getDepartment(slug);
  const locale = (await headers()).get("x-scmc-locale") === "ar" ? "ar" : "en";

  const seoTitle = locale === "ar" ? service?.seo?.metaTitleAr : service?.seo?.metaTitleEn;
  const seoDescription = locale === "ar" ? service?.seo?.metaDescriptionAr : service?.seo?.metaDescriptionEn;
  const primaryKw = locale === "ar" ? service?.seo?.primaryKeywordAr : service?.seo?.primaryKeywordEn;
  const secondaryKw = locale === "ar" ? service?.seo?.secondaryKeywordsAr : service?.seo?.secondaryKeywordsEn;
  const normalizedSecondary = Array.isArray(secondaryKw)
    ? secondaryKw
    : typeof secondaryKw === "string"
      ? secondaryKw.split(/[,،]+/).map((k) => k.trim()).filter(Boolean)
      : [];

  const fallbackPrimary = dept ? dept.primaryKeyword[locale] : undefined;
  const fallbackSecondary = dept ? [...dept.secondaryKeywords[locale]] : [];

  const title = seoTitle || undefined;
  const description = seoDescription || undefined;

  const keywords = [...new Set([
    ...(primaryKw?.trim() ? [primaryKw.trim()] : fallbackPrimary ? [fallbackPrimary] : []),
    ...normalizedSecondary,
    ...fallbackSecondary,
  ])];

  const base = await getScmcMetadata({
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
  });

  return base;
}
