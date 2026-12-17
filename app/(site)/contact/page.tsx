"use client";
import { useCmsImage, useCmsText } from "@/components/CmsContent";
import { useCmsContent } from "@/components/CmsContent";


import { Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { AppointmentForm } from "@/components/AppointmentForm";
import { ScmcFrame } from "@/components/ScmcFrame";
import { MediaImage } from "@/components/MediaImage";
import { clinic } from "@/lib/scmcFullData";
import { scmcResolvedMedia } from "@/lib/scmcResolvedMedia";
import { useScmcLocale } from "@/lib/locale-client";

export default function ContactPage() {
  const cmsText = useCmsText();
  const siteSettings = useCmsContent()?.siteSettings;
  const contactImage = useCmsImage('contactPage', 'contactImage', scmcResolvedMedia.clinic.contact);
  const { ar } = useScmcLocale();
  const settingText = (field: string, fallback: string) => typeof siteSettings?.[field] === "string" ? siteSettings[field] as string : fallback;
  const phone = settingText("phone", clinic.phoneDisplay);
  const phoneNumber = phone.replace(/\D/g, "");
  const whatsapp = settingText("whatsapp", clinic.whatsappDisplay);
  const whatsappNumber = whatsapp.replace(/\D/g, "");
  const email = settingText("email", clinic.email);
  const address = settingText(ar ? "addressAr" : "addressEn", ar ? "برج حمد، شارع 14B، الطابق الميزانين، النخيل، رأس الخيمة، الإمارات العربية المتحدة" : clinic.address);
  const hours = settingText(ar ? "workingHoursAr" : "workingHoursEn", ar ? "السبت – الجمعة · 09:00 صباحاً – 09:00 مساءً" : clinic.hours);

  const details = [
    { icon: Phone, label: cmsText("Phone", "الهاتف"), value: phone, href: `tel:${phoneNumber}`, ltr: true },
    { icon: MessageCircle, label: cmsText("WhatsApp", "واتساب"), value: whatsapp, href: `https://wa.me/${whatsappNumber}`, ltr: true },
    { icon: Mail, label: cmsText("Email", "البريد الإلكتروني"), value: email, href: `mailto:${email}`, ltr: true },
    { icon: Clock3, label: cmsText("Hours", "ساعات العمل"), value: hours, href: null, ltr: false },
  ] as const;

  return (
    <ScmcFrame>
      <section className="scmc-inner-hero">
        <div className="scmc-shell scmc-inner-hero__grid">
          <div>
            <p className="scmc-eyebrow">{cmsText("CONTACT", "تواصل معنا")}</p>
            <h1>{cmsText("Start with a conversation.", "ابدأ بمحادثة.")}</h1>
          </div>
          <p>{cmsText("Call, message the team on WhatsApp, or send an appointment request below.", "اتصل بنا أو راسل الفريق عبر واتساب أو أرسل طلب موعد من النموذج أدناه.")}</p>
        </div>
      </section>

      <section className="scmc-section">
        <div className="scmc-shell scmc-contact-layout">
          <div className="scmc-contact-stack">
            <figure className="scmc-contact-photo">
              <MediaImage src={contactImage} alt="Smile Care Medical Center" className="scmc-media-cover" />
            </figure>

            <div className="scmc-location-card">
              <span className="scmc-icon-box"><MapPin size={17} /></span>
              <div>
                <span>{cmsText("LOCATION", "الموقع")}</span>
                <h2>{cmsText("Al Nakheel · Ras Al Khaimah", "النخيل · رأس الخيمة")}</h2>
                <p>{address}</p>
              </div>
            </div>

            <div className="scmc-contact-list">
              {details.map((item) => {
                const Icon = item.icon;
                const content = <>
                  <span className="scmc-icon-box"><Icon size={16} /></span>
                  <div><span>{item.label}</span><strong className={item.ltr ? "scmc-ltr-value" : undefined} dir={item.ltr ? "ltr" : undefined}>{item.ltr ? <bdi>{item.value}</bdi> : item.value}</strong></div>
                </>;
                return item.href
                  ? <a href={item.href} key={item.label} className="scmc-contact-row">{content}</a>
                  : <div key={item.label} className="scmc-contact-row">{content}</div>;
              })}
            </div>
          </div>

          <div id="appointment" className="scmc-booking-panel">
            <p className="scmc-eyebrow">{cmsText("APPOINTMENT REQUEST", "طلب موعد")}</p>
            <h2>{cmsText("Tell us what you need.", "أخبرنا بما تحتاجه.")}</h2>
            <p>{cmsText("The center will confirm the preferred specialist and available time.", "سيتواصل معك الفريق لتأكيد الاختصاصي والوقت المناسب.")}</p>
            <AppointmentForm />
          </div>
        </div>
      </section>
    </ScmcFrame>
  );
}
