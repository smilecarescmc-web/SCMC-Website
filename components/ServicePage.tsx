"use client";
import { useCmsText } from "@/components/CmsContent";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect } from "react";
import { ScmcFrame } from "@/components/ScmcFrame";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ServiceCardImage } from "@/components/ServiceCardImage";
import { clinic, type Service } from "@/lib/scmcFullData";
import { getDepartment } from "@/lib/departments";
import { getTreatmentsByDepartment, treatmentPath } from "@/lib/treatments";
import { trackBookingClick, trackServiceClick, trackServiceView } from "@/lib/analytics";
import { scmcResolvedMedia } from "@/lib/scmcResolvedMedia";
import { useScmcLocale } from "@/lib/locale-client";
import type { SanityService } from "@/sanity/lib/fetchers";

const arService: Record<string, { title: string; kicker: string; description: string; intro: string; next: string }> = {
  dental: {
    title: "طب الأسنان", kicker: "طب الأسنان · الترميم · التجميل",
    description: "رعاية أسنان عامة وترميمية وتجميلية وتخصصية ضمن فريق سريري واحد.",
    intro: "تُبنى خطة العلاج بعد فحص سريري واضح، مع شرح الخيارات والنتيجة المتوقعة قبل البدء.",
    next: "ابدأ باستشارة أسنان تساعد على تحديد الأولويات والخطوات المناسبة."
  },
  "botox-fillers": {
    title: "البوتوكس والفيلر", kicker: "تجميل الوجه · بإشراف طبي",
    description: "علاجات تجميلية طبية دقيقة تراعي التناسق الطبيعي وتعابير الوجه.",
    intro: "تبدأ العلاجات التجميلية بتقييم طبي للملامح والأنسجة والتوقعات للوصول إلى نتيجة متوازنة.",
    next: "ابدأ باستشارة تجميلية لتقييم الملاءمة والخطة المناسبة."
  },
  dermatology: {
    title: "الجلدية والعناية بالبشرة", kicker: "الجلدية السريرية · صحة البشرة",
    description: "تقييم طبي وخطط علاج مخصصة لمشكلات البشرة الشائعة والمزمنة والتجميلية.",
    intro: "يبدأ المسار بتشخيص الحالة ثم اختيار خطة علاج متدرجة تراعي حساسية البشرة واحتياجاتها.",
    next: "ابدأ بتقييم جلدي لتحديد الحالة وخيارات العلاج المناسبة."
  },
  facials: {
    title: "علاجات الوجه", kicker: "تجديد البشرة · بدون جراحة",
    description: "بروتوكولات عناية بالوجه تُختار بحسب حالة البشرة واحتياجاتها والنتيجة المطلوبة.",
    intro: "يتم اختيار الجلسة وفق تقييم البشرة وليس كإجراء موحد، مع ضبط الشدة والمكونات بحسب الحالة.",
    next: "ابدأ بتقييم البشرة لاختيار البروتوكول الأنسب."
  },
  "laser-hair-removal": {
    title: "إزالة الشعر بالليزر", kicker: "الليزر · بروتوكولات آمنة للبشرة",
    description: "إزالة الشعر بالليزر للنساء والرجال بعد تقييم ملاءمة الحالة.",
    intro: "تُضبط إعدادات الجلسات بحسب نوع البشرة والشعر والمنطقة لضمان تجربة آمنة ومدروسة.",
    next: "ابدأ بتقييم ملاءمة الليزر وخطة الجلسات."
  },
  laboratory: {
    title: "المختبر الطبي", kicker: "التشخيص · دعم داخل المركز",
    description: "خدمات مختبرية داخل المركز للفحوصات الروتينية والتشخيصية وتنسيق الرعاية.",
    intro: "يوفر المختبر دعماً للفحوصات المطلوبة ضمن خطة الرعاية لتسهيل التنسيق والمتابعة.",
    next: "تواصل مع الفريق لتأكيد الفحوصات المطلوبة والتحضير لها."
  },
};

