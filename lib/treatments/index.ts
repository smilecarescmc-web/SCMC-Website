import type { ServiceKey } from "@/lib/scmcFullData";
import { aestheticTreatments } from "./aesthetics";
import { dentalCareTreatments } from "./dental-care";
import { dentalCosmeticTreatments } from "./dental-cosmetic";
import { skinMedicalTreatments } from "./skin-medical";
import type { TreatmentContent } from "./types";

export type { Bi, BiList, Locale, TreatmentContent, TreatmentFaq } from "./types";

/** Every dedicated treatment landing page, in display order. */
export const treatments: readonly TreatmentContent[] = [
  ...dentalCosmeticTreatments,
  ...dentalCareTreatments,
  ...aestheticTreatments,
  ...skinMedicalTreatments,
];

export function getTreatment(department: string, slug: string): TreatmentContent | undefined {
  return treatments.find((treatment) => treatment.department === department && treatment.slug === slug);
}

export function getTreatmentBySlug(slug: string): TreatmentContent | undefined {
  return treatments.find((treatment) => treatment.slug === slug);
}

export function getTreatmentsByDepartment(department: ServiceKey | string): readonly TreatmentContent[] {
  return treatments.filter((treatment) => treatment.department === department);
}

export function treatmentPath(treatment: Pick<TreatmentContent, "department" | "slug">): string {
  return `/services/${treatment.department}/${treatment.slug}`;
}
