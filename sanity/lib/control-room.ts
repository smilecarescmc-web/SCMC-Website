import 'server-only'
import {client} from './client'

export type ControlRoomDoctor = {
  _id: string; nameEn?: string; nameAr?: string; specialtyEn?: string; specialtyAr?: string
  image?: string; displayOrder?: number; slug?: string; isActive?: boolean
}
export type ControlRoomSeo = {
  metaTitleEn?: string; metaTitleAr?: string
  metaDescriptionEn?: string; metaDescriptionAr?: string
  primaryKeywordEn?: string; primaryKeywordAr?: string
  secondaryKeywordsEn?: string | string[]; secondaryKeywordsAr?: string | string[]
}
export type ControlRoomService = {
  _id: string; titleEn?: string; titleAr?: string; descriptionEn?: string; descriptionAr?: string
  kickerEn?: string; kickerAr?: string; introEn?: string; introAr?: string
  nextEn?: string; nextAr?: string; bulletsEn?: string[]; bulletsAr?: string[]
  index?: string; route?: string
  image?: string; displayOrder?: number; slug?: string; key?: string; isActive?: boolean
  seo?: ControlRoomSeo
}
export type ControlRoomArticle = {
  _id: string; titleEn?: string; titleAr?: string; categories?: string[]; categoriesAr?: string[]
  date?: string; featuredImage?: string; slug?: string; excerptEn?: string; excerptAr?: string; isActive?: boolean
  seo?: ControlRoomSeo
}
export type ControlRoomBooking = {
  _id: string; referenceId?: string; patientName?: string; phoneNumber?: string
  departmentOrService?: string; preferredDoctor?: string; preferredContactMethod?: string
  preferredDateTime?: string; locale?: string; status?: string; submittedAt?: string; staffNotes?: string
}
export type ControlRoomSingleton = Record<string, unknown> & {_id: string}

const SANITY_READ_TIMEOUT_MS = 1800

function getLiveControlRoomClient(perspective: 'published' | 'raw' = 'published') {
  const token = process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
  return token
    ? client.withConfig({useCdn: false, perspective, token})
    : client.withConfig({useCdn: false, perspective})
}

async function liveFetch<T>(query: string, params: Record<string, unknown> = {}, perspective: 'published' | 'raw' = 'published'): Promise<T> {
  const controller = new AbortController()
  let timeout: ReturnType<typeof setTimeout> | undefined
  const timedOut = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => {
      controller.abort()
      reject(new Error('Content read exceeded the Control Room timeout.'))
    }, SANITY_READ_TIMEOUT_MS)
  })
  try {
    const liveClient = getLiveControlRoomClient(perspective)
    return await Promise.race([
      liveClient.fetch<T>(query, params, {cache: 'no-store', signal: controller.signal}),
      timedOut,
    ])
  } finally {
    if (timeout) clearTimeout(timeout)
  }
}

export async function getControlRoomOverview() {
  try {
    const totals = await liveFetch<{doctors: number; services: number; articles: number; bookings: number}>(`{
      "doctors": count(*[_type == "doctor" && isActive != false]),
      "services": count(*[_type == "service" && isActive != false]),
      "articles": count(*[_type == "post" && isActive != false]),
      "bookings": count(*[_type == "bookingLead"])
    }`)
    return {...totals, connected: true}
  } catch {
    return {doctors: 0, services: 0, articles: 0, bookings: 0, connected: false}
  }
}

export async function getControlRoomDoctors(): Promise<ControlRoomDoctor[]> {
  try { return await liveFetch('*[_type == "doctor"] | order(displayOrder asc, nameEn asc) {_id,nameEn,nameAr,specialtyEn,specialtyAr,displayOrder,isActive,"slug":slug.current,"image":image.asset->url}') }
  catch { return [] }
}

export async function getControlRoomServices(): Promise<ControlRoomService[]> {
  try { return await liveFetch('*[_type == "service"] | order(displayOrder asc, titleEn asc) {_id,index,route,titleEn,titleAr,kickerEn,kickerAr,descriptionEn,descriptionAr,introEn,introAr,nextEn,nextAr,bulletsEn,bulletsAr,displayOrder,key,isActive,seo,"slug":slug.current,"image":image.asset->url}') }
  catch { return [] }
}

export async function getControlRoomArticles(): Promise<ControlRoomArticle[]> {
  try { return await liveFetch('*[_type == "post"] | order(date desc) {_id,titleEn,titleAr,categories,categoriesAr,date,isActive,seo,"slug":slug.current,excerptEn,excerptAr,"featuredImage":featuredImage.asset->url}') }
  catch { return [] }
}

export async function getControlRoomBookings(): Promise<ControlRoomBooking[]> {
  try {
    return await liveFetch<ControlRoomBooking[]>(
      '*[_type == "bookingLead"] | order(submittedAt desc) {_id,referenceId,patientName,phoneNumber,departmentOrService,preferredDoctor,preferredContactMethod,preferredDateTime,locale,status,submittedAt,staffNotes}',
    )
  } catch {
    return []
  }
}

export async function getControlRoomSingleton(id: string): Promise<ControlRoomSingleton | null> {
  if (!['siteSettings', 'homePage', 'aboutPage', 'contactPage'].includes(id)) return null
  try {
    const token = process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
    const singletonClient = token
      ? client.withConfig({useCdn: false, perspective: 'raw', token})
      : client.withConfig({useCdn: false})
    const draftId = `drafts.${id}`
    const documents = await singletonClient.fetch<ControlRoomSingleton[]>(
      '*[_id in [$id, $draftId]]{...,"heroImageUrl":heroImage.asset->url,"contactImageUrl":contactImage.asset->url}',
      {id, draftId},
      {cache: 'no-store'},
    )
    return documents.find((document) => document._id === draftId)
      || documents.find((document) => document._id === id)
      || {_id: id, _type: id}
  } catch {
    return {_id: id, _type: id}
  }
}

export function controlRoomWriteReady() {
  return Boolean(process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN) && Boolean(process.env.CONTROL_ROOM_ACCESS_KEY)
}
