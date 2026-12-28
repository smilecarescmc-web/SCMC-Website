"use client";
import { useCmsText } from "@/components/CmsContent";


import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useScmcLocale } from "@/lib/locale-client";
import { ScmcFrame } from "@/components/ScmcFrame";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { officialDoctors } from "@/lib/officialDoctors";
import type { SanityDoctor } from "@/sanity/lib/fetchers";

type Doctor = {
  slug: string;
  nameEn: string;
  nameAr: string;
  specialtyEn: string;
  specialtyAr: string;
  sourceUrl: string;
  fetchedUrl: string;
  image: string;
  contentEn: string;
  contentAr: string;
  hasOfficialArabic: boolean;
};

function biographyText(value: unknown, fallback: string) {
  if (typeof value === "string" && value.trim()) return value;
  if (!Array.isArray(value)) return fallback;
  const paragraphs = value.flatMap((block: any) => {
    if (block?._type !== "block" || !Array.isArray(block.children)) return [];
    const text = block.children.map((child: any) => typeof child.text === "string" ? child.text : "").join("").trim();
    return text ? [text] : [];
  });
  return paragraphs.length ? paragraphs.join("\n") : fallback;
}

export function OfficialDoctorPage({
  slug,
  initialDoctor,
}: {
  slug: string;
  initialDoctor?: SanityDoctor | null;
}) {
  const cmsText = useCmsText();
  const { ar, locale, href } = useScmcLocale();

  const summaryFallback = useMemo<Doctor | null>(() => {
    if (initialDoctor) {
      return {
        slug: initialDoctor.slug,
        nameEn: initialDoctor.nameEn,
        nameAr: initialDoctor.nameAr,
        specialtyEn: initialDoctor.specialtyEn,
        specialtyAr: initialDoctor.specialtyAr,
        sourceUrl: initialDoctor.sourceUrl || "",
        fetchedUrl: "",
        image: initialDoctor.image,
        contentEn: biographyText(initialDoctor.bioEn, initialDoctor.noteEn),
        contentAr: biographyText(initialDoctor.bioAr, initialDoctor.noteAr),
        hasOfficialArabic: Boolean(initialDoctor.bioAr || initialDoctor.noteAr),
      };
    }

    const summary = officialDoctors.find((item) => item.slug === slug);
    if (!summary) return null;

    return {
      slug: summary.slug,
      nameEn: summary.nameEn,
      nameAr: summary.nameAr,
      specialtyEn: summary.specialtyEn,
      specialtyAr: summary.specialtyAr,
      sourceUrl: "",
      fetchedUrl: "",
      image: summary.image,
      contentEn: summary.noteEn,
      contentAr: summary.noteAr,
      hasOfficialArabic: false,
    };
  }, [slug, initialDoctor]);

  const [doctor, setDoctor] = useState<Doctor | null>(summaryFallback);

  useEffect(() => {
    if (initialDoctor?._id) {
      setDoctor(summaryFallback);
      return;
    }
    let alive = true;
    fetch("/data/official-doctors.json", { cache: "force-cache" })
      .then((r) => r.json())
      .then((rows: Doctor[]) => {
        if (!alive) return;
        setDoctor(rows.find((d) => d.slug === slug) || summaryFallback);
      })
      .catch(() => {
        if (alive) setDoctor(summaryFallback);
      });

    return () => { alive = false; };
  }, [slug, initialDoctor?._id, summaryFallback]);

  const paragraphs = useMemo(() => {
    if (!doctor) return [];
    const content = ar && doctor.contentAr ? doctor.contentAr : doctor.contentEn;
    return content.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  }, [doctor, ar]);

  if (!doctor) {
    return (
      <ScmcFrame>
        <section className="scmc-profile-loading">{cmsText("Loading doctor profile…", "جارٍ تحميل الملف الطبي…")}</section>
      </ScmcFrame>
    );
  }

  const name = ar ? doctor.nameAr : doctor.nameEn;
  const specialty = ar ? doctor.specialtyAr : doctor.specialtyEn;

  return (
    <ScmcFrame>
      <section className="scmc-profile-hero">
        <div className="scmc-shell">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: cmsText("Home", "الرئيسية"), path: "/" },
              { label: cmsText("Doctors", "الأطباء"), path: "/doctors" },
              { label: name, path: `/doctors/${doctor.slug}` },
            ]}
          />
          <div className="scmc-profile-hero__grid">
          <figure className="scmc-profile-hero__media">
            <Image src={doctor.image} alt={name} fill sizes="(max-width: 820px) 100vw, 42vw" priority className="scmc-profile-portrait" />
          </figure>

          <div className="scmc-profile-hero__copy">
            <Link className="scmc-profile-back" href={href("/doctors")}>{cmsText("Back to doctors", "العودة إلى الأطباء")}</Link>
            <p className="scmc-eyebrow">{cmsText("MEDICAL TEAM", "الفريق الطبي")}</p>
            <h1>{name}</h1>
            <p className="scmc-profile-specialty">{specialty}</p>
            <div className="scmc-action-row">
              <Link className="scmc-button scmc-button--primary" href={href("/contact#appointment")}>
                {cmsText("Book appointment", "احجز موعداً")} <ArrowUpRight size={13} />
              </Link>
              <a className="scmc-button scmc-button--ghost" href="https://wa.me/97172282080" target="_blank" rel="noreferrer">{cmsText("WhatsApp", "واتساب")}</a>
            </div>
            <div className="scmc-meta-row">
              <span>MOHAP 5080</span>
              <span>{cmsText("RAS AL KHAIMAH", "رأس الخيمة")}</span>
            </div>
          </div>
          </div>
        </div>
      </section>

      <section className="scmc-section">
        <div className="scmc-shell scmc-profile-body">
          <aside>
            <p className="scmc-eyebrow">{cmsText("BIOGRAPHY", "السيرة الذاتية")}</p>
            <strong>{specialty}</strong>
          </aside>
          <article>
            {paragraphs.map((p, i) => p.startsWith("•") ? <p key={i} className="is-bullet">{p}</p> : <p key={i}>{p}</p>)}
          </article>
        </div>
      </section>

      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell scmc-cta-panel">
          <div>
            <p className="scmc-eyebrow">{cmsText("SMILE CARE MEDICAL CENTER", "سمايل كير الطبي")}</p>
            <h2>{cmsText("Personal care, at every step.", "رعاية شخصية، في كل خطوة.")}</h2>
          </div>
          <Link className="scmc-button scmc-button--primary" href={href("/contact#appointment")}>
            {cmsText("Request appointment", "طلب موعد")} <ArrowUpRight size={13} />
          </Link>
        </div>
      </section>
    </ScmcFrame>
  );
}
