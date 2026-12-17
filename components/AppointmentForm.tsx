"use client";
import { useCmsContent, useCmsText } from "@/components/CmsContent";


import { FormEvent, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { clinic, services } from "@/lib/scmcFullData";
import { useScmcLocale } from "@/lib/locale-client";

const arService: Record<string, string> = {
  dental: "طب الأسنان",
  "botox-fillers": "البوتوكس والفيلر",
  dermatology: "الجلدية والعناية بالبشرة",
  facials: "علاجات الوجه",
  "laser-hair-removal": "إزالة الشعر بالليزر",
  laboratory: "المختبر الطبي",
};

export function AppointmentForm() {
  const cmsText = useCmsText();
  const contactPage = useCmsContent()?.contactPage;
  const { ar } = useScmcLocale();
  const formLabels = (ar ? contactPage?.formLabelsAr : contactPage?.formLabelsEn) as string[] | undefined;
  const inquiryOptions = (ar ? contactPage?.inquiryOptionsAr : contactPage?.inquiryOptionsEn) as string[] | undefined;
  const formLabel = (index: number, english: string, arabic: string) => formLabels?.[index] || cmsText(english, arabic);
  const inquiryLabel = (index: number, english: string, arabic: string) => inquiryOptions?.[index] || cmsText(english, arabic);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(services[0].title);
  const [preference, setPreference] = useState("WhatsApp");
  const selectedService = useMemo(
    () => services.find((item) => item.title === service) || services[0],
    [service]
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chat = window.open("about:blank", "_blank");
    const message = ar
      ? [
          "طلب موعد - مركز سمايل كير الطبي",
          `الاسم: ${name.trim()}`,
          `الهاتف: ${phone.trim()}`,
          `الخدمة: ${arService[selectedService.key]}`,
          `التواصل المفضل: ${preference === "WhatsApp" ? "واتساب" : "مكالمة هاتفية"}`,
        ].join("\n")
      : [
          "Smile Care appointment request",
          `Name: ${name.trim()}`,
          `Phone: ${phone.trim()}`,
          `Service: ${service}`,
          `Preferred follow-up method: ${preference}`,
        ].join("\n");

    const number = clinic.whatsapp.replace(/\D/g, "");
    let referenceId = "";
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          patientName: name,
          phoneNumber: phone,
          departmentOrService: service,
          preferredContactMethod: preference === "Phone call" ? "Phone Call" : "WhatsApp",
          locale: ar ? "ar" : "en",
        }),
      });
      if (response.ok) referenceId = (await response.json()).referenceId || "";
    } catch {
      // Keep the existing WhatsApp request available when server persistence is offline.
    }
    const finalMessage = referenceId ? `${message}\n${ar ? `رقم الطلب: ${referenceId}` : `Reference ID: ${referenceId}`}` : message;
    const chatUrl = `https://wa.me/${number}?text=${encodeURIComponent(finalMessage)}`;
    if (chat) {
      chat.opener = null;
      chat.location.href = chatUrl;
    } else {
      window.location.href = chatUrl;
    }
  }

  return (
    <form className="scmc-booking-form" onSubmit={submit}>
      <div className="scmc-form-grid">
        <label>
          <span>{formLabel(0, "Name", "الاسم")}</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={formLabel(1, "First & last name", "الاسم الأول واسم العائلة")} autoComplete="name" />
        </label>
        <label>
          <span>{formLabel(2, "Phone", "رقم الهاتف")}</span>
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={formLabel(3, "+971", "+971")} autoComplete="tel" inputMode="tel" />
        </label>
        <label>
          <span>{formLabel(4, "Service", "الخدمة")}</span>
          <select value={service} onChange={(e) => setService(e.target.value)}>
            {services.map((item) => <option key={item.key} value={item.title}>{cmsText(item.title, arService[item.key])}</option>)}
          </select>
        </label>
        <label>
          <span>{formLabel(5, "Preferred follow-up method", "وسيلة المتابعة المفضلة")}</span>
          <select value={preference} onChange={(e) => setPreference(e.target.value)}>
            <option value="WhatsApp">{inquiryLabel(0, "WhatsApp text", "رسالة واتساب")}</option>
            <option value="Phone call">{inquiryLabel(1, "Phone call", "مكالمة هاتفية")}</option>
          </select>
        </label>
      </div>
      <div className="scmc-form-foot">
        <p>{cmsText("Your request opens in WhatsApp so the Smile Care team can confirm the preferred time.", "سيتم فتح طلب الموعد عبر واتساب ليؤكد فريق سمايل كير الوقت المناسب.")}</p>
        <button type="submit">
          {cmsText("Request appointment", "إرسال طلب الموعد")}
          <ArrowUpRight size={13} />
        </button>
      </div>
    </form>
  );
}
