import { getBlogPosts, getDoctors, getServices } from "@/sanity/lib/fetchers";
import { HomePageClient } from "@/components/HomePageClient";

export const revalidate = 60;

export default async function HomePage() {
  const [services, doctors, posts] = await Promise.all([
    getServices(),
    getDoctors(),
    getBlogPosts(),
  ]);

  return <HomePageClient services={services} doctors={doctors} posts={posts} />;
}
