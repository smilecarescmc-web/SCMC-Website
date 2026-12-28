import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { getDepartmentMetadata } from "@/lib/service-metadata";
import { getServiceByKey } from "@/sanity/lib/fetchers";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return getDepartmentMetadata("laser-hair-removal");
}

export default async function Page() {
  const service = await getServiceByKey("laser-hair-removal");
  return <ServicePage service={service} />;
}
