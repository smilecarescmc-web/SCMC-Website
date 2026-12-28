import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { getDepartmentMetadata } from "@/lib/service-metadata";
import { getServiceByKey } from "@/sanity/lib/fetchers";
import { getService } from "@/lib/scmcFullData";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return getDepartmentMetadata("botox-fillers");
}

export default async function Page() {
  const service = (await getServiceByKey("botox-fillers")) || getService("botox-fillers");
  return <ServicePage service={service} />;
}
