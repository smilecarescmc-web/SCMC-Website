import { notFound } from "next/navigation";
import { getDoctorBySlug, getDoctors } from "@/sanity/lib/fetchers";
import { OfficialDoctorPage } from "@/components/OfficialDoctorPage";
import { getScmcMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { headers } from "next/headers";

export const revalidate = 60;

export async function generateStaticParams() {
  const doctors = await getDoctors();
  return doctors.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doctor = await getDoctorBySlug(slug);
  if (!doctor) return {};
  const locale = (await headers()).get("x-scmc-locale") === "ar" ? "ar" : "en";
  const seoTitle = locale === "ar" ? doctor.seo?.metaTitleAr : doctor.seo?.metaTitleEn;
  const seoDescription = locale === "ar" ? doctor.seo?.metaDescriptionAr : doctor.seo?.metaDescriptionEn;

  return getScmcMetadata({
    title: seoTitle || `${doctor.nameEn} | Smile Care Medical Center`,
    description: seoDescription || doctor.noteEn,
  });
}

export default async function DynamicDoctorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doctor = await getDoctorBySlug(slug);
  if (!doctor) notFound();

  return <OfficialDoctorPage slug={slug} initialDoctor={doctor} />;
}
