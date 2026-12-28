"use client";
import { useCmsImage, useCmsText } from "@/components/CmsContent";


import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScmcFrame } from "@/components/ScmcFrame";
import { InsuranceGrid } from "@/components/InsuranceGrid";
import { DoctorsScrollDiscovery } from "@/components/DoctorsScrollDiscovery";
import { HeroVideo } from "@/components/HeroVideo";
import { HomeWhyStandOut, HomeFaq, HomeReviews, HomeCarePillars, HomeSpecialDiscounts } from "@/components/HomeLegacySections";
import { MediaImage } from "@/components/MediaImage";
import { ServiceCardImage } from "@/components/ServiceCardImage";
import { ClinicNumbers } from "@/components/ClinicNumbers";
import { getDepartment } from "@/lib/departments";
import { trackServiceClick } from "@/lib/analytics";
import { services } from "@/lib/scmcFullData";
import { scmcResolvedMedia } from "@/lib/scmcResolvedMedia";
import { useScmcLocale } from "@/lib/locale-client";

const arServices: Record<string, { title: string; description: string }> = {
  dental: { title: "طب الأسنان", description: "رعاية أسنان عامة وترميمية وتجميلية وتخصصية ضمن فريق سريري واحد." },
  "botox-fillers": { title: "البوتوكس والفيلر", description: "علاجات تجميلية طبية مدروسة تحافظ على التوازن والتعبير الطبيعي." },
  dermatology: { title: "الجلدية والعناية بالبشرة", description: "تقييم طبي وخطط موجهة لمشكلات البشرة الشائعة والمزمنة والتجميلية." },
  facials: { title: "علاجات الوجه", description: "بروتوكولات مخصصة لتجديد البشرة بحسب الحالة والاحتياج والنتيجة المطلوبة." },
  "laser-hair-removal": { title: "إزالة الشعر بالليزر", description: "عناية بالليزر للنساء والرجال ضمن بروتوكولات آمنة ومناسبة للبشرة." },
  laboratory: { title: "المختبر الطبي", description: "دعم مخبري داخل المركز للفحوصات الروتينية والتشخيصية وتنسيق الرعاية." },
};

function serviceMedia(key: (typeof services)[number]["key"]) {
  switch (key) {
    case "dental": return scmcResolvedMedia.clinic.dental;
    case "botox-fillers": return scmcResolvedMedia.clinic.botoxFillers;
    case "dermatology": return scmcResolvedMedia.clinic.dermatology;
    case "facials": return scmcResolvedMedia.clinic.facials;
    case "laser-hair-removal": return scmcResolvedMedia.clinic.laser;
    case "laboratory": return scmcResolvedMedia.clinic.laboratory;
  }
}

