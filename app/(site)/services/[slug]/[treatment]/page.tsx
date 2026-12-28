import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTreatment, treatmentPath, treatments } from "@/lib/treatments";
import { getScmcMetadata } from "@/lib/seo";
import { getBlogPosts } from "@/sanity/lib/fetchers";
import { TreatmentPage } from "@/components/TreatmentPage";

export const revalidate = 300;

export async function generateStaticParams() {
  return treatments.map((treatment) => ({
    slug: treatment.department,
    treatment: treatment.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; treatment: string }>;
}): Promise<Metadata> {
  const { slug, treatment: treatmentSlug } = await params;
  const item = getTreatment(slug, treatmentSlug);
  if (!item) return {};

  const locale = (await headers()).get("x-scmc-locale") === "ar" ? "ar" : "en";
  return getScmcMetadata({
    title: item.metaTitle[locale],
    description: item.metaDescription[locale],
    keywords: [item.primaryKeyword[locale], ...item.secondaryKeywords[locale]],
    pathOverride: treatmentPath(item),
  });
}

export default async function TreatmentLandingPage({
  params,
}: {
  params: Promise<{ slug: string; treatment: string }>;
}) {
  const { slug, treatment: treatmentSlug } = await params;
  const item = getTreatment(slug, treatmentSlug);
  if (!item) notFound();

  const posts = await getBlogPosts();
  const articleLinks = item.articles
    .map((blogSlug) => {
      const post = posts.find((p) => p.slug === blogSlug);
      if (!post) return null;
      return {
        slug: post.slug,
        titleEn: post.titleEn,
        titleAr: post.titleAr,
        hasArabic: Boolean(post.contentAr || post.rawHtmlAr),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return <TreatmentPage treatment={item} articleLinks={articleLinks} />;
}
