import type { ServiceKey } from "@/lib/scmcFullData";
import { scmcResolvedMedia } from "@/lib/scmcResolvedMedia";
import type { Bi, BiList } from "@/lib/treatments/types";

export type DepartmentInfo = {
  readonly key: ServiceKey;
  readonly route: string;
  readonly name: Bi;
  /** Short patient-friendly description used in menus and cards. */
  readonly short: Bi;
  readonly image: string;
  readonly imageAlt: Bi;
  /**
   * `stock` = a licensed/stock-style image that is good enough to publish but
   * should be replaced with SCMC's own photography once the client supplies it.
   */
  readonly imageStatus: "stock" | "clinic";
  /** Default target keywords, used until the team overrides them in the Control Room. */
  readonly primaryKeyword: Bi;
  readonly secondaryKeywords: BiList;
};

export const departments: readonly DepartmentInfo[] = [
  {
    key: "dental",
    route: "/services/dental",
    name: { en: "Dental Care", ar: "طب الأسنان" },
    short: { en: "General, restorative, cosmetic and specialist dentistry.", ar: "رعاية أسنان عامة وترميمية وتجميلية وتخصصية." },
    image: scmcResolvedMedia.clinic.dental,
    imageAlt: { en: "Dentist applying a veneer in a dental treatment at Smile Care Medical Center", ar: "طبيب أسنان يثبّت قشرة تجميلية خلال علاج في مركز سمايل كير الطبي" },
    imageStatus: "stock",
    primaryKeyword: { en: "dental clinic in Ras Al Khaimah", ar: "عيادة أسنان في رأس الخيمة" },
    secondaryKeywords: {
      en: [
        "dentist Ras Al Khaimah",
        "dental center Al Nakheel",
        "dental implants Ras Al Khaimah",
        "teeth whitening Ras Al Khaimah",
        "orthodontics and braces RAK",
        "dental veneers Ras Al Khaimah",
        "root canal specialist RAK",
        "pediatric dentist Ras Al Khaimah",
      ],
      ar: [
        "طبيب أسنان في رأس الخيمة",
        "مركز أسنان النخيل رأس الخيمة",
        "زراعة الأسنان رأس الخيمة",
        "تبييض الأسنان رأس الخيمة",
        "تقويم الأسنان رأس الخيمة",
        "عدسات وقشور الأسنان رأس الخيمة",
        "علاج عصب الأسنان رأس الخيمة",
        "عيادة أسنان أطفال رأس الخيمة",
      ],
    },
  },
  {
    key: "botox-fillers",
    route: "/services/botox-fillers",
    name: { en: "Botox & Dermal Fillers", ar: "البوتوكس والفيلر" },
    short: { en: "Subtle, physician-led facial aesthetics.", ar: "علاجات تجميل الوجه بإشراف طبي وبنتائج طبيعية." },
    image: scmcResolvedMedia.clinic.botoxFillers,
    imageAlt: { en: "Injectable facial aesthetic treatment performed by a clinician", ar: "علاج تجميلي بالحقن للوجه يجريه طبيب مختص" },
    imageStatus: "stock",
    primaryKeyword: { en: "Botox and dermal fillers in Ras Al Khaimah", ar: "البوتوكس والفيلر في رأس الخيمة" },
    secondaryKeywords: {
      en: [
        "Botox Ras Al Khaimah",
        "dermal fillers RAK",
        "lip filler Ras Al Khaimah",
        "aesthetic clinic Al Nakheel",
        "facial balancing Ras Al Khaimah",
        "masseter Botox RAK",
        "jawline filler Ras Al Khaimah",
        "wrinkle treatment Ras Al Khaimah",
      ],
      ar: [
        "بوتوكس في رأس الخيمة",
        "فيلر في رأس الخيمة",
        "فيلر الشفاه رأس الخيمة",
        "عيادة تجميل في النخيل رأس الخيمة",
        "حقن البوتوكس للتجاعيد رأس الخيمة",
        "نحت خط الفك بالفيلر",
        "بوتوكس الفك والمضغ رأس الخيمة",
        "تجميل الوجه بدون جراحة رأس الخيمة",
      ],
    },
  },
  {
    key: "dermatology",
    route: "/services/dermatology",
    name: { en: "Dermatology & Skin Care", ar: "الجلدية والعناية بالبشرة" },
    short: { en: "Medical assessment and plans for skin, hair and pigmentation.", ar: "تقييم طبي وخطط علاج للبشرة والشعر والتصبغات." },
    image: scmcResolvedMedia.clinic.dermatology,
    imageAlt: { en: "Close-up of healthy skin during a skincare treatment", ar: "لقطة قريبة لبشرة صحية أثناء علاج للعناية بالبشرة" },
    imageStatus: "stock",
    primaryKeyword: { en: "dermatologist in Ras Al Khaimah", ar: "عيادة جلدية في رأس الخيمة" },
    secondaryKeywords: {
      en: [
        "dermatology clinic Ras Al Khaimah",
        "skin specialist Al Nakheel",
        "acne treatment Ras Al Khaimah",
        "melasma and pigmentation RAK",
        "eczema and psoriasis clinic RAK",
        "rosacea treatment Ras Al Khaimah",
        "hair loss and scalp assessment RAK",
        "skin care clinic Ras Al Khaimah",
      ],
      ar: [
        "دكتورة جلدية في رأس الخيمة",
        "طبيب جلدية النخيل رأس الخيمة",
        "علاج حب الشباب رأس الخيمة",
        "علاج الكلف والتصبغات رأس الخيمة",
        "علاج الإكزيما والصدفية رأس الخيمة",
        "علاج الوردية واحمرار البشرة",
        "علاج تساقط الشعر وفروة الرأس رأس الخيمة",
        "فحص البشرة والجلد رأس الخيمة",
      ],
    },
  },
  {
    key: "facials",
    route: "/services/facials",
    name: { en: "Facial Treatments", ar: "علاجات الوجه" },
    short: { en: "Skin renewal protocols chosen after assessment.", ar: "بروتوكولات تجديد البشرة تُختار بعد تقييم الحالة." },
    image: scmcResolvedMedia.clinic.facials,
    imageAlt: { en: "Facial skin treatment being performed in a clinic", ar: "جلسة علاج للبشرة تُجرى داخل العيادة" },
    imageStatus: "stock",
    primaryKeyword: { en: "facial treatments in Ras Al Khaimah", ar: "علاجات الوجه وتنظيف البشرة في رأس الخيمة" },
    secondaryKeywords: {
      en: [
        "Hydrafacial Ras Al Khaimah",
        "deep cleansing facial RAK",
        "skin rejuvenation Ras Al Khaimah",
        "microneedling Al Nakheel",
        "transdermal infusion facial RAK",
        "glowing skin facial clinic RAK",
        "non-surgical skin renewal Ras Al Khaimah",
        "medical facial Al Nakheel",
      ],
      ar: [
        "هيدرافيشل في رأس الخيمة",
        "تنظيف البشرة العميق رأس الخيمة",
        "تجديد البشرة في رأس الخيمة",
        "جلسة نضارة الوجه رأس الخيمة",
        "ميكرونيدلنج في النخيل رأس الخيمة",
        "علاج المسام الواسعة والبهتان",
        "ترطيب البشرة الطبي رأس الخيمة",
        "عناية بالبشرة في رأس الخيمة",
      ],
    },
  },
  {
    key: "laser-hair-removal",
    route: "/services/laser-hair-removal",
    name: { en: "Laser Hair Removal", ar: "إزالة الشعر بالليزر" },
    short: { en: "Laser hair removal for women and men after a suitability check.", ar: "إزالة الشعر بالليزر للنساء والرجال بعد تقييم الملاءمة." },
    image: scmcResolvedMedia.clinic.laser,
    imageAlt: { en: "Laser hair removal handpiece used on a patient's leg", ar: "جهاز إزالة الشعر بالليزر يُستخدم على ساق المريضة" },
    imageStatus: "stock",
    primaryKeyword: { en: "laser hair removal in Ras Al Khaimah", ar: "إزالة الشعر بالليزر في رأس الخيمة" },
    secondaryKeywords: {
      en: [
        "laser clinic Ras Al Khaimah",
        "laser hair removal Al Nakheel",
        "laser hair removal for women RAK",
        "laser hair removal for men Ras Al Khaimah",
        "Alexandrite Nd:YAG laser RAK",
        "full body laser Ras Al Khaimah",
        "cooling laser hair removal RAK",
        "skin-safe laser clinic Ras Al Khaimah",
      ],
      ar: [
        "مركز ليزر في رأس الخيمة",
        "إزالة الشعر بالليزر النخيل",
        "ليزر إزالة الشعر للنساء رأس الخيمة",
        "ليزر إزالة الشعر للرجال رأس الخيمة",
        "ليزر ألكسندرايت في رأس الخيمة",
        "ليزر فل بودي رأس الخيمة",
        "ليزر بالتبريد بدون ألم رأس الخيمة",
        "عيادة ليزر في رأس الخيمة",
      ],
    },
  },
  {
    key: "laboratory",
    route: "/services/laboratory",
    name: { en: "Clinical Laboratory", ar: "المختبر الطبي" },
    short: { en: "On-site testing and diagnostic screening.", ar: "فحوصات وتحاليل تشخيصية داخل المركز." },
    image: scmcResolvedMedia.clinic.laboratory,
    imageAlt: { en: "Laboratory technician handling blood sample tubes", ar: "فني مختبر يتعامل مع أنابيب عينات الدم" },
    imageStatus: "stock",
    primaryKeyword: { en: "medical laboratory in Ras Al Khaimah", ar: "مختبر طبي في رأس الخيمة" },
    secondaryKeywords: {
      en: [
        "blood tests Ras Al Khaimah",
        "clinical laboratory Al Nakheel",
        "diagnostic lab Ras Al Khaimah",
        "health screening RAK",
        "routine blood work Ras Al Khaimah",
        "vitamin deficiency test RAK",
        "rapid lab testing Ras Al Khaimah",
        "medical check-up lab Al Nakheel",
      ],
      ar: [
        "تحاليل طبية في رأس الخيمة",
        "فحص دم في رأس الخيمة",
        "مختبر تحاليل النخيل رأس الخيمة",
        "فحوصات مخبرية شاملة رأس الخيمة",
        "تحليل الفيتامينات رأس الخيمة",
        "فحص صحي دوري في رأس الخيمة",
        "تحاليل سريعة رأس الخيمة",
        "مختبر تشخيصي في رأس الخيمة",
      ],
    },
  },
];

export function getDepartment(key: string): DepartmentInfo | undefined {
  return departments.find((department) => department.key === key);
}