export default function HomePage() {
  const cmsText = useCmsText();
  const storyImage = useCmsImage('homePage', 'storyImage', scmcResolvedMedia.clinic.about);
  const { ar, locale, href } = useScmcLocale();

  return (
    <ScmcFrame>
      <section className="scmc-hero" aria-label="Smile Care Medical Center">
        <HeroVideo />
        <div className="scmc-hero__overlay" aria-hidden="true" />
        <div className="scmc-shell scmc-hero__content">
          <div className="scmc-hero__copy">
            <p className="scmc-eyebrow">{cmsText("SMILE CARE MEDICAL CENTER · RAS AL KHAIMAH", "مركز سمايل كير الطبي · رأس الخيمة")}</p>
            <h1>{cmsText("Dental, Dermatology & Aesthetic Clinic in Ras Al Khaimah", "عيادة أسنان وجلدية وتجميل في رأس الخيمة")}</h1>
            <p className="scmc-hero__tagline">
              {cmsText("Medical care that feels calmer, refined and more personal.", "رعاية طبية أهدأ، أرقى، وأكثر قرباً من المريض.")}
            </p>
            <p className="scmc-hero__lede">
              {cmsText("Dentistry, dermatology, aesthetics, laser and laboratory care come together in one multidisciplinary experience designed around comfort and trust.", "يجمع سمايل كير طب الأسنان والجلدية والتجميل والليزر والمختبر ضمن تجربة طبية متعددة التخصصات صُممت حول الراحة والثقة.")}
            </p>
            <div className="scmc-action-row">
              <Link className="scmc-button scmc-button--primary" href={href("/contact#appointment")}>
                {cmsText("Book appointment", "احجز موعداً")} <ArrowUpRight size={13} />
              </Link>
              <Link className="scmc-button scmc-button--ghost" href={href("/doctors")}>
                {cmsText("Meet our doctors", "تعرّف على أطبائنا")}
              </Link>
            </div>
          </div>

          <div className="scmc-hero__services">
            {services.slice(0, 3).map((service) => (
              <Link href={href(service.route)} key={service.key}>
                <span>{service.index}</span>
                <strong>{ar ? arServices[service.key].title : service.title}</strong>
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
        </div>

        <div className="scmc-shell scmc-hero__facts">
          <div><span>{cmsText("EST.", "تأسس")}</span><strong>2007</strong></div>
          <div><span>{cmsText("MOHAP", "وزارة الصحة")}</span><strong>5080</strong></div>
          <div><span>{cmsText("LOCATION", "الموقع")}</span><strong>{cmsText("RAS AL KHAIMAH", "رأس الخيمة")}</strong></div>
          <div><span>{cmsText("HOURS", "ساعات العمل")}</span><strong>{cmsText("SAT–FRI · 09:00–21:00", "السبت–الجمعة · 09:00–21:00")}</strong></div>
        </div>
      </section>

      <section className="scmc-section">
        <div className="scmc-shell scmc-story">
          <div className="scmc-section-copy">
            <p className="scmc-eyebrow">{cmsText("OUR STORY", "قصتنا")}</p>
            <h2>{cmsText("It began with one dental chair.", "بدأ كل شيء بكرسي أسنان واحد.")}</h2>
            <p>
              {cmsText("Since 2007, Smile Care has grown from its dental roots into a multidisciplinary medical center while preserving the personal character that shaped its reputation.", "منذ عام 2007، تطور سمايل كير من جذوره في طب الأسنان إلى مركز طبي متعدد التخصصات مع الحفاظ على الطابع الشخصي الذي شكّل سمعته.")}
            </p>
            <Link href={href("/about")} className="scmc-text-link">
              {cmsText("Read our story", "اقرأ قصتنا")} <ArrowUpRight size={12} />
            </Link>
          </div>
          <figure className="scmc-story__media scmc-media-frame scmc-media-frame--contain">
            <MediaImage src={storyImage} alt={cmsText("Smile Care Medical Center founders", "مؤسسا مركز سمايل كير الطبي")} className="scmc-media-contain" loading="lazy" />
          </figure>
        </div>
      </section>

      <ClinicNumbers variant="compact" />

      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell">
          <div className="scmc-section-head">
            <div>
              <p className="scmc-eyebrow">{cmsText("DEPARTMENTS", "الأقسام")}</p>
              <h2>{cmsText("Care under one roof.", "رعاية متكاملة تحت سقف واحد.")}</h2>
            </div>
            <Link href={href("/services")} className="scmc-text-link">
              {cmsText("View all services", "عرض جميع الخدمات")} <ArrowUpRight size={12} />
            </Link>
          </div>

          <div className="scmc-service-grid">
            {services.map((service) => {
              const dept = getDepartment(service.key);
              const altText = dept ? dept.imageAlt[locale] : (ar ? arServices[service.key].title : service.title);
              return (
                <Link
                  href={href(service.route)}
                  className="scmc-service-card"
                  key={service.key}
                  onClick={() =>
                    trackServiceClick({
                      service_slug: service.key,
                      locale,
                      page_path: `/${locale}`,
                      target_path: `/${locale}${service.route}`,
                    })
                  }
                >
                  <div className="scmc-service-card__media">
                    <ServiceCardImage
                      src={serviceMedia(service.key)}
                      alt={altText}
                      sizes="(max-width: 640px) 100vw, (max-width: 1120px) 50vw, 33vw"
                      className="scmc-media-cover"
                    />
                    <span>{service.index}</span>
                  </div>
                  <div className="scmc-service-card__body">
                    <h3>{ar ? arServices[service.key].title : service.title}</h3>
                    <p>{ar ? arServices[service.key].description : service.description}</p>
                    <b>{cmsText("Explore service", "استكشف الخدمة")} <ArrowUpRight size={11} /></b>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <HomeWhyStandOut />

      <HomeFaq />

      <HomeReviews />

      <DoctorsScrollDiscovery />

      <HomeCarePillars />

      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell">
          <div className="scmc-section-head scmc-section-head--insurance">
            <div>
              <p className="scmc-eyebrow">{cmsText("INSURANCE", "التأمين")}</p>
              <h2>{cmsText("Accepted insurance networks.", "شبكات التأمين المعتمدة.")}</h2>
            </div>
            <p>{cmsText("Coverage depends on the individual plan and network. Our team can confirm eligibility before your visit.", "تظهر أهلية التغطية بحسب الخطة والشبكة. يؤكد الفريق تفاصيل التغطية قبل الموعد.")}</p>
          </div>
          <InsuranceGrid />
        </div>
      </section>

      <HomeSpecialDiscounts />

      <section className="scmc-section scmc-section--cta">
        <div className="scmc-shell scmc-cta-panel">
          <div>
            <p className="scmc-eyebrow">{cmsText("START HERE", "ابدأ من هنا")}</p>
            <h2>{cmsText("Your visit starts with a simple conversation.", "موعدك يبدأ بمحادثة بسيطة.")}</h2>
            <p>{cmsText("Tell us what you need and the team will help match you with the right specialist and time.", "أخبرنا بما تحتاجه وسيساعدك الفريق في اختيار الاختصاصي والوقت المناسب.")}</p>
          </div>
          <div className="scmc-action-row">
            <Link className="scmc-button scmc-button--primary" href={href("/contact#appointment")}>
              {cmsText("Request appointment", "طلب موعد")} <ArrowUpRight size={13} />
            </Link>
            <a className="scmc-button scmc-button--ghost" href="https://wa.me/97172282080" target="_blank" rel="noreferrer">{cmsText("WhatsApp", "واتساب")}</a>
          </div>
        </div>
      </section>
    </ScmcFrame>
  );
}
