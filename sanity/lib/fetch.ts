import {draftMode} from 'next/headers'
import {client} from './client'
import {SINGLETONS_QUERY} from './queries'

export type CopyEntry = {key: string; section?: string; source?: string; english?: string; arabic?: string}
export type SiteSettingsData = Record<string, unknown> & {copyEntries?: CopyEntry[]}
export type PageSingletonData = Record<string, unknown> & {
  _id: string
  copyEntries?: CopyEntry[]
  seoTitleEn?: string
  seoTitleAr?: string
  seoDescriptionEn?: string
  seoDescriptionAr?: string
  [key: string]: unknown
}
export type PublicSiteContent = {
  siteSettings: SiteSettingsData | null
  homePage: PageSingletonData | null
  aboutPage: PageSingletonData | null
  contactPage: PageSingletonData | null
}

const EMPTY_CONTENT: PublicSiteContent = {siteSettings: null, homePage: null, aboutPage: null, contactPage: null}

export async function getPublicSiteContent(draft = false): Promise<PublicSiteContent> {
  const token = process.env.SANITY_API_READ_TOKEN
  const queryClient = draft && token
    ? client.withConfig({useCdn: false, token, perspective: 'drafts'})
    : client.withConfig({useCdn: false, perspective: 'published'})
  const options = draft ? {cache: 'no-store' as const} : {next: {revalidate: 300}}
  const request = queryClient.fetch<Array<PageSingletonData & { _id: string }>>(SINGLETONS_QUERY, {}, options)
    .then((docs) => {
      const byId = new Map(docs.map((doc) => [doc._id, doc]))
      return {
        siteSettings: (byId.get('siteSettings') as SiteSettingsData | undefined) || null,
        homePage: byId.get('homePage') || null,
        aboutPage: byId.get('aboutPage') || null,
        contactPage: byId.get('contactPage') || null,
      }
    })
  try {
    return await Promise.race([
      request,
      new Promise<PublicSiteContent>((resolve) => setTimeout(() => resolve(EMPTY_CONTENT), 600)),
    ])
  } catch {
    return EMPTY_CONTENT
  }
}

export async function getDraftAwareSiteContent(): Promise<PublicSiteContent> {
  try {
    const {isEnabled} = await draftMode()
    return getPublicSiteContent(isEnabled)
  } catch {
    return getPublicSiteContent(false)
  }
}