const arBullets: Record<string, readonly string[]> = {
  dental: [
    "طب الأسنان العام والرعاية الوقائية",
    "تصميم الابتسامة التجميلي وقشور البورسلان",
    "علاج جذور الأسنان والقنوات باستخدام المجهر",
    "زراعة الأسنان الموجهة",
    "علاج اللثة وصحتها",
    "تقويم الأسنان والتركيبات وطب الأسنان الترميمي",
    "طب أسنان الأطفال",
    "جراحة الفم والوجه والفكين",
  ],
  "botox-fillers": [
    "استشارة البوتوكس وتخطيط العلاج",
    "توازن ملامح الوجه وتناسقها",
    "تنحيف عضلة الفك",
    "فيلر جلدي بحجم طبيعي ومتوازن",
    "تحسين الجزء السفلي من الوجه والملف الجانبي",
    "إرشادات العناية بعد العلاج والمتابعة",
  ],
  dermatology: [
    "علاج حب الشباب وآثاره",
    "علاج الكلف والتصبغات",
    "إدارة الإكزيما والصدفية",
    "علاج الوردية والمشكلات الوعائية في البشرة",
    "تقييم الشعر وفروة الرأس",
    "تقييم الآفات الجلدية",
    "خطط طويلة المدى لصحة حاجز البشرة",
  ],
  facials: [
    "هيدرافيشل MD",
    "الوخز بالإبر الدقيقة",
    "العلاجات بالتسريب عبر الجلد",
    "بروتوكولات التنظيف العميق والترطيب",
    "برامج تحسين ملمس البشرة وإشراقتها",
    "خطط صيانة للحفاظ على جودة البشرة على المدى الطويل",
  ],
  "laser-hair-removal": [
    "استشارة قبل العلاج",
    "إزالة الشعر بالليزر للنساء",
    "إزالة الشعر بالليزر للرجال",
    "بروتوكولات مزدوجة الموجة: ألكسندرايت وNd:YAG",
    "تبريد تلامسي لراحة المريض أثناء العلاج",
    "تخطيط مناطق العلاج وتحديد الفواصل بين الجلسات",
  ],
  laboratory: [
    "فحوصات الدم الروتينية",
    "الفحوصات التشخيصية",
    "ملفات صحية تخصصية مختارة",
    "فحوصات سريعة عندما تكون مناسبة سريرياً",
    "دعم سريري للرعاية متعددة التخصصات",
    "تنسيق النتائج مع الفريق المعالج",
  ],
};

function serviceImage(service: Service | SanityService) {
  if (service.image) return service.image;
  switch (service.key) {
    case "dental": return scmcResolvedMedia.clinic.dental;
    case "botox-fillers": return scmcResolvedMedia.clinic.botoxFillers;
    case "dermatology": return scmcResolvedMedia.clinic.dermatology;
    case "facials": return scmcResolvedMedia.clinic.facials;
    case "laser-hair-removal": return scmcResolvedMedia.clinic.laser;
    case "laboratory": return scmcResolvedMedia.clinic.laboratory;
    default: return scmcResolvedMedia.clinic.dental;
  }
}

