import { client } from './client'
import {
  DOCTORS_QUERY,
  DOCTOR_BY_SLUG_QUERY,
  BLOG_POSTS_QUERY,
  BLOG_POST_BY_SLUG_QUERY,
  SERVICES_QUERY,
  SERVICE_BY_KEY_QUERY,
} from './queries'
import { officialDoctors, type OfficialDoctorSummary } from '@/lib/officialDoctors'
import { officialBlogData } from '@/lib/official-blog.generated'
import { services as localServices, type Service } from '@/lib/scmcFullData'

export type SanityDoctor = OfficialDoctorSummary & {
  _id?: string
  bioEn?: any
  bioAr?: any
  qualificationsEn?: string[]
  qualificationsAr?: string[]
  sourceUrl?: string
  displayOrder?: number
  seo?: {metaTitleEn?: string; metaTitleAr?: string; metaDescriptionEn?: string; metaDescriptionAr?: string}
}

export type SanityBlogPost = {
  slug: string
  titleEn: string
  requestedTitleEn?: string
  titleAr: string | null
  sourceUrl?: string | null
  sourceArUrl?: string | null
  officialPostId?: number | null
  officialArabicPostId?: number | null
  date: string
  categories: readonly string[]
  categoriesAr?: readonly string[]
  featuredImage: string
  contentEn: string | null
  contentAr: string | null
  bodyEn?: any
  bodyAr?: any
  rawHtmlEn?: string | null
  rawHtmlAr?: string | null
  excerptEn?: string
  excerptAr?: string
  seo?: {
    metaTitleEn?: string
    metaTitleAr?: string
    metaDescriptionEn?: string
    metaDescriptionAr?: string
    primaryKeywordEn?: string
    primaryKeywordAr?: string
    secondaryKeywordsEn?: string | string[]
    secondaryKeywordsAr?: string | string[]
  }
}

export type SanityService = Service & {
  _id?: string
  titleAr?: string
  kickerAr?: string
  descriptionAr?: string
  introAr?: string
  nextEn?: string
  nextAr?: string
  bulletsAr?: string[]
  seo?: {
    metaTitleEn?: string
    metaTitleAr?: string
    metaDescriptionEn?: string
    metaDescriptionAr?: string
    primaryKeywordEn?: string
    primaryKeywordAr?: string
    secondaryKeywordsEn?: string | string[]
    secondaryKeywordsAr?: string | string[]
  }
}

const DEFAULT_REVALIDATE = 300 // ISR revalidation cadence in seconds
const livePublicClient = client.withConfig({useCdn: false, perspective: 'published'})

function portableTextHtml(value: any): string {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return ''
  const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  return value.map((block: any) => {
    if (block?._type !== 'block' || !Array.isArray(block.children)) return ''
    const text = block.children.map((child: any) => {
      let value = escapeHtml(typeof child.text === 'string' ? child.text : '')
      for (const mark of child.marks || []) {
        if (mark === 'strong') value = `<strong>${value}</strong>`
        else if (mark === 'em') value = `<em>${value}</em>`
        else if (mark === 'underline') value = `<u>${value}</u>`
        else if (mark === 'code') value = `<code>${value}</code>`
      }
      return value
    }).join('')
    if (block.style === 'h2') return `<h2>${text}</h2>`
    if (block.style === 'h3') return `<h3>${text}</h3>`
    if (block.style === 'blockquote') return `<blockquote>${text}</blockquote>`
    if (block.listItem) return `<li>${text}</li>`
    return `<p>${text}</p>`
  }).join('')
}

/**
 * Fetch all published doctors from Sanity with safe fallback to local bundled data.
 */
export async function getDoctors(): Promise<SanityDoctor[]> {
  try {
    const data = await livePublicClient.fetch<any[]>(
      DOCTORS_QUERY,
      {},
      {
        next: {
          revalidate: DEFAULT_REVALIDATE,
          tags: ['doctor'],
        },
      }
    )

    if (Array.isArray(data) && data.length > 0) {
      return data.map((item) => {
        const fallback = officialDoctors.find((doctor) => doctor.slug === item.slug)
        return {
          slug: item.slug,
          nameEn: item.nameEn || fallback?.nameEn || '',
          nameAr: item.nameAr || fallback?.nameAr || item.nameEn || '',
          specialtyEn: item.specialtyEn || fallback?.specialtyEn || '',
          specialtyAr: item.specialtyAr || fallback?.specialtyAr || item.specialtyEn || '',
          image: item.image || fallback?.image || '/media/doctors-fast/' + item.slug + '.webp',
          noteEn: item.noteEn || fallback?.noteEn || '',
          noteAr: item.noteAr || fallback?.noteAr || '',
          bioEn: item.bioEn || fallback?.noteEn,
          bioAr: item.bioAr || fallback?.noteAr,
          qualificationsEn: item.qualificationsEn || [],
          qualificationsAr: item.qualificationsAr || [],
          sourceUrl: item.sourceUrl,
          displayOrder: item.displayOrder,
          seo: item.seo,
        }
      })
    }
  } catch (err) {
    console.warn('[Sanity Fetch Warning] Failed to fetch doctors from Sanity, using fallback:', err)
  }

  return officialDoctors.map((d) => ({ ...d }))
}

