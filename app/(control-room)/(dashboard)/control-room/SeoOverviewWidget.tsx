import type {ControlRoomService} from '@/sanity/lib/control-room'
import {departments} from '@/lib/departments'
import {SeoOverviewClient, type ServiceSeoSummary} from './SeoOverviewClient'

function parseKeywords(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.map((item) => item.trim()).filter(Boolean)
  if (typeof value === 'string') return value.split(/[,،]+/).map((item) => item.trim()).filter(Boolean)
  return []
}

export function SeoOverviewWidget({services}: {services: ControlRoomService[]}) {
  const summaries: ServiceSeoSummary[] = departments.map((dept) => {
    const match = services.find((item) => item.key === dept.key || item.slug === dept.key)
    const seo = match?.seo

    const cmsSecondaryEn = parseKeywords(seo?.secondaryKeywordsEn)
    const cmsSecondaryAr = parseKeywords(seo?.secondaryKeywordsAr)

    const missingEn: string[] = []
    if (!seo?.metaTitleEn?.trim()) missingEn.push('Title')
    if (!seo?.metaDescriptionEn?.trim()) missingEn.push('Description')
    if (!seo?.primaryKeywordEn?.trim()) missingEn.push('Primary Keyword')
    if (cmsSecondaryEn.length === 0) missingEn.push('Secondary Keywords')

    const missingAr: string[] = []
    if (!seo?.metaTitleAr?.trim()) missingAr.push('Title')
    if (!seo?.metaDescriptionAr?.trim()) missingAr.push('Description')
    if (!seo?.primaryKeywordAr?.trim()) missingAr.push('Primary Keyword')
    if (cmsSecondaryAr.length === 0) missingAr.push('Secondary Keywords')

    return {
      key: dept.key,
      label: match?.titleEn || dept.name.en,
      labelAr: match?.titleAr || dept.name.ar,
      primaryEn: seo?.primaryKeywordEn?.trim() || dept.primaryKeyword.en,
      primaryAr: seo?.primaryKeywordAr?.trim() || dept.primaryKeyword.ar,
      secondaryEn: cmsSecondaryEn.length > 0 ? cmsSecondaryEn : [...dept.secondaryKeywords.en],
      secondaryAr: cmsSecondaryAr.length > 0 ? cmsSecondaryAr : [...dept.secondaryKeywords.ar],
      sourceEn: seo?.primaryKeywordEn?.trim() || cmsSecondaryEn.length > 0 ? 'cms' : 'default',
      sourceAr: seo?.primaryKeywordAr?.trim() || cmsSecondaryAr.length > 0 ? 'cms' : 'default',
      missingEn,
      missingAr,
    }
  })

  return (
    <SeoOverviewClient
      summaries={summaries}
      ga4Configured={Boolean(process.env.GA4_PROPERTY_ID)}
      gscConfigured={Boolean(process.env.GSC_SITE_URL)}
    />
  )
}