export function ServicePage({ service }: { service: Service | SanityService }) {
  const cmsText = useCmsText();
  const { ar, locale, href } = useScmcLocale();
  const dept = getDepartment(service.key);
  const deptTreatments = getTreatmentsByDepartment(service.key);
  const localized = arService[service.key] || {
    title: service.title,
    kicker: service.kicker,
    description: service.description,
    intro: service.intro,
    next: "ابدأ باستشارة طبية لتحديد الخطة المناسبة.",
  };

  const sanitySvc = service as SanityService;
  const title = ar ? sanitySvc.titleAr || localized.title : service.title;
  const description = ar ? sanitySvc.descriptionAr || localized.description : service.description;
  const kicker = ar ? sanitySvc.kickerAr || localized.kicker : service.kicker;
  const intro = ar ? sanitySvc.introAr || localized.intro : service.intro;
  const nextText = ar ? sanitySvc.nextAr || localized.next : sanitySvc.nextEn || "Suitability, treatment plan and expected next steps are confirmed by the Smile Care clinical team.";
  const imageAlt = dept ? dept.imageAlt[locale] : `${title} — Smile Care Medical Center`;
  const pagePath = `/${locale}${service.route}`;

  useEffect(() => {
    trackServiceView({
      service_slug: service.key,
      locale,
      page_path: pagePath,
    });
  }, [service.key, locale, pagePath]);

  const bulletLabels = ar
    ? (sanitySvc.bulletsAr && sanitySvc.bulletsAr.length > 0 ? sanitySvc.bulletsAr : arBullets[service.key] || service.bullets)
    : service.bullets;

  const extraSubItems = bulletLabels.map((label, idx) => {
    const lower = label.toLowerCase();
    let target = deptTreatments[0];
    if (service.key === "dental") {
      if (lower.includes("implant") || label.includes("زراعة")) target = deptTreatments.find((t) => t.slug === "dental-implants") || target;
      else if (lower.includes("ortho") || label.includes("تقويم")) target = deptTreatments.find((t) => t.slug === "orthodontics") || target;
      else if (lower.includes("aligner") || label.includes("شفاف")) target = deptTreatments.find((t) => t.slug === "clear-aligners") || target;
      else if (lower.includes("whiten") || label.includes("تبييض")) target = deptTreatments.find((t) => t.slug === "teeth-whitening") || target;
      else if (lower.includes("veneer") || lower.includes("smile") || label.includes("قشور") || label.includes("الابتسامة")) target = deptTreatments.find((t) => t.slug === "dental-veneers") || target;
      else if (lower.includes("pediatr") || label.includes("الأطفال")) target = deptTreatments.find((t) => t.slug === "pediatric-dentistry") || target;
      else if (lower.includes("endodont") || lower.includes("root") || label.includes("جذور") || label.includes("القنوات")) target = deptTreatments.find((t) => t.slug === "root-canal-treatment") || target;
      else if (lower.includes("gum") || lower.includes("periodont") || label.includes("اللثة")) target = deptTreatments.find((t) => t.slug === "gum-care") || target;
      else if (lower.includes("prevent") || lower.includes("general") || label.includes("الوقائية") || label.includes("العام")) target = deptTreatments.find((t) => t.slug === "teeth-cleaning") || target;
    } else if (service.key === "botox-fillers") {
      if (lower.includes("filler") || lower.includes("lower") || lower.includes("volume") || label.includes("فيلر") || label.includes("السفلي")) {
        target = deptTreatments.find((t) => t.slug === "dermal-fillers") || target;
      } else {
        target = deptTreatments.find((t) => t.slug === "botox") || target;
      }
    } else if (service.key === "dermatology") {
      if (lower.includes("acne") || label.includes("حب الشباب")) target = deptTreatments.find((t) => t.slug === "acne-treatment") || target;
      else if (lower.includes("melasma") || lower.includes("pigment") || label.includes("الكلف") || label.includes("التصبغات")) target = deptTreatments.find((t) => t.slug === "pigmentation-treatment") || target;
      else target = deptTreatments.find((t) => t.slug === "dermatology-consultation") || target;
    }
    return {
      key: `${service.key}-bullet-${idx}`,
      label,
      treatment: target,
    };
  });

  return (
    <ScmcFrame>
      <section className="scmc-service-hero">
        <div className="scmc-shell">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: cmsText("Home", "الرئيسية"), path: "/" },
              { label: cmsText("Services", "الخدمات"), path: "/services" },
              { label: title, path: service.route },
            ]}
          />
          <div className="scmc-service-hero__grid">
            <div className="scmc-service-hero__copy">
              <p className="scmc-eyebrow">[{service.index}] · {kicker}</p>
              <h1>{title}</h1>
              <p>{description}</p>
              <div className="scmc-action-row">
                <Link
                  href={href("/contact#appointment")}
                  className="scmc-button scmc-button--primary"
                  onClick={() => trackBookingClick({ locale, page_path: pagePath, service_slug: service.key, channel: "form" })}
                >
                  {cmsText("Book appointment", "احجز موعداً")} <ArrowUpRight size={13} />
                </Link>
                <a
                  href={clinic.bookingWhatsApp}
                  target="_blank"
                  rel="noreferrer"
                  className="scmc-button scmc-button--ghost"
                  onClick={() => trackBookingClick({ locale, page_path: pagePath, service_slug: service.key, channel: "whatsapp" })}
                >
                  {cmsText("WhatsApp", "واتساب")}
                </a>
              </div>
            </div>
            <figure className="scmc-service-hero__media">
              <ServiceCardImage
                src={serviceImage(service)}
                alt={imageAlt}
                sizes="(max-width: 860px) 100vw, 52vw"
                priority
                className="scmc-media-cover"
              />
              <figcaption><span>SMILE CARE</span><small>RAK · MOHAP {clinic.license}</small></figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="scmc-section">
        <div className="scmc-shell">
          <div className="scmc-section-head">
            <div className="scmc-section-copy">
              <p className="scmc-eyebrow">{cmsText("CARE APPROACH & TREATMENTS", "نهج الرعاية والعلاجات")}</p>
              <h2>{cmsText("Clinical care without the traditional clinical feel.", "رعاية سريرية بلا أجواء سريرية تقليدية.")}</h2>
              <p>{intro}</p>
            </div>
          </div>

          <div className="scmc-subservice-grid" role="list">
            {deptTreatments.map((item) => (
              <Link
                key={item.slug}
                href={href(treatmentPath(item))}
                className="scmc-subservice-card"
                role="listitem"
                onClick={() =>
                  trackServiceClick({
                    service_slug: item.slug,
                    department_slug: service.key,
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
                <span className="scmc-subservice-card__arrow" aria-hidden="true">
                  <ArrowUpRight size={16} />
                </span>
              </Link>
            ))}
          </div>

          {extraSubItems.length > 0 && (
            <div className="scmc-dept-capabilities">
              <p className="scmc-eyebrow">{cmsText("ALSO INCLUDED IN THIS DEPARTMENT", "يشمله هذا القسم أيضاً")}</p>
              <div className="scmc-dept-capabilities__grid">
                {extraSubItems.map(({ key, label, treatment }) => {
                  const targetPath = treatment ? treatmentPath(treatment) : "/contact#appointment";
                  return (
                    <Link
                      key={key}
                      href={href(targetPath)}
                      className="scmc-capability-link"
                      onClick={() =>
                        trackServiceClick({
                          service_slug: treatment?.slug || service.key,
                          department_slug: service.key,
                          locale,
                          page_path: pagePath,
                          target_path: `/${locale}${targetPath}`,
                        })
                      }
                    >
                      <span>{label}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell scmc-cta-panel">
          <div>
            <p className="scmc-eyebrow">{cmsText("NEXT STEP", "الخطوة التالية")}</p>
            <h2>{cmsText("Start with a consultation.", "ابدأ باستشارة.")}</h2>
            <p>{nextText}</p>
          </div>
          <Link
            href={href("/contact#appointment")}
            className="scmc-button scmc-button--primary"
            onClick={() => trackBookingClick({ locale, page_path: pagePath, service_slug: service.key, channel: "form" })}
          >
            {cmsText("Request appointment", "طلب موعد")} <ArrowUpRight size={13} />
          </Link>
        </div>
      </section>
    </ScmcFrame>
  );
}
