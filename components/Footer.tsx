"use client";
import { useCmsContent, useCmsImage, useCmsText } from "@/components/CmsContent";


import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { clinic, services } from "@/lib/scmcFullData";
import { useScmcLocale } from "@/lib/locale-client";

const arServiceLabels: Record<string, string> = {
  dental: "طب الأسنان",
  "botox-fillers": "البوتوكس والفيلر",
  dermatology: "الجلدية",
  facials: "علاجات الوجه",
  "laser-hair-removal": "إزالة الشعر بالليزر",
  laboratory: "المختبر الطبي",
};

export function Footer() {
  const cmsText = useCmsText();
  const logo = useCmsImage('siteSettings', 'logo', '/assets/smilecare-official/brand/logo.png');
  const mohapLogo = useCmsImage('siteSettings', 'mohapLogo', '/assets/smilecare-official/brand/mohap.webp');
  const settings = useCmsContent()?.siteSettings;
  const { ar, href } = useScmcLocale();
  const settingText = (field: string, fallback: string) => typeof settings?.[field] === "string" ? settings[field] as string : fallback;
  const phone = settingText("phone", clinic.phoneDisplay);
  const phoneNumber = phone.replace(/\D/g, "");
  const whatsapp = settingText("whatsapp", clinic.whatsappDisplay);
  const whatsappNumber = whatsapp.replace(/\D/g, "");
  const whatsappHref = whatsappNumber === clinic.whatsapp.replace(/\D/g, "")
    ? clinic.bookingWhatsApp
    : clinic.bookingWhatsApp.replace(/97172282080/g, whatsappNumber);
  const email = settingText("email", clinic.email);
  const clinicName = settingText(ar ? "clinicNameAr" : "clinicNameEn", "Smile Care Medical Center");
  const licenseLabel = settingText(ar ? "licenseLabelAr" : "licenseLabelEn", ar ? `ترخيص وزارة الصحة رقم ${clinic.license}` : `MOHAP LICENSE NO. ${clinic.license}`);
  const developerName = settingText("developerName", "7Z Magic");
  const developerUrl = settingText("developerUrl", "https://7z-magic.com");
  const address = settingText(ar ? "addressAr" : "addressEn", ar ? "برج حمد، شارع 14B، الطابق الميزانين، النخيل، رأس الخيمة، الإمارات" : clinic.address);
  const footerNav = (ar ? settings?.footerNavAr : settings?.footerNavEn) as string[] | undefined;
  // Content saved before the "Journal" -> "Blog" rename may still hold the old label.
  const footerLabel = (index: number, english: string, arabic: string) => {
    const override = footerNav?.[index];
    return override && override.trim().toLowerCase() !== "journal" ? override : cmsText(english, arabic);
  };

  return (
    <footer className="scmc-footer">
      <div className="scmc-shell scmc-footer__top">
        <div className="scmc-footer__brand">
          <img src={logo} alt={clinicName} />
          <p>
            {cmsText("Multidisciplinary medical care in Ras Al Khaimah, shaped around comfort, clarity and a personal patient experience.", "رعاية طبية متعددة التخصصات في رأس الخيمة، صُممت حول الراحة والوضوح وتجربة مريض شخصية.")}
          </p>
        </div>

        <div className="scmc-footer__col">
          <span>{footerLabel(0, "Explore", "استكشف")}</span>
          <Link href={href("/about")}>{footerLabel(1, "About", "من نحن")}</Link>
          <Link href={href("/doctors")}>{footerLabel(2, "Doctors", "الأطباء")}</Link>
          <Link href={href("/services")}>{footerLabel(3, "Services", "الخدمات")}</Link>
          <Link href={href("/blog")}>{footerLabel(4, "Blog", "المدونة")}</Link>
          <Link href={href("/faqs")}>{footerLabel(5, "FAQs", "الأسئلة الشائعة")}</Link>
          <Link href={href("/clinic-gallery")}>{footerLabel(6, "Clinic gallery", "معرض العيادة")}</Link>
          <Link href={href("/events")}>{footerLabel(7, "Events", "الفعاليات")}</Link>
          <Link href={href("/privacy-policy")}>{footerLabel(8, "Privacy policy", "سياسة الخصوصية")}</Link>
          <Link href={href("/contact")}>{footerLabel(9, "Contact", "تواصل معنا")}</Link>
        </div>

        <div className="scmc-footer__col">
          <span>{cmsText("Departments", "الأقسام")}</span>
          {services.map((service) => (
            <Link href={href(service.route)} key={service.key}>
              {cmsText(service.title, arServiceLabels[service.key] || service.title)}
            </Link>
          ))}
        </div>

        <div className="scmc-footer__col scmc-footer__contact">
          <span>{cmsText("Contact", "تواصل")}</span>
          <a className="scmc-ltr-value" href={`tel:${phoneNumber}`} dir="ltr"><bdi>{phone}</bdi></a>
          <a className="scmc-ltr-value" href={whatsappHref} target="_blank" rel="noreferrer" dir="ltr"><bdi>{whatsapp}</bdi></a>
          <a className="scmc-ltr-value" href={`mailto:${email}`} dir="ltr"><bdi>{email}</bdi></a>
          <Link href={href("/contact#appointment")} className="scmc-footer__book">
            {settingText(ar ? "footerCtaAr" : "footerCtaEn", cmsText("Request appointment", "طلب موعد"))} <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>

      <div className="scmc-shell scmc-footer__meta">
        <span>{licenseLabel}</span>
        <span>{address}</span>
        <span>© {new Date().getFullYear()} {settingText("footerCopyright", "SMILE CARE MEDICAL CENTER")}</span>
      </div>

      <div className="scmc-shell scmc-footer__trust">
        <div className="scmc-footer__mohap">
          <img src={mohapLogo} alt={cmsText("UAE Ministry of Health and Prevention", "وزارة الصحة ووقاية المجتمع الإماراتية")} />
          <span>{cmsText("Licensed medical facility · No. 5080", "منشأة طبية مرخصة · رقم 5080")}</span>
        </div>
        <p>
          {cmsText("Designed & Developed by ", "تصميم وتطوير ")}
          <a href={developerUrl} target="_blank" rel="noopener noreferrer">{developerName}</a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
