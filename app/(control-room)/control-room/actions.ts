'use server'

import {createHmac, timingSafeEqual} from 'node:crypto'
import {cookies} from 'next/headers'
import {revalidatePath} from 'next/cache'
import {redirect} from 'next/navigation'
import {client} from '@/sanity/lib/client'
import {CONTROL_ROOM_SESSION_COOKIE} from '@/sanity/lib/control-room-auth'

const WRITE_TOKEN = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
const ACCESS_KEY = process.env.CONTROL_ROOM_ACCESS_KEY

function sessionDigest() {
  if (!ACCESS_KEY) return ''
  return createHmac('sha256', ACCESS_KEY).update('smile-care-control-room').digest('hex')
}

async function canWrite() {
  if (!WRITE_TOKEN || !ACCESS_KEY) return false
  const value = (await cookies()).get(CONTROL_ROOM_SESSION_COOKIE)?.value || ''
  const expected = sessionDigest()
  if (!value || !expected || value.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected))
}

function writeClient() {
  if (!WRITE_TOKEN) throw new Error('Sanity write token is not configured.')
  return client.withConfig({useCdn: false, token: WRITE_TOKEN})
}

async function requireWriteAccess() {
  if (!(await canWrite())) throw new Error('Control Room write access is unavailable. Configure the write token and access key, then sign in.')
  return writeClient()
}

function safeText(value: FormDataEntryValue | null, maxLength = 10000) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function safeControlRoomReturnTo(value: FormDataEntryValue | null) {
  const candidate = safeText(value, 300)
  try {
    const url = new URL(candidate, 'https://control-room.invalid')
    if (url.origin !== 'https://control-room.invalid') return '/control-room'
    if (url.pathname !== '/control-room' && !url.pathname.startsWith('/control-room/')) return '/control-room'
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return '/control-room'
  }
}

function slugify(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || `item-${Date.now()}`
}

async function uploadImage(formData: FormData, field: string) {
  const file = formData.get(field)
  if (!(file instanceof File) || file.size === 0) return null
  if (file.size > 8 * 1024 * 1024) throw new Error('Choose an image smaller than 8 MB.')
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) throw new Error('Choose a JPEG, PNG, WebP, or AVIF image.')
  const asset = await writeClient().assets.upload('image', Buffer.from(await file.arrayBuffer()), {filename: file.name, contentType: file.type})
  return {_type: 'image' as const, asset: {_type: 'reference' as const, _ref: asset._id}}
}

export async function signInToControlRoom(_previousState: {error: string}, formData: FormData): Promise<{error: string}> {
  const returnTo = safeControlRoomReturnTo(formData.get('returnTo'))
  if (!WRITE_TOKEN || !ACCESS_KEY) return {error: 'Control Room access is not configured on this server yet.'}
  const submitted = safeText(formData.get('accessKey'), 512)
  const submittedBuffer = Buffer.from(submitted)
  const expectedBuffer = Buffer.from(ACCESS_KEY)
  const valid = submittedBuffer.length === expectedBuffer.length && timingSafeEqual(submittedBuffer, expectedBuffer)
  if (!valid) return {error: 'That access key was not accepted. Check it and try again.'}
  const cookieStore = await cookies()
  cookieStore.set(CONTROL_ROOM_SESSION_COOKIE, sessionDigest(), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict',
    path: '/control-room', maxAge: 60 * 60 * 8,
  })
  revalidatePath('/control-room', 'layout')
  redirect(returnTo)
}

export async function signOutOfControlRoom() {
  (await cookies()).delete(CONTROL_ROOM_SESSION_COOKIE)
  revalidatePath('/control-room', 'layout')
  redirect('/control-room')
}

const singletonFields: Record<string, string[]> = {
  siteSettings: ['phone','whatsapp','email','addressEn','addressAr','workingHoursEn','workingHoursAr','googleMapsUrl','gtmId','ga4Id','googleAdsConversionId','googleAdsConversionLabel','metaPixelId','clinicNameEn','clinicNameAr','licenseNumber','headerCtaEn','headerCtaAr','footerCtaEn','footerCtaAr','seoTitleEn','seoTitleAr','seoDescriptionEn','seoDescriptionAr'],
  homePage: ['eyebrowEn','headlineEn','subheadlineEn','eyebrowAr','headlineAr','subheadlineAr','primaryCtaEn','secondaryCtaEn','primaryCtaAr','secondaryCtaAr'],
  aboutPage: ['eyebrowEn','headlineEn','subheadlineEn','eyebrowAr','headlineAr','subheadlineAr','storyEn','storyAr','missionEn','missionAr','visionEn','visionAr'],
  contactPage: ['eyebrowEn','headlineEn','subheadlineEn','eyebrowAr','headlineAr','subheadlineAr','formHeadingEn','formHeadingAr'],
}

