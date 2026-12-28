"use client";
import { useCmsText } from "@/components/CmsContent";


import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useScmcLocale } from "@/lib/locale-client";
import { ScmcFrame } from "@/components/ScmcFrame";
import { Breadcrumbs } from "@/components/Breadcrumbs";

type Card = {
  slug: string;
  titleEn: string;
  titleAr: string | null;
  date: string | null;
  categories: readonly string[];
  categoriesAr?: readonly string[];
  featuredImage: string | null;
  hasArabic: boolean;
};

function categoryLabel(category: string, ar: boolean) {
  if (!ar) return category;
  const normalized = category.toUpperCase();
  if (normalized.includes("DENT")) return "طب الأسنان";
  if (normalized.includes("DERM") || normalized.includes("SKIN")) return "الجلدية";
  if (normalized.includes("AESTH")) return "التجميل";
  return "مقال طبي";
}

export function OfficialBlogIndexV13({ cards }: { cards: Card[] }) {
  const cmsText = useCmsText();
  const { ar, locale } = useScmcLocale();

  const visibleCards = cards;

  return (
    <ScmcFrame>
      <section className="scmc-inner-hero scmc-blog-intro">
        <div className="scmc-shell">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: cmsText("Home", "الرئيسية"), path: "/" },
              { label: cmsText("Blog", "المدونة"), path: "/blog" },
            ]}
          />
          <div className="scmc-inner-hero__grid">
            <div>
              <p className="scmc-eyebrow">{cmsText("SMILE CARE BLOG", "المدونة")}</p>
              <h1>{cmsText("Medical reading from Smile Care.", "قراءة طبية من خبرة سمايل كير.")}</h1>
            </div>
            <p>{cmsText("Medical insights from Smile Care to help you better understand your care and treatment options.", "مقالات ونصائح طبية من سمايل كير تساعدك على فهم خيارات العناية والعلاج بشكل أوضح.")}</p>
          </div>
        </div>
      </section>

      <section className="scmc-section scmc-section--soft">
        <div className={`scmc-shell scmc-blog-grid ${visibleCards.length === 1 ? "is-single" : ""}`}>
          {visibleCards.map((article, index) => {
            const hasArabicTitle = ar && Boolean(article.titleAr);
            const title = hasArabicTitle ? article.titleAr! : article.titleEn;
            const date = article.date
              ? new Intl.DateTimeFormat(ar ? "ar-AE" : "en-GB", { dateStyle: "medium" }).format(new Date(article.date))
              : null;

            return (
              <Link key={article.slug} href={`/${locale}/blog/${article.slug}`} className={`scmc-blog-card ${index === 0 && visibleCards.length > 1 ? "is-featured" : ""}`}>
                <div className="scmc-blog-card__media">
                  {article.featuredImage ? <img src={article.featuredImage} alt="" loading={index < 2 ? "eager" : "lazy"} /> : <div className="scmc-blog-card__fallback">SMILE CARE</div>}
                </div>
                <div className="scmc-blog-card__body">
                  <div className="scmc-blog-card__meta">
                    {date ? <span>{date}</span> : null}
                    {article.categories[0] ? <span>{ar ? article.categoriesAr?.[0] || categoryLabel(article.categories[0], ar) : article.categories[0]}</span> : null}
                    {ar && !article.hasArabic ? <span>EN</span> : null}
                  </div>
                  <h2>{title}</h2>
                  <span className="scmc-text-link">{cmsText("Read article", "قراءة المقال")} <ArrowUpRight size={11} /></span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </ScmcFrame>
  );
}
