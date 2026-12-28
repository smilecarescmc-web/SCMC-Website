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
  image?: string; displayOrder?: number; slug?: string; key?: string; isActive?: boolean
  seo?: ControlRoomSeo
}
export type ControlRoomArticle = {
  _id: string; titleEn?: string; titleAr?: string; categories?: string[]; categoriesAr?: string[]
  date?: string; featuredImage?: string; slug?: string; excerptEn?: string; isActive?: boolean
  seo?: ControlRoomSeo
}
export type ControlRoomBooking = {
  _id: string; referenceId?: string; patientName?: string; phoneNumber?: string
  departmentOrService?: string; preferredDoctor?: string; preferredContactMethod?: string
  preferredDateTime?: string; locale?: string; status?: string; submittedAt?: string; staffNotes?: string
}
export type ControlRoomSingleton = Record<string, unknown> & {_id: string}

const options = {next: {revalidate: 300, tags: ['control-room']}}
const SANITY_READ_TIMEOUT_MS = 1800

async function safeFetch<T>(query: string, params: Record<string, unknown> = {}): Promise<T> {
  const controller = new AbortController()
  let timeout: ReturnType<typeof setTimeout> | undefined
  const timedOut = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => {
      controller.abort()
      reject(new Error('Sanity read exceeded the Control Room timeout.'))
    }, SANITY_READ_TIMEOUT_MS)
  })
  try {
    return await Promise.race([client.fetch<T>(query, params, {...options, signal: controller.signal}), timedOut])
  } finally {
    if (timeout) clearTimeout(timeout)
  }
}

export async function getControlRoomOverview() {
  try {
    const totals = await safeFetch<{doctors: number; services: number; articles: number; bookings: number}>(`{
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
  try { return await safeFetch('*[_type == "doctor"] | order(displayOrder asc, nameEn asc) {_id,nameEn,nameAr,specialtyEn,specialtyAr,displayOrder,isActive,"slug":slug.current,"image":image.asset->url}') }
  catch { return [] }
}

export async function getControlRoomServices(): Promise<ControlRoomService[]> {
  try { return await safeFetch('*[_type == "service"] | order(displayOrder asc, titleEn asc) {_id,titleEn,titleAr,descriptionEn,descriptionAr,displayOrder,key,isActive,seo,"slug":slug.current,"image":image.asset->url}') }
  catch { return [] }
}

export async function getControlRoomArticles(): Promise<ControlRoomArticle[]> {
  try { return await safeFetch('*[_type == "post"] | order(date desc) {_id,titleEn,titleAr,categories,categoriesAr,date,isActive,seo,"slug":slug.current,excerptEn,"featuredImage":featuredImage.asset->url}') }
  catch { return [] }
}

export async function getControlRoomBookings(): Promise<ControlRoomBooking[]> {
  const controller = new AbortController()
  let timeout: ReturnType<typeof setTimeout> | undefined
  const timedOut = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => {
      controller.abort()
      reject(new Error('Sanity bookings read exceeded the Control Room timeout.'))
    }, SANITY_READ_TIMEOUT_MS)
  })
  try {
    const token = process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
    const liveClient = token
      ? client.withConfig({useCdn: false, perspective: 'published', token})
      : client.withConfig({useCdn: false})
    return await Promise.race([
      liveClient.fetch<ControlRoomBooking[]>(
        '*[_type == "bookingLead"] | order(submittedAt desc) {_id,referenceId,patientName,phoneNumber,departmentOrService,preferredDoctor,preferredContactMethod,preferredDateTime,locale,status,submittedAt,staffNotes}',
        {},
        {cache: 'no-store', signal: controller.signal},
      ),
      timedOut,
    ])
  } catch {
    return []
  } finally {
    if (timeout) clearTimeout(timeout)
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
