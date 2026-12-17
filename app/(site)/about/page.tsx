"use client";
import { useCmsContent, useCmsImage, useCmsText } from "@/components/CmsContent";


import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScmcFrame } from "@/components/ScmcFrame";
import { MediaImage } from "@/components/MediaImage";
import { ClinicNumbers } from "@/components/ClinicNumbers";
import { clinic } from "@/lib/scmcFullData";
import { scmcResolvedMedia } from "@/lib/scmcResolvedMedia";
import { useScmcLocale } from "@/lib/locale-client";

export default function AboutPage() {
  const cmsText = useCmsText();
  const siteSettings = useCmsContent()?.siteSettings;
  const foundersImage = useCmsImage('aboutPage', 'foundersImage', scmcResolvedMedia.clinic.about);
  const foundedYear = typeof siteSettings?.foundedYear === 'number' ? siteSettings.foundedYear : clinic.foundedYear;
  const licenseNumber = typeof siteSettings?.licenseNumber === 'string' ? siteSettings.licenseNumber : clinic.license;
  const { ar, href } = useScmcLocale();

  return (
    <ScmcFrame>
      <section className="scmc-inner-hero scmc-about-hero">
        <div className="scmc-shell scmc-about-hero__grid">
          <div className="scmc-about-hero__copy">
            <p className="scmc-eyebrow">{cmsText("ABOUT SMILE CARE", "من نحن")}</p>
            <h1>{cmsText("From one dental chair to a multidisciplinary medical center.", "من كرسي أسنان واحد إلى مركز طبي متعدد التخصصات.")}</h1>
            <p>{cmsText("Smile Care began on 22 May 2007 and grew while preserving one founding idea: medical care should feel comfortable, clear and personal.", "بدأ سمايل كير في 22 مايو 2007 ونما مع الحفاظ على الفكرة الأساسية: الرعاية الطبية يجب أن تكون مريحة، واضحة وشخصية.")}</p>
            <div className="scmc-meta-row">
              <span>{ar ? `تأسس ${foundedYear}` : `FOUNDED ${foundedYear}`}</span>
              <span>MOHAP {licenseNumber}</span>
              <span>{cmsText("RAS AL KHAIMAH", "رأس الخيمة")}</span>
            </div>
          </div>

          <figure className="scmc-founder-card">
            <div className="scmc-founder-card__media">
              <MediaImage src={foundersImage} alt={cmsText("Smile Care founders", "مؤسسا سمايل كير")} className="scmc-media-contain" loading="eager" />
            </div>
            <figcaption>
              <span>{cmsText("FOUNDERS", "المؤسسون")}</span>
              <strong>{cmsText("Dr. Nael Adel · Mrs. Hanan Al Wawi", "د. نائل عادل · السيدة حنان الواوي")}</strong>
            </figcaption>
          </figure>
        </div>
      </section>

      <ClinicNumbers />

      <section className="scmc-section">
        <div className="scmc-shell scmc-story scmc-story--reverse">
          <div className="scmc-section-copy">
            <p className="scmc-eyebrow">{cmsText("THE VISION", "الرؤية")}</p>
            <h2>{cmsText("A shared idea about how care should feel.", "فكرة مشتركة حول ما يجب أن تكون عليه تجربة الرعاية.")}</h2>
          </div>
          <div className="scmc-reading-panel">
            <p>{cmsText("Dr. Nael Adel brought more than 20 years of dentistry experience, while Mrs. Hanan Al Wawi brought a finance background and an MBA in business management. Together they built an experience away from the cold, traditional clinical atmosphere.", "جمع الدكتور نائل عادل خبرته الممتدة لأكثر من 20 عاماً في طب الأسنان مع خلفية السيدة حنان الواوي في التمويل وإدارة الأعمال. معاً أسسا تجربة تبتعد عن برودة العيادة التقليدية.")}</p>
            <p>{cmsText("Their vision centered on an environment that feels refined, comfortable and reassuring from the first moment, without compromising clinical standards or the center’s local character.", "تمحورت رؤيتهما حول بيئة راقية ومريحة ومطمئنة منذ اللحظة الأولى، مع المحافظة على المعايير الطبية والهوية المحلية للمركز.")}</p>
          </div>
        </div>
      </section>

      <section className="scmc-section scmc-section--soft">
        <div className="scmc-shell scmc-cta-panel">
          <div>
            <p className="scmc-eyebrow">{cmsText("VISIT", "الزيارة")}</p>
            <h2>{cmsText("Experience Smile Care in Ras Al Khaimah.", "اختبر تجربة سمايل كير في رأس الخيمة.")}</h2>
            <p>{ar ? (typeof siteSettings?.addressAr === 'string' ? siteSettings.addressAr : "برج حمد، شارع 14B، الطابق الميزانين، النخيل، رأس الخيمة، الإمارات العربية المتحدة") : (typeof siteSettings?.addressEn === 'string' ? siteSettings.addressEn : clinic.address)}</p>
          </div>
          <Link href={href("/contact")} className="scmc-button scmc-button--primary">
            {cmsText("Contact us", "تواصل معنا")} <ArrowUpRight size={13} />
          </Link>
        </div>
      </section>
    </ScmcFrame>
  );
}
