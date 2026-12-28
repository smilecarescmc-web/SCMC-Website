import { headers } from "next/headers";
import type { Metadata } from "next";
import { officialDoctors } from "@/lib/officialDoctors";
import { getDraftAwareSiteContent } from "@/sanity/lib/fetch";

export const SITE_ORIGIN = "https://smilecare.ae";

type Locale = "en" | "ar";
type LocalizedCopy = {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  keywordsEn?: readonly string[];
  keywordsAr?: readonly string[];
};

const pageCopy: Record<string, LocalizedCopy> = {
  "/": {
    titleEn: "Dental & Medical Center in Ras Al Khaimah | Smile Care",
    titleAr: "مركز سمايل كير الطبي | عيادة أسنان في رأس الخيمة",
    descriptionEn: "Visit Smile Care Medical Center in Ras Al Khaimah for dental, dermatology, aesthetic, laser and laboratory services. MOHAP facility 5080. Request an appointment.",
    descriptionAr: "زوروا مركز سمايل كير الطبي في رأس الخيمة لخدمات الأسنان والجلدية والتجميل والليزر والمختبر. رقم ترخيص وزارة الصحة 5080. اطلبوا موعداً.",
    keywordsEn: [
      "medical center in Ras Al Khaimah",
      "dental clinic Ras Al Khaimah",
      "dermatology clinic Ras Al Khaimah",
      "aesthetic clinic Al Nakheel",
      "Smile Care Medical Center RAK",
      "laser hair removal Ras Al Khaimah",
      "clinical laboratory Ras Al Khaimah",
      "multidisciplinary clinic RAK",
    ],
    keywordsAr: [
      "مركز طبي في رأس الخيمة",
      "عيادة أسنان في رأس الخيمة",
      "عيادة جلدية في رأس الخيمة",
      "عيادة تجميل في النخيل رأس الخيمة",
      "مركز سمايل كير الطبي رأس الخيمة",
      "إزالة الشعر بالليزر رأس الخيمة",
      "مختبر طبي في رأس الخيمة",
      "حجز موعد طبي في رأس الخيمة",
    ],
  },
  "/services": {
    titleEn: "Dental, Skin & Aesthetic Services in RAK | Smile Care",
    titleAr: "خدمات الأسنان والجلدية والتجميل في رأس الخيمة | سمايل كير",
    descriptionEn: "Explore dental care, dermatology, facial treatments, laser hair removal, aesthetics and laboratory services at Smile Care Medical Center in Ras Al Khaimah.",
    descriptionAr: "اكتشفوا خدمات الأسنان والجلدية وعلاجات الوجه وإزالة الشعر بالليزر والتجميل والمختبر في مركز سمايل كير الطبي برأس الخيمة.",
    keywordsEn: [
      "medical services Ras Al Khaimah",
      "dental services RAK",
      "dermatology and skin care Ras Al Khaimah",
      "Botox and fillers Ras Al Khaimah",
      "facial treatments RAK",
      "laser hair removal Ras Al Khaimah",
      "medical laboratory Al Nakheel",
    ],
    keywordsAr: [
      "خدمات طبية في رأس الخيمة",
      "خدمات طب الأسنان رأس الخيمة",
      "الجلدية والعناية بالبشرة رأس الخيمة",
      "البوتوكس والفيلر في رأس الخيمة",
      "علاجات الوجه والليزر رأس الخيمة",
      "المختبر الطبي النخيل رأس الخيمة",
      "أقسام مركز سمايل كير الطبي",
    ],
  },
  "/services/dental": {
    titleEn: "Dental Clinic in Ras Al Khaimah | Smile Care",
    titleAr: "عيادة أسنان في رأس الخيمة | مركز سمايل كير الطبي",
    descriptionEn: "General, restorative, cosmetic and specialist dental care at Smile Care Medical Center in Ras Al Khaimah. Contact our team to request an appointment.",
    descriptionAr: "رعاية أسنان عامة وترميمية وتجميلية وتخصصية في مركز سمايل كير الطبي برأس الخيمة. تواصلوا مع فريقنا لطلب موعد.",
  },
  "/services/botox-fillers": {
    titleEn: "Botox & Dermal Fillers in RAK | Smile Care",
    titleAr: "البوتوكس والفيلر في رأس الخيمة | مركز سمايل كير",
    descriptionEn: "Consultation-led Botox and dermal filler services at Smile Care Medical Center in Ras Al Khaimah. Contact the clinic to discuss suitability and appointments.",
    descriptionAr: "خدمات البوتوكس والفيلر بإشراف طبي في مركز سمايل كير برأس الخيمة. تواصلوا مع المركز لمناقشة ملاءمة العلاج وطلب موعد.",
  },
  "/services/dermatology": {
    titleEn: "Dermatology Clinic in Ras Al Khaimah | Smile Care",
    titleAr: "عيادة جلدية في رأس الخيمة | مركز سمايل كير الطبي",
    descriptionEn: "Medical dermatology and skin care at Smile Care in Ras Al Khaimah, with assessment and treatment planning for common and ongoing skin concerns.",
    descriptionAr: "رعاية جلدية وطبية للبشرة في مركز سمايل كير برأس الخيمة، مع تقييم وخطة علاج للمشكلات الجلدية الشائعة والمستمرة.",
  },
  "/services/facials": {
    titleEn: "Facial Treatments in Ras Al Khaimah | Smile Care",
    titleAr: "علاجات الوجه في رأس الخيمة | مركز سمايل كير",
    descriptionEn: "Explore facial treatments selected around skin condition and individual needs at Smile Care Medical Center in Ras Al Khaimah.",
    descriptionAr: "تعرّفوا إلى علاجات الوجه التي تُختار بحسب حالة البشرة واحتياجاتها في مركز سمايل كير الطبي برأس الخيمة.",
  },
  "/services/laser-hair-removal": {
    titleEn: "Laser Hair Removal in Ras Al Khaimah | Smile Care",
    titleAr: "إزالة الشعر بالليزر في رأس الخيمة | مركز سمايل كير",
    descriptionEn: "Laser hair-removal consultations and treatment plans for women and men at Smile Care Medical Center in Ras Al Khaimah.",
    descriptionAr: "استشارات وخطط إزالة الشعر بالليزر للنساء والرجال في مركز سمايل كير الطبي برأس الخيمة.",
  },
  "/services/laboratory": {
    titleEn: "Clinical Laboratory in Ras Al Khaimah | Smile Care",
    titleAr: "مختبر طبي في رأس الخيمة | مركز سمايل كير",
    descriptionEn: "On-site clinical laboratory support for routine testing and diagnostic screening at Smile Care Medical Center in Ras Al Khaimah.",
    descriptionAr: "خدمات مختبرية داخل المركز للفحوصات الروتينية والتشخيصية في مركز سمايل كير الطبي برأس الخيمة.",
  },
  "/doctors": {
    titleEn: "Doctors & Specialists in Ras Al Khaimah | Smile Care",
    titleAr: "أطباء واختصاصيو مركز سمايل كير في رأس الخيمة",
    descriptionEn: "Meet the dental, dermatology and aesthetic clinicians at Smile Care Medical Center in Ras Al Khaimah. Explore specialties and request an appointment.",
    descriptionAr: "تعرّفوا إلى أطباء الأسنان والجلدية والتجميل في مركز سمايل كير الطبي برأس الخيمة، واكتشفوا اختصاصاتهم واطلبوا موعداً.",
    keywordsEn: [
      "dentists in Ras Al Khaimah",
      "dermatologist Ras Al Khaimah",
      "orthodontist RAK",
      "endodontist Ras Al Khaimah",
      "pediatric dentist RAK",
      "oral surgeon Ras Al Khaimah",
      "Smile Care doctors Al Nakheel",
    ],
    keywordsAr: [
      "أطباء أسنان في رأس الخيمة",
      "طبيبة جلدية في رأس الخيمة",
      "أخصائي تقويم أسنان رأس الخيمة",
      "اختصاصي علاج جذور رأس الخيمة",
      "طبيبة أسنان أطفال رأس الخيمة",
      "جراح فم وأسنان رأس الخيمة",
      "فريق أطباء مركز سمايل كير",
    ],
  },
  "/about": {
    titleEn: "About Smile Care Medical Center | Ras Al Khaimah",
    titleAr: "عن مركز سمايل كير الطبي | رأس الخيمة",
    descriptionEn: "Learn about Smile Care Medical Center, founded in Ras Al Khaimah in 2007, and its multidisciplinary dental, dermatology and aesthetic care.",
    descriptionAr: "تعرّفوا إلى مركز سمايل كير الطبي الذي تأسس في رأس الخيمة عام 2007 ويقدم رعاية متعددة التخصصات في الأسنان والجلدية والتجميل.",
    keywordsEn: [
      "about Smile Care Medical Center",
      "medical center Al Nakheel since 2007",
      "licensed clinic MOHAP 5080 RAK",
      "Dr Nael Adel Ishnineh Ras Al Khaimah",
      "trusted dental clinic Ras Al Khaimah",
      "multidisciplinary healthcare RAK",
    ],
    keywordsAr: [
      "عن مركز سمايل كير الطبي",
      "مركز طبي في النخيل منذ 2007",
      "عيادة مرخصة وزارة الصحة رأس الخيمة",
      "دكتور نائل عادل رأس الخيمة",
      "مركز طبي متكامل في رأس الخيمة",
      "خبرة 20 عاماً في طب الأسنان",
    ],
  },
  "/contact": {
    titleEn: "Contact Smile Care Medical Center | Ras Al Khaimah",
    titleAr: "تواصلوا مع مركز سمايل كير الطبي | رأس الخيمة",
    descriptionEn: "Contact Smile Care Medical Center in Al Nakheel, Ras Al Khaimah. Call, message us on WhatsApp or request an appointment online.",
    descriptionAr: "تواصلوا مع مركز سمايل كير الطبي في النخيل، رأس الخيمة. اتصلوا بنا أو راسلونا عبر واتساب أو اطلبوا موعداً عبر الموقع.",
    keywordsEn: [
      "Smile Care Medical Center phone number",
      "book dental appointment Ras Al Khaimah",
      "Hamad Tower Al Nakheel clinic",
      "clinic WhatsApp Ras Al Khaimah",
      "medical center location RAK",
      "dental clinic directions Al Nakheel",
    ],
    keywordsAr: [
      "رقم مركز سمايل كير الطبي",
      "حجز موعد أسنان رأس الخيمة",
      "موقع عيادة سمايل كير برج حمد النخيل",
      "واتساب مركز سمايل كير رأس الخيمة",
      "عنوان عيادة أسنان وجلدية النخيل",
      "مواعيد عمل مركز سمايل كير",
    ],
  },
  "/blog": {
    titleEn: "Dental & Skin Care Articles | Smile Care RAK",
    titleAr: "مقالات الأسنان والعناية بالبشرة | سمايل كير رأس الخيمة",
    descriptionEn: "Read dental, dermatology and skin-care articles from Smile Care Medical Center in Ras Al Khaimah.",
    descriptionAr: "اقرؤوا مقالات مركز سمايل كير الطبي في رأس الخيمة عن الأسنان والجلدية والعناية بالبشرة.",
    keywordsEn: [
      "dental blog Ras Al Khaimah",
      "skin care tips UAE",
      "oral health articles Smile Care",
      "acne and pigmentation advice RAK",
      "teeth whitening and veneers guide",
      "dental implants information UAE",
    ],
    keywordsAr: [
      "مدونة طب الأسنان رأس الخيمة",
      "نصائح العناية بالبشرة الإمارات",
      "مقالات طبية مركز سمايل كير",
      "نصائح علاج حب الشباب والكلف",
      "دليل تبييض وعدسات الأسنان",
      "معلومات زراعة وتقويم الأسنان",
    ],
  },
  "/faqs": {
    titleEn: "Patient FAQs | Smile Care Medical Center",
    titleAr: "أسئلة شائعة للمرضى | مركز سمايل كير الطبي",
    descriptionEn: "Find answers to common questions about appointments, services and visits to Smile Care Medical Center in Ras Al Khaimah.",
    descriptionAr: "اعثروا على إجابات للأسئلة الشائعة حول المواعيد والخدمات وزيارة مركز سمايل كير الطبي في رأس الخيمة.",
    keywordsEn: [
      "Smile Care Medical Center FAQs",
      "dental insurance Ras Al Khaimah",
      "clinic opening hours Al Nakheel",
      "appointment booking questions RAK",
      "accepted insurance cards Smile Care",
    ],
    keywordsAr: [
      "الأسئلة الشائعة مركز سمايل كير",
      "تأمين الأسنان في رأس الخيمة",
      "ساعات عمل عيادة النخيل",
      "أسئلة حجز المواعيد رأس الخيمة",
      "شركات التأمين المعتمدة سمايل كير",
    ],
  },
  "/clinic-gallery": {
    titleEn: "Smile Care Clinic Gallery | Ras Al Khaimah",
    titleAr: "صور مركز سمايل كير الطبي | رأس الخيمة",
    descriptionEn: "View the facilities and spaces at Smile Care Medical Center in Ras Al Khaimah.",
    descriptionAr: "شاهدوا مرافق ومساحات مركز سمايل كير الطبي في رأس الخيمة.",
    keywordsEn: [
      "Smile Care clinic photos",
      "modern dental clinic interior RAK",
      "medical center facilities Al Nakheel",
      "Ras Al Khaimah dental center tour",
    ],
    keywordsAr: [
      "صور مركز سمايل كير الطبي",
      "مرافق عيادة أسنان حديثة رأس الخيمة",
      "جولة داخل مركز سمايل كير النخيل",
      "تجهيزات العيادة الطبية رأس الخيمة",
    ],
  },
  "/events": {
    titleEn: "Clinic News & Events | Smile Care Medical Center",
    titleAr: "أخبار وفعاليات مركز سمايل كير الطبي",
    descriptionEn: "See selected milestones and community events from Smile Care Medical Center in Ras Al Khaimah.",
    descriptionAr: "تابعوا أبرز محطات وفعاليات مركز سمايل كير الطبي في رأس الخيمة.",
    keywordsEn: [
      "Smile Care Medical Center news",
      "community health events Ras Al Khaimah",
      "clinic milestones RAK",
      "dental awareness campaigns UAE",
    ],
    keywordsAr: [
      "أخبار مركز سمايل كير الطبي",
      "فعاليات صحية مجتمعية رأس الخيمة",
      "محطات مركز سمايل كير",
      "مبادرات التوعية بصحة الفم الإمارات",
    ],
  },
  "/privacy-policy": {
    titleEn: "Privacy Policy | Smile Care Medical Center",
    titleAr: "سياسة الخصوصية | مركز سمايل كير الطبي",
    descriptionEn: "Read how Smile Care Medical Center handles information submitted through its website and patient enquiry channels.",
    descriptionAr: "اقرؤوا كيف يتعامل مركز سمايل كير الطبي مع المعلومات المرسلة عبر الموقع وقنوات استفسارات المرضى.",
    keywordsEn: ["Smile Care privacy policy", "patient data privacy RAK", "medical center terms UAE"],
    keywordsAr: ["سياسة الخصوصية مركز سمايل كير", "حماية بيانات المرضى رأس الخيمة", "شروط استخدام الموقع الطبي"],
  },
};