export async function saveSingleton(formData: FormData) {
  const sanity = await requireWriteAccess()
  const id = safeText(formData.get('documentId'), 32)
  const allowed = singletonFields[id]
  if (!allowed) throw new Error('Unknown singleton document.')
  const patch: Record<string, unknown> = {}
  for (const field of allowed) {
    if (formData.has(field)) patch[field] = safeText(formData.get(field), field.toLowerCase().includes('description') ? 4000 : 12000)
  }
  if (id === 'homePage' || id === 'aboutPage') {
    const image = await uploadImage(formData, 'heroImage')
    if (image) patch.heroImage = image
  }
  if (id === 'contactPage') {
    const image = await uploadImage(formData, 'contactImage')
    if (image) patch.contactImage = image
  }
  const draftId = `drafts.${id}`
  const rawClient = sanity.withConfig({perspective: 'raw'})
  const draft = await rawClient.getDocument(draftId)
  if (draft) {
    const {_id: _draftId, _rev: _draftRev, _createdAt: _draftCreatedAt, _updatedAt: _draftUpdatedAt, ...draftFields} = draft
    const publishedDocument = {...draftFields, ...patch, _id: id, _type: id}
    await sanity.transaction().createOrReplace(publishedDocument).delete(draftId).commit()
  } else {
    await sanity.transaction()
      .createIfNotExists({_id: id, _type: id})
      .patch(id, (document) => document.set(patch))
      .commit()
  }
  revalidatePath('/control-room', 'layout')
  if (id === 'siteSettings') {
    const requestedTab = safeText(formData.get('settingsTab'), 24)
    const tab = ['clinic', 'content', 'marketing'].includes(requestedTab) ? requestedTab : 'clinic'
    redirect(`/control-room/settings?tab=${tab}&saved=1`)
  }
  redirect(`/control-room/pages?page=${id}&saved=1`)
}

const catalogFields: Record<string, string[]> = {
  doctor: ['nameEn','nameAr','specialtyEn','specialtyAr','displayOrder','isActive'],
  service: ['titleEn','titleAr','descriptionEn','descriptionAr','displayOrder','isActive'],
  post: ['titleEn','titleAr','excerptEn','categories','categoriesAr','date','isActive'],
}

export async function saveCatalogItem(formData: FormData) {
  const sanity = await requireWriteAccess()
  const kind = safeText(formData.get('kind'), 24)
  const id = safeText(formData.get('documentId'), 128)
  const allowed = catalogFields[kind]
  if (!allowed || !id || id.length > 128) throw new Error('Invalid content item.')
  const patch: Record<string, unknown> = {}
  for (const field of allowed) {
    if (!formData.has(field)) continue
    const value = safeText(formData.get(field), 10000)
    if (field === 'displayOrder') patch[field] = Number(value) || 0
    else if (field === 'date') patch[field] = value ? new Date(value).toISOString() : ''
    else if (field === 'isActive') patch[field] = value === 'true'
    else if (field === 'categories' || field === 'categoriesAr') patch[field] = value.split(',').map((entry) => entry.trim()).filter(Boolean).slice(0, 30)
    else patch[field] = value
  }
  if (kind === 'doctor' || kind === 'service' || kind === 'post') {
    const fileField = kind === 'post' ? 'featuredImage' : 'image'
    const image = await uploadImage(formData, fileField)
    if (image) patch[fileField] = image
  }
  await sanity.patch(id).set(patch).commit()
  revalidatePath('/control-room', 'layout')
  const path = kind === 'doctor' ? 'doctors' : kind === 'service' ? 'services' : 'articles'
  redirect(`/control-room/${path}?saved=1`)
}

export async function createCatalogItem(formData: FormData) {
  const sanity = await requireWriteAccess()
  const kind = safeText(formData.get('kind'), 24)
  const page = kind === 'doctor' ? 'doctors' : kind === 'service' ? 'services' : kind === 'post' ? 'articles' : ''
  if (!page) throw new Error('Unknown content type.')
  const title = kind === 'doctor' ? 'New Doctor' : kind === 'service' ? 'New Service' : 'New Article'
  const doc: {_type: string; [key: string]: unknown} = {_type: kind, isActive: false, displayOrder: 100}
  if (kind === 'doctor') Object.assign(doc, {nameEn: title, nameAr: '', specialtyEn: '', specialtyAr: '', slug: {_type: 'slug', current: slugify(`new-doctor-${Date.now()}`)}})
  if (kind === 'service') {
    const key = slugify(`new-service-${Date.now()}`)
    Object.assign(doc, {key, titleEn: title, titleAr: '', descriptionEn: '', descriptionAr: '', route: `/services/${key}`, slug: {_type: 'slug', current: key}})
  }
  if (kind === 'post') Object.assign(doc, {titleEn: title, titleAr: '', categories: [], categoriesAr: [], date: new Date().toISOString(), slug: {_type: 'slug', current: slugify(`new-article-${Date.now()}`)}})
  await sanity.create(doc)
  revalidatePath('/control-room', 'layout')
  redirect(`/control-room/${page}?created=1`)
}

export async function updateBooking(formData: FormData) {
  const sanity = await requireWriteAccess()
  const id = safeText(formData.get('documentId'), 128)
  const status = safeText(formData.get('status'), 24)
  const notes = safeText(formData.get('staffNotes'), 4000)
  if (!id || !['New','Contacted','Confirmed','Completed','Cancelled'].includes(status)) throw new Error('Invalid booking update.')
  await sanity.patch(id).set({status, staffNotes: notes}).commit()
  revalidatePath('/control-room', 'layout')
  redirect('/control-room/bookings?saved=1')
}
