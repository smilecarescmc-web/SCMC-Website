"use client";
import { useCmsText } from "@/components/CmsContent";


import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScmcFrame } from "@/components/ScmcFrame";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useScmcLocale } from "@/lib/locale-client";
import type { SanityDoctor } from "@/sanity/lib/fetchers";

export function DoctorsClientView({ doctors }: { doctors: SanityDoctor[] }) {
  const cmsText = useCmsText();
  const { ar, locale, href } = useScmcLocale();

  return (
    <ScmcFrame>
      <section className="scmc-inner-hero">
        <div className="scmc-shell">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: cmsText("Home", "الرئيسية"), path: "/" },
              { label: cmsText("Doctors", "الأطباء"), path: "/doctors" },
            ]}
          />
          <div className="scmc-inner-hero__grid">
            <div>
              <p className="scmc-eyebrow">{cmsText("MEDICAL TEAM", "الفريق الطبي")}</p>
              <h1>{cmsText("Meet the people behind the care.", "تعرّفوا إلى الفريق الذي يقف خلف رعايتكم.")}</h1>
            </div>
            <p>
              {cmsText("A multidisciplinary team spanning general and specialist dentistry, endodontics and oral surgery in one coordinated patient experience.", "فريق متعدد التخصصات يجمع طب الأسنان العام والتخصصي وعلاج الجذور وجراحة الفم ضمن تجربة مريض واحدة.")}
            </p>
          </div>
        </div>
      </section>

      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell scmc-doctor-directory scmc-doctor-directory--v21">
          {doctors.map((doctor, index) => (
            <Link href={href(`/doctors/${doctor.slug}`)} className="scmc-doctor-card" key={doctor.slug}>
              <div className="scmc-doctor-card__media">
                <Image
                  src={doctor.image}
                  alt={ar ? doctor.nameAr : doctor.nameEn}
                  fill
                  sizes="(max-width: 680px) 50vw, (max-width: 1120px) 33vw, 25vw"
                  quality={58}
                  priority={index < 2}
                  loading={index < 4 ? "eager" : "lazy"}
                  fetchPriority={index < 2 ? "high" : "auto"}
                  className="scmc-doctor-portrait"
                />
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="scmc-doctor-card__body">
                <p>{ar ? doctor.specialtyAr : doctor.specialtyEn}</p>
                <h2>{ar ? doctor.nameAr : doctor.nameEn}</h2>
                <span>{cmsText("View profile", "عرض الملف الطبي")} <ArrowUpRight size={11} /></span>
              </div>
            </Link>
          ))}
        </div>

        <div className="scmc-shell scmc-directory-cta">
          <div>
            <p className="scmc-eyebrow">{cmsText("APPOINTMENTS", "الحجز")}</p>
            <h2>{cmsText("Not sure which specialist is right for you?", "غير متأكد من الاختصاصي المناسب؟")}</h2>
          </div>
          <Link href={href("/contact#appointment")} className="scmc-button scmc-button--primary">
            {cmsText("Request appointment", "اطلب المساعدة في الحجز")} <ArrowUpRight size={13} />
          </Link>
        </div>
      </section>
    </ScmcFrame>
  );
}