function normalizePath(path: string) {
  const withoutLocale = path.replace(/^\/(en|ar)(?=\/|$)/, "");
  const clean = withoutLocale.replace(/\/{2,}/g, "/").replace(/\/$/, "");
  return clean || "/";
}

function truncate(value: string, max = 158) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

function getCopy(path: string, locale: Locale): { title: string; description: string; keywords: readonly string[] } {
  const known = pageCopy[path];
  if (known) {
    return locale === "ar"
      ? { title: known.titleAr, description: known.descriptionAr, keywords: known.keywordsAr || [] }
      : { title: known.titleEn, description: known.descriptionEn, keywords: known.keywordsEn || [] };
  }

  const doctorSlug = path.match(/^\/doctors\/([^/]+)$/)?.[1];
  const doctor = doctorSlug ? officialDoctors.find((item) => item.slug === doctorSlug) : undefined;
  if (doctor) {
    const name = locale === "ar" ? doctor.nameAr : doctor.nameEn;
    const specialty = locale === "ar" ? doctor.specialtyAr : doctor.specialtyEn.split("·")[0].trim();
    const note = locale === "ar" ? doctor.noteAr : doctor.noteEn;
    return {
      title: locale === "ar"
        ? name + " | " + specialty + " | سمايل كير"
        : name + " | " + specialty + " | Smile Care",
      description: truncate(locale === "ar"
        ? note + " في مركز سمايل كير الطبي برأس الخيمة."
        : note + " At Smile Care Medical Center in Ras Al Khaimah."),
      keywords: locale === "ar"
        ? [name, `${specialty} رأس الخيمة`, "أطباء مركز سمايل كير الطبي", "النخيل رأس الخيمة", "حجز موعد طبي رأس الخيمة"]
        : [name, `${specialty} Ras Al Khaimah`, "Smile Care Medical Center doctors", "Al Nakheel clinic RAK", "book doctor appointment RAK"],
    };
  }

  return {
    title: locale === "ar" ? pageCopy["/"].titleAr : pageCopy["/"].titleEn,
    description: locale === "ar" ? pageCopy["/"].descriptionAr : pageCopy["/"].descriptionEn,
    keywords: locale === "ar" ? pageCopy["/"].keywordsAr || [] : pageCopy["/"].keywordsEn || [],
  };
}

