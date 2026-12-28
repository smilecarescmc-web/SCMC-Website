"use client";

import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle, CalendarCheck2, Stethoscope, ChevronDown } from "lucide-react";
import { useEffect } from "react";
import { ScmcFrame } from "@/components/ScmcFrame";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ServiceCardImage } from "@/components/ServiceCardImage";
import { clinic } from "@/lib/scmcFullData";
import { getDepartment } from "@/lib/departments";
import { getTreatmentBySlug, treatmentPath, type TreatmentContent } from "@/lib/treatments";
import { officialDoctors } from "@/lib/officialDoctors";
import { trackBookingClick, trackServiceClick, trackServiceView } from "@/lib/analytics";
import { useScmcLocale } from "@/lib/locale-client";

export type TreatmentArticleLink = {
  slug: string;
  titleEn: string;
  titleAr: string | null;
  hasArabic: boolean;
};

export function TreatmentPage({
  treatment,
  articleLinks,
}: {
  treatment: TreatmentContent;
  articleLinks: readonly TreatmentArticleLink[];
}) {
  const { ar, locale, href } = useScmcLocale();
  const dept = getDepartment(treatment.department);
  const deptName = dept ? dept.name[locale] : treatment.department;
  const pagePath = `/${locale}${treatmentPath(treatment)}`;

  useEffect(() => {
    trackServiceView({
      service_slug: treatment.slug,
      department_slug: treatment.department,
      locale,
      page_path: pagePath,
    });
  }, [treatment.slug, treatment.department, locale, pagePath]);

  const linkedDoctors = treatment.doctors
    .map((slug) => officialDoctors.find((doctor) => doctor.slug === slug))
    .filter((doctor): doctor is NonNullable<typeof doctor> => Boolean(doctor));

  const relatedTreatments = treatment.related
    .map((slug) => getTreatmentBySlug(slug))
    .filter((item): item is TreatmentContent => Boolean(item));

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: treatment.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q[locale],
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a[locale],
      },
    })),
  };

  const whatsappUrl = `https://wa.me/97172282080?text=${encodeURIComponent(
    ar
      ? `مرحباً مركز سمايل كير الطبي، أرغب في حجز استشارة حول ${treatment.name.ar}.`
      : `Hello Smile Care Medical Center, I would like to book a consultation for ${treatment.name.en}.`
  )}`;

  const introParagraphs = treatment.intro[locale].split(/\n{2,}/).filter(Boolean);

  return (
    <ScmcFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
      />

      {/* Section 1: Clear H1 + concise intro tailored to Ras Al Khaimah */}
      <section className="scmc-service-hero scmc-treatment-hero">
        <div className="scmc-shell">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: ar ? "الرئيسية" : "Home", path: "/" },
              { label: ar ? "الخدمات" : "Services", path: "/services" },
              { label: deptName, path: `/services/${treatment.department}` },
              { label: treatment.name[locale], path: treatmentPath(treatment) },
            ]}
          />
          <div className="scmc-service-hero__grid">
            <div className="scmc-service-hero__copy">
              <p className="scmc-eyebrow">
                {deptName} · {ar ? "رأس الخيمة" : "RAS AL KHAIMAH"}
              </p>
              <h1>{treatment.h1[locale]}</h1>
              <div className="scmc-treatment-intro">
                {introParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
              <div className="scmc-action-row">
                <Link
                  href={href("/contact#appointment")}
                  className="scmc-button scmc-button--primary"
                  onClick={() =>
                    trackBookingClick({
                      locale,
                      page_path: pagePath,
                      service_slug: treatment.slug,
                      channel: "form",
                    })
                  }
                >
                  {ar ? "احجز موعداً" : "Book appointment"} <ArrowUpRight size={13} />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="scmc-button scmc-button--ghost"
                  onClick={() =>
                    trackBookingClick({
                      locale,
                      page_path: pagePath,
                      service_slug: treatment.slug,
                      channel: "whatsapp",
                    })
                  }
                >
                  <MessageCircle size={14} aria-hidden="true" />
                  {ar ? "واتساب" : "WhatsApp"}
                </a>
              </div>
            </div>
            <figure className="scmc-service-hero__media">
              <ServiceCardImage
                src={dept?.image || "/assets/smilecare-official/services/dental.webp"}
                alt={dept ? dept.imageAlt[locale] : treatment.h1[locale]}
                sizes="(max-width: 860px) 100vw, 52vw"
                priority
                className="scmc-media-cover"
              />
              <figcaption>
                <span>SMILE CARE</span>
                <small>{ar ? "النخيل · رأس الخيمة · ترخيص 5080" : `AL NAKHEEL · RAK · MOHAP ${clinic.license}`}</small>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Section 2: Consultation & suitability explanation */}
      <section className="scmc-section">
        <div className="scmc-shell scmc-treatment-split">
          <div className="scmc-treatment-card">
            <p className="scmc-eyebrow">{ar ? "ملاءمة العلاج" : "SUITABILITY"}</p>
            <h2>{ar ? "لمن يناسب هذا الإجراء؟" : "Who this consultation is for"}</h2>
            <ul className="scmc-treatment-list">
              {treatment.whoFor[locale].map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="scmc-treatment-card">
            <p className="scmc-eyebrow">{ar ? "رحلة المريض" : "CONSULTATION & CARE"}</p>
            <h2>{ar ? "ماذا تتوقع خلال زيارتك؟" : "What to expect during care"}</h2>
            <ol className="scmc-treatment-list scmc-treatment-list--steps">
              {treatment.whatToExpect[locale].map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Section 4: Actual services offered & clinic location */}
      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell scmc-treatment-offered">
          <div className="scmc-section-copy">
            <p className="scmc-eyebrow">{ar ? "الخدمات المتوفرة" : "WHAT WE OFFER"}</p>
            <h2>{ar ? `${treatment.name.ar} في مركز سمايل كير` : `${treatment.name.en} at Smile Care`}</h2>
            <p>
              {ar
                ? "تُحدَّد ملاءمة العلاج وخطة المتابعة بعد الفحص السريري مع الطبيب المختص في مركزنا بمنطقة النخيل في رأس الخيمة."
                : "Suitability, care options and follow-up timing are confirmed by the treating clinician after assessment at our clinic in Al Nakheel, Ras Al Khaimah."}
            </p>
            <div className="scmc-treatment-location">
              <MapPin size={16} aria-hidden="true" />
              <div>
                <strong>{ar ? "النخيل · رأس الخيمة" : "Al Nakheel · Ras Al Khaimah"}</strong>
                <span>
                  {ar
                    ? "برج حمد، شارع 14B، الطابق الميزانين · السبت – الجمعة 09:00–21:00"
                    : "Hamad Tower, 14B St, Mezzanine Floor · Saturday – Friday, 09:00–21:00"}
                </span>
              </div>
            </div>
          </div>
          <ul className="scmc-treatment-offer-grid">
            {treatment.offered[locale].map((item, idx) => (
              <li key={idx}>
                <span className="scmc-treatment-offer-idx">{String(idx + 1).padStart(2, "0")}</span>
                <p>{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 3: Relevant qualified clinician(s) */}
      {linkedDoctors.length > 0 && (
        <section className="scmc-section">
          <div className="scmc-shell">
            <div className="scmc-section-head">
              <div>
                <p className="scmc-eyebrow">
                  <Stethoscope size={12} aria-hidden="true" style={{ display: "inline", marginInlineEnd: 6, verticalAlign: "-1px" }} />
                  {ar ? "الفريق الطبي" : "CLINICAL TEAM"}
                </p>
                <h2>{ar ? "أطباء مختصون بهذا المجال" : "Clinicians providing this care"}</h2>
              </div>
              <Link href={href("/doctors")} className="scmc-text-link">
                {ar ? "عرض جميع الأطباء" : "Meet all doctors"} <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="scmc-treatment-doctors">
              {linkedDoctors.map((doctor) => (
                <Link key={doctor.slug} href={href(`/doctors/${doctor.slug}`)} className="scmc-treatment-doctor-card">
                  <div className="scmc-treatment-doctor-card__media">
                    <ServiceCardImage
                      src={doctor.image}
                      alt={ar ? doctor.nameAr : doctor.nameEn}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 280px"
                      className="scmc-media-cover"
                    />
                  </div>
                  <div className="scmc-treatment-doctor-card__body">
                    <h3>{ar ? doctor.nameAr : doctor.nameEn}</h3>
                    <span>{ar ? doctor.specialtyAr : doctor.specialtyEn}</span>
                    <p>{ar ? doctor.noteAr : doctor.noteEn}</p>
                    <b>{ar ? "عرض الملف الطبي" : "View profile"} <ArrowUpRight size={12} /></b>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 5: Patient FAQ section */}
      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell scmc-treatment-faq-wrap">
          <div className="scmc-section-copy">
            <p className="scmc-eyebrow">{ar ? "الأسئلة الشائعة" : "PATIENT FAQ"}</p>
            <h2>{ar ? "أسئلة يطرحها المرضى قبل الحجز" : "Common questions before your visit"}</h2>
            <p>
              {ar
                ? "معلومات عامة لمساعدتك على التحضير للاستشارة؛ يُرجى تأكيد التفاصيل الخاصة بحالتك وتغطية التأمين مع فريقنا."
                : "General guidance to help you prepare for your consultation. Confirm clinical suitability and insurance coverage directly with our team."}
            </p>
          </div>
          <div className="scmc-treatment-faqs">
            {treatment.faqs.map((faq, idx) => (
              <details key={idx} className="scmc-treatment-faq" open={idx === 0}>
                <summary>
                  <span>{faq.q[locale]}</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <p>{faq.a[locale]}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Internal links to related treatments and blog articles */}
      {(relatedTreatments.length > 0 || articleLinks.length > 0) && (
        <section className="scmc-section">
          <div className="scmc-shell scmc-treatment-links">
            {relatedTreatments.length > 0 && (
              <div>
                <p className="scmc-eyebrow">{ar ? "علاجات ذات صلة" : "RELATED TREATMENTS"}</p>
                <h2>{ar ? "استكشف خدمات أخرى" : "Explore related care"}</h2>
                <div className="scmc-treatment-link-grid">
                  {relatedTreatments.map((item) => (
                    <Link
                      key={item.slug}
                      href={href(treatmentPath(item))}
                      className="scmc-subservice-card"
                      onClick={() =>
                        trackServiceClick({
                          service_slug: item.slug,
                          department_slug: item.department,
                          locale,
                          page_path: pagePath,
                          target_path: `/${locale}${treatmentPath(item)}`,
                        })
                      }
                    >
                      <div>
                        <h3>{item.name[locale]}</h3>
                        <p>{item.summary[locale]}</p>
                      </div>
                      <span className="scmc-subservice-card__arrow"><ArrowUpRight size={15} /></span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {articleLinks.length > 0 && (
              <div>
                <p className="scmc-eyebrow">{ar ? "قراءة طبية" : "FROM OUR BLOG"}</p>
                <h2>{ar ? "مقالات مفيدة قبل الزيارة" : "Helpful reading"}</h2>
                <div className="scmc-treatment-articles">
                  {articleLinks.map((article) => {
                    const useAr = ar && article.hasArabic && article.titleAr;
                    const articleHref = `/${useAr ? "ar" : "en"}/blog/${article.slug}`;
                    return (
                      <Link key={article.slug} href={articleHref} className="scmc-treatment-article-link">
                        <span>{useAr ? article.titleAr : article.titleEn}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section 7: Clear primary Book Appointment CTA */}
      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell scmc-cta-panel">
          <div>
            <p className="scmc-eyebrow">
              <CalendarCheck2 size={12} aria-hidden="true" style={{ display: "inline", marginInlineEnd: 6, verticalAlign: "-1px" }} />
              {ar ? "احجز استشارتك" : "BOOK AN APPOINTMENT"}
            </p>
            <h2>{ar ? "هل ترغب في مناقشة حالتك مع فريقنا؟" : "Ready to speak with our clinical team?"}</h2>
            <p>
              {ar
                ? "مركز سمايل كير الطبي — برج حمد، النخيل، رأس الخيمة. يومياً من 09:00 صباحاً حتى 09:00 مساءً."
                : "Smile Care Medical Center — Hamad Tower, Al Nakheel, Ras Al Khaimah. Open daily 09:00–21:00."}
            </p>
          </div>
          <div className="scmc-action-row">
            <Link
              href={href("/contact#appointment")}
              className="scmc-button scmc-button--primary"
              onClick={() =>
                trackBookingClick({
                  locale,
                  page_path: pagePath,
                  service_slug: treatment.slug,
                  channel: "form",
                })
              }
            >
              {ar ? "طلب موعد" : "Request appointment"} <ArrowUpRight size={13} />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="scmc-button scmc-button--ghost"
              onClick={() =>
                trackBookingClick({
                  locale,
                  page_path: pagePath,
                  service_slug: treatment.slug,
                  channel: "whatsapp",
                })
              }
            >
              {ar ? "واتساب" : "WhatsApp"}
            </a>
          </div>
        </div>
      </section>
    </ScmcFrame>
  );
}