/**
 * Fetch a single doctor by slug from Sanity with fallback.
 */
export async function getDoctorBySlug(slug: string): Promise<SanityDoctor | null> {
  const fallback = officialDoctors.find((d) => d.slug === slug)
  try {
    const doc = await livePublicClient.fetch<any>(
      DOCTOR_BY_SLUG_QUERY,
      { slug },
      {
        next: {
          revalidate: DEFAULT_REVALIDATE,
          tags: ['doctor', `doctor:${slug}`],
        },
      }
    )

    if (doc && doc.slug) {
      return {
        slug: doc.slug,
        nameEn: doc.nameEn || fallback?.nameEn || '',
        nameAr: doc.nameAr || fallback?.nameAr || doc.nameEn || '',
        specialtyEn: doc.specialtyEn || fallback?.specialtyEn || '',
        specialtyAr: doc.specialtyAr || fallback?.specialtyAr || doc.specialtyEn || '',
        image: doc.image || fallback?.image || '/media/doctors-fast/' + doc.slug + '.webp',
        noteEn: doc.noteEn || fallback?.noteEn || '',
        noteAr: doc.noteAr || fallback?.noteAr || '',
        bioEn: doc.bioEn || fallback?.noteEn,
        bioAr: doc.bioAr || fallback?.noteAr,
        qualificationsEn: doc.qualificationsEn || [],
        qualificationsAr: doc.qualificationsAr || [],
        sourceUrl: doc.sourceUrl,
        seo: doc.seo,
      }
    }
  } catch (err) {
    console.warn(`[Sanity Fetch Warning] Failed to fetch doctor ${slug} from Sanity:`, err)
  }

  return fallback ? { ...fallback } : null
}

/**
 * Fetch all published blog articles from Sanity with fallback.
 */
export async function getBlogPosts(): Promise<SanityBlogPost[]> {
  try {
    const data = await livePublicClient.fetch<any[]>(
      BLOG_POSTS_QUERY,
      {},
      {
        next: {
          revalidate: DEFAULT_REVALIDATE,
          tags: ['post'],
        },
      }
    )

    if (Array.isArray(data) && data.length > 0) {
      return data.map((item) => {
        const fallback = officialBlogData.find((post) => post.slug === item.slug) as SanityBlogPost | undefined
        return ({
        slug: item.slug,
        titleEn: item.titleEn || fallback?.titleEn || '',
        requestedTitleEn: item.titleEn || '',
        titleAr: item.titleAr || fallback?.titleAr || null,
        sourceUrl: item.sourceUrl || null,
        sourceArUrl: null,
        officialPostId: item.officialPostId || null,
        officialArabicPostId: null,
        date: item.date || fallback?.date || new Date().toISOString(),
        categories: item.categories || fallback?.categories || ['DENTAL'],
        categoriesAr: item.categoriesAr || fallback?.categoriesAr,
        featuredImage: item.featuredImage || fallback?.featuredImage || '',
        contentEn: item.rawHtmlEn || item.contentEn || portableTextHtml(item.bodyEn) || fallback?.contentEn || '',
        contentAr: item.rawHtmlAr || item.contentAr || portableTextHtml(item.bodyAr) || fallback?.contentAr || null,
        bodyEn: item.bodyEn,
        bodyAr: item.bodyAr,
        excerptEn: item.excerptEn,
        excerptAr: item.excerptAr,
        seo: item.seo,
      })})
    }
  } catch (err) {
    console.warn('[Sanity Fetch Warning] Failed to fetch blog posts from Sanity, using fallback:', err)
  }

  return officialBlogData.map((p) => ({ ...p }))
}

/**
 * Fetch a single blog post by slug from Sanity with fallback.
 */
