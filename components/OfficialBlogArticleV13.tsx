"use client";
import { useCmsText } from "@/components/CmsContent";


import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useScmcLocale } from "@/lib/locale-client";
import { ScmcFrame } from "@/components/ScmcFrame";
import { Breadcrumbs } from "@/components/Breadcrumbs";

type Article = {
  slug: string;
  titleEn: string;
  titleAr: string | null;
  sourceUrl: string;
  sourceArUrl: string | null;
  date: string | null;
  categories: readonly string[];
  categoriesAr?: readonly string[];
  featuredImage: string | null;
  contentEn: string;
  contentAr: string | null;
};

type Related = {
  slug: string;
  titleEn: string;
  titleAr: string | null;
  featuredImage: string | null;
};

function localizeArticleLinks(html: string, locale: "en" | "ar") {
  const contact = `/${locale}/contact#appointment`;
  return html
    .replace(/https:\/\/smilecare\.ae\/book-an-appointment\/?/gi, contact)
    .replace(/https:\/\/smilecare\.ae\/ar\/%d8%a7%d8%ad%d8%ac%d8%b2-%d9%85%d9%88%d8%b9%d8%af%d8%a7%d9%8b\/?/gi, contact)
    .replace(/https:\/\/wa\.me\/\+?97172282080/gi, "https://wa.me/97172282080");
}

export function OfficialBlogArticleV13({ article, related = [] }: { article: Article; related?: Related[] }) {
  const cmsText = useCmsText();
  const { ar, locale } = useScmcLocale();
  const hasArabic = Boolean(article.contentAr);
  const title = ar && article.titleAr ? article.titleAr : article.titleEn;
  const rawContent = ar && article.contentAr ? article.contentAr : article.contentEn;
  const content = localizeArticleLinks(rawContent, locale);
  const source = ar && article.sourceArUrl ? article.sourceArUrl : article.sourceUrl;
  const date = article.date
    ? new Intl.DateTimeFormat(ar ? "ar-AE" : "en-GB", { dateStyle: "long" }).format(new Date(article.date))
    : null;

  if (ar && !hasArabic) {
    return (
      <ScmcFrame>
        <section className="scmc-inner-hero">
          <div className="scmc-shell scmc-inner-hero__grid">
            <div>
              <p className="scmc-eyebrow">{cmsText("ARTICLE", "المقال")}</p>
              <h1>{cmsText("This article is available in English only.", "هذا المقال متاح باللغة الإنجليزية فقط.")}</h1>
            </div>
            <div>
              <p style={{ color: "var(--scmc-text-soft)", marginBottom: 18 }}>
                {cmsText("We preserve officially published medical content and do not add unapproved translations.", "نحافظ على المحتوى الطبي المنشور رسمياً ولا نضيف ترجمة غير معتمدة للمقال.")}
              </p>
              <Link className="scmc-button scmc-button--primary" href={`/en/blog/${article.slug}`}>
                {cmsText("Open the English version", "فتح النسخة الإنجليزية")}
              </Link>
            </div>
          </div>
        </section>
      </ScmcFrame>
    );
  }

  return (
    <ScmcFrame>
      <article className="scmc-article" data-scmc-no-translate="true">
        <div className="scmc-shell scmc-article__head">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: cmsText("Home", "الرئيسية"), path: "/" },
              { label: cmsText("Blog", "المدونة"), path: "/blog" },
              { label: title, path: `/blog/${article.slug}` },
            ]}
          />
          <Link href={`/${locale}/blog`} className="scmc-profile-back">{cmsText("Back to blog", "العودة إلى المدونة")}</Link>
          <p className="scmc-eyebrow">{cmsText("SMILE CARE ARTICLE", "مقال سمايل كير")}</p>
          <h1>{title}</h1>
          <div className="scmc-article__meta">
            {date ? <span>{date}</span> : null}
            {article.categories.map((category, index) => <span key={category}>{ar ? article.categoriesAr?.[index] || cmsText(category, "مقال طبي") : category}</span>)}
            {ar && !hasArabic ? <span>EN · {cmsText("official source", "المصدر الرسمي")}</span> : null}
          </div>
        </div>

        {article.featuredImage ? (
          <figure className="scmc-shell scmc-article__hero">
            <img src={article.featuredImage} alt="" />
          </figure>
        ) : null}

        <div className="scmc-shell scmc-article__layout">
          <div className="scmc-article__prose" dangerouslySetInnerHTML={{ __html: content }} />
          <aside className="scmc-article__aside">
            <span>{cmsText("OFFICIAL SOURCE", "المصدر الرسمي")}</span>
            <a href={source} target="_blank" rel="noopener noreferrer">smilecare.ae <ArrowUpRight size={11} /></a>
            <Link href={`/${locale}/contact#appointment`} className="scmc-button scmc-button--primary">
              {cmsText("Request appointment", "طلب موعد")}
            </Link>
          </aside>
        </div>
      </article>

      {related.length ? (
        <section className="scmc-section scmc-section--soft">
          <div className="scmc-shell">
            <div className="scmc-section-head">
              <div>
                <p className="scmc-eyebrow">{cmsText("CONTINUE READING", "قراءة إضافية")}</p>
                <h2>{cmsText("Related articles", "مقالات ذات صلة")}</h2>
              </div>
              <Link className="scmc-text-link" href={`/${locale}/blog`}>{cmsText("All articles", "كل المقالات")} <ArrowUpRight size={11} /></Link>
            </div>
            <div className="scmc-related-grid">
              {related.map((item) => (
                <Link href={`/${locale}/blog/${item.slug}`} key={item.slug} className="scmc-related-card">
                  <div>{item.featuredImage ? <img src={item.featuredImage} alt="" /> : null}</div>
                  <h3>{ar && item.titleAr ? item.titleAr : item.titleEn}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </ScmcFrame>
  );
}
