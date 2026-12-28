import type { ServiceKey } from "@/lib/scmcFullData";

export type Locale = "en" | "ar";

/** A string that exists in both site languages. */
export type Bi = { readonly en: string; readonly ar: string };

/** A list that exists in both site languages. */
export type BiList = { readonly en: readonly string[]; readonly ar: readonly string[] };

export type TreatmentFaq = { readonly q: Bi; readonly a: Bi };

/**
 * One dedicated treatment landing page, rendered at
 * `/{locale}/services/{department}/{slug}`.
 *
 * Content rules (applies to every entry):
 * - Written for patients searching in Ras Al Khaimah; no outcome guarantees,
 *   no prices, no superlatives such as "best".
 * - Arabic is natural, patient-facing Modern Standard Arabic with a Gulf-friendly
 *   tone, never a word-for-word translation.
 */
export type TreatmentContent = {
  /** URL slug, unique across all departments. */
  readonly slug: string;
  /** Parent department (service key) the page lives under. */
  readonly department: ServiceKey;
  /** Short card title, e.g. "Dental Implants". */
  readonly name: Bi;
  /** One or two sentences shown on the department page card. */
  readonly summary: Bi;
  /** Page H1; must include the treatment and Ras Al Khaimah. */
  readonly h1: Bi;
  /** <title>; ideally 50-60 characters including the brand. */
  readonly metaTitle: Bi;
  /** Meta description; ideally 130-158 characters. */
  readonly metaDescription: Bi;
  /** Introduction. Separate paragraphs with a blank line (\n\n). */
  readonly intro: Bi;
  /** Section 2a: who the treatment is for / suitability. */
  readonly whoFor: BiList;
  /** Section 2b: what to expect at the consultation and during care. */
  readonly whatToExpect: BiList;
  /** Section 4: services actually offered. */
  readonly offered: BiList;
  /** Section 3: doctor profile slugs from `lib/officialDoctors.ts`. */
  readonly doctors: readonly string[];
  /** Section 5: patient FAQs, also emitted as FAQPage JSON-LD. */
  readonly faqs: readonly TreatmentFaq[];
  /** Section 6: related treatment slugs. */
  readonly related: readonly string[];
  /** Section 6: blog slugs from `lib/official-blog.generated.ts`. */
  readonly articles: readonly string[];
  /** Default primary keyword (used until overridden elsewhere). */
  readonly primaryKeyword: Bi;
  /** Default secondary keywords. */
  readonly secondaryKeywords: BiList;
};