export async function getScmcMetadata(overrides: {
  title?: string;
  description?: string;
  keywords?: readonly string[];
  pathOverride?: string;
  canonicalLocale?: Locale;
  includeArabicAlternate?: boolean;
  index?: boolean;
} = {}): Promise<Metadata> {
  const requestHeaders = await headers();
  const locale: Locale = requestHeaders.get("x-scmc-locale") === "ar" ? "ar" : "en";
  const path = normalizePath(overrides.pathOverride || requestHeaders.get("x-scmc-path") || "/");
  const copy = getCopy(path, locale);
  let singletonTitle: string | undefined;
  let singletonDescription: string | undefined;
  let singletonOgImage: string | undefined;
  let singletonKeywords: string[] = [];
  try {
    const content = await getDraftAwareSiteContent();
    const page = path === "/" ? content.homePage : path === "/about" ? content.aboutPage : path === "/contact" ? content.contactPage : null;
    const settings = content.siteSettings;
    const suffix = locale === "ar" ? "Ar" : "En";
    const pageTitle = page?.[`seoTitle${suffix}`];
    const pageDescription = page?.[`seoDescription${suffix}`];
    const pagePrimaryKw = page?.[`primaryKeyword${suffix}`];
    const pageSecondaryKw = page?.[`secondaryKeywords${suffix}`];
    const defaultTitle = settings?.[`seoTitle${suffix}`];
    const defaultDescription = settings?.[`seoDescription${suffix}`];
    if (typeof pageTitle === "string" && pageTitle) singletonTitle = pageTitle;
    else if (path === "/" && typeof defaultTitle === "string" && defaultTitle) singletonTitle = defaultTitle;
    if (typeof pageDescription === "string" && pageDescription) singletonDescription = pageDescription;
    else if (path === "/" && typeof defaultDescription === "string" && defaultDescription) singletonDescription = defaultDescription;
    if (typeof pagePrimaryKw === "string" && pagePrimaryKw.trim()) singletonKeywords.push(pagePrimaryKw.trim());
    if (typeof pageSecondaryKw === "string" && pageSecondaryKw.trim()) {
      singletonKeywords.push(...pageSecondaryKw.split(/[,،]+/).map((k) => k.trim()).filter(Boolean));
    } else if (Array.isArray(pageSecondaryKw)) {
      singletonKeywords.push(...pageSecondaryKw.filter((k): k is string => typeof k === "string" && Boolean(k.trim())));
    }
    const pageImage = page?.[`ogImage${suffix}Url`];
    const settingsImage = settings?.[`ogImage${suffix}Url`];
    if (typeof pageImage === "string" && pageImage) singletonOgImage = pageImage;
    else if (path === "/" && typeof settingsImage === "string" && settingsImage) singletonOgImage = settingsImage;
  } catch {
    // Keep the existing metadata when Sanity is unavailable.
  }
  const title = overrides.title || singletonTitle || copy.title;
  const description = overrides.description || singletonDescription || copy.description;
  const mergedKeywords = [...new Set([...(overrides.keywords || []), ...singletonKeywords, ...copy.keywords].map((k) => k.trim()).filter(Boolean))];
  const openGraphImages = singletonOgImage
    ? [{url: singletonOgImage, width: 1200, height: 630, alt: locale === "ar" ? "مركز سمايل كير الطبي — رأس الخيمة" : "Smile Care Medical Center — Ras Al Khaimah"}]
    : [{url: "/opengraph-image", width: 1200, height: 630, alt: locale === "ar" ? "مركز سمايل كير الطبي — رأس الخيمة" : "Smile Care Medical Center — Ras Al Khaimah"}];
  const canonicalLocale = overrides.canonicalLocale || locale;
  const localizedPath = (language: Locale) => SITE_ORIGIN + "/" + language + (path === "/" ? "" : path);
  const canonical = localizedPath(canonicalLocale);
  const includeArabic = overrides.includeArabicAlternate !== false;

  const preview =
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development" ||
    (!process.env.VERCEL_ENV && process.env.NODE_ENV !== "production");
  const index = !preview && overrides.index !== false;

  return {
    metadataBase: new URL(SITE_ORIGIN),
    title,
    description,
    ...(mergedKeywords.length > 0 ? { keywords: mergedKeywords } : {}),
    alternates: {
      canonical,
      languages: {
        en: localizedPath("en"),
        ...(includeArabic ? { ar: localizedPath("ar") } : {}),
        "x-default": localizedPath("en"),
      },
    },
    openGraph: {
      type: "website",
      locale: canonicalLocale === "ar" ? "ar_AE" : "en_AE",
      url: canonical,
      siteName: "Smile Care Medical Center",
      title,
      description,
      images: openGraphImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: singletonOgImage ? [singletonOgImage] : ["/opengraph-image"],
    },
    robots: {
      index,
      follow: !preview,
      googleBot: preview || !index
        ? { index: false, follow: !preview }
        : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
  };
}