export async function getBlogPostBySlug(slug: string): Promise<SanityBlogPost | null> {
  const fallback = officialBlogData.find((p) => p.slug === slug) as SanityBlogPost | undefined
  try {
    const post = await livePublicClient.fetch<any>(
      BLOG_POST_BY_SLUG_QUERY,
      { slug },
      {
        next: {
          revalidate: DEFAULT_REVALIDATE,
          tags: ['post', `post:${slug}`],
        },
      }
    )

    if (post && post.slug) {
      return {
        slug: post.slug,
        titleEn: post.titleEn || fallback?.titleEn || '',
        requestedTitleEn: post.titleEn || '',
        titleAr: post.titleAr || fallback?.titleAr || null,
        sourceUrl: post.sourceUrl || null,
        sourceArUrl: null,
        officialPostId: post.officialPostId || null,
        officialArabicPostId: null,
        date: post.date || fallback?.date || new Date().toISOString(),
        categories: post.categories || fallback?.categories || ['DENTAL'],
        categoriesAr: post.categoriesAr || fallback?.categoriesAr,
        featuredImage: post.featuredImage || fallback?.featuredImage || '',
        contentEn: post.rawHtmlEn || post.contentEn || portableTextHtml(post.bodyEn) || fallback?.contentEn || '',
        contentAr: post.rawHtmlAr || post.contentAr || portableTextHtml(post.bodyAr) || fallback?.contentAr || null,
        bodyEn: post.bodyEn,
        bodyAr: post.bodyAr,
        excerptEn: post.excerptEn,
        excerptAr: post.excerptAr,
        seo: post.seo,
      }
    }
  } catch (err) {
    console.warn(`[Sanity Fetch Warning] Failed to fetch post ${slug} from Sanity:`, err)
  }

  return fallback ? { ...fallback } : null
}

/**
 * Map a Sanity service document safely, supporting both the 6 core local
 * departments and newly created custom services added in Control Room.
 */
function mapSanityService(item: any, idx = 0): SanityService {
  const fallback = localServices.find((s) => s.key === item.key)
  const key = String(item.key || item.slug || `service-${idx + 1}`)
  const route = item.route || fallback?.route || `/services/${key}`
  return {
    _id: item._id,
    key: key as Service['key'],
    index: item.index || fallback?.index || String(idx + 1).padStart(2, '0'),
    title: item.titleEn || fallback?.title || 'Untitled Service',
    kicker: item.kickerEn || fallback?.kicker || 'Smile Care Medical Center',
    description: item.descriptionEn || fallback?.description || '',
    intro: item.introEn || fallback?.intro || item.descriptionEn || '',
    bullets: Array.isArray(item.bulletsEn) && item.bulletsEn.length > 0 ? item.bulletsEn : (fallback?.bullets || []),
    image: item.image || fallback?.image || '',
    route,
    meta: Array.isArray(item.meta) && item.meta.length > 0 ? item.meta : (fallback?.meta || []),
    titleAr: item.titleAr || undefined,
    kickerAr: item.kickerAr || undefined,
    descriptionAr: item.descriptionAr || undefined,
    introAr: item.introAr || undefined,
    nextEn: item.nextEn,
    nextAr: item.nextAr,
    bulletsAr: Array.isArray(item.bulletsAr) ? item.bulletsAr : undefined,
    seo: item.seo,
  }
}

/**
 * Fetch all clinical services from Sanity with fallback.
 */
export async function getServices(): Promise<SanityService[]> {
  try {
    const data = await livePublicClient.fetch<any[]>(
      SERVICES_QUERY,
      {},
      {
        next: {
          revalidate: DEFAULT_REVALIDATE,
          tags: ['service'],
        },
      }
    )

    if (Array.isArray(data) && data.length > 0) {
      return data.map((item, idx) => mapSanityService(item, idx))
    }
  } catch (err) {
    console.warn('[Sanity Fetch Warning] Failed to fetch services from Sanity, using fallback:', err)
  }

  return localServices.map((s) => ({ ...s }))
}

/**
 * Fetch a single service by key from Sanity with safe fallback.
 * Returns null if the service does not exist in either Sanity or local defaults.
 */
export async function getServiceByKey(key: string): Promise<SanityService | null> {
  try {
    const svc = await livePublicClient.fetch<any>(
      SERVICE_BY_KEY_QUERY,
      { key },
      {
        next: {
          revalidate: DEFAULT_REVALIDATE,
          tags: ['service', `service:${key}`],
        },
      }
    )

    if (svc && (svc.key || svc.slug)) {
      return mapSanityService(svc)
    }
  } catch (err) {
    console.warn(`[Sanity Fetch Warning] Failed to fetch service ${key} from Sanity:`, err)
  }

  const localFallback = localServices.find((s) => s.key === key)
  return localFallback ? { ...localFallback } : null
}
