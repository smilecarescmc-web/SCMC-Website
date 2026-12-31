'use server'

import {timingSafeEqual} from 'node:crypto'
import {cookies} from 'next/headers'
import {revalidatePath} from 'next/cache'
import {redirect} from 'next/navigation'
import {ALL_PERMISSIONS, CONTROL_ROOM_SESSION_COOKIE, createControlRoomSession, getControlRoomReadClient, getControlRoomWriteClient, getCurrentControlRoomUser, hashPassword, requireControlRoomPermission, verifyPassword, type ControlRoomRole} from '@/sanity/lib/control-room-auth'
import {effectivePermissions, validPermissions} from '@/sanity/lib/control-room-permissions'
import {recordAuditEvent} from '@/sanity/lib/audit-log'

async function canWrite() {
  return Boolean((process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN) && await getCurrentControlRoomUser())
}

function writeClient() {
  return getControlRoomWriteClient()
}

async function requireWriteAccess() {
  if (!(await canWrite())) throw new Error('Editing access is unavailable on this account right now. Sign in with an authorized editing account.')
  return writeClient()
}

function safeText(value: FormDataEntryValue | null, maxLength = 10000) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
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

type FormState = {error: string; success?: boolean}

export async function loginControlRoom(_state: FormState, formData: FormData): Promise<FormState> {
  const username = safeText(formData.get('username'), 32).toLowerCase()
  const password = typeof formData.get('password') === 'string' ? String(formData.get('password')) : ''
  const bootstrapKey = process.env.CONTROL_ROOM_ACCESS_KEY || ''
  if (!bootstrapKey) return {error: 'Control Room authentication is not configured on this server.'}
  if (!process.env.SANITY_API_READ_TOKEN && !process.env.SANITY_API_WRITE_TOKEN && !process.env.SANITY_API_TOKEN) return {error: 'Content system access is not configured on this server.'}
  try {
    const sanity = getControlRoomReadClient()
    let bootstrapped = false
    let user = await sanity.fetch<any>('*[_type == "controlRoomUser" && username == $username && !(_id in path("drafts.**"))][0]{_id,username,displayName,role,isActive,mustChangePassword,passwordHash,permissions,permissionsConfigured}', {username}, {cache: 'no-store'})
    const totalUsers = await sanity.fetch<number>('count(*[_type == "controlRoomUser"])', {}, {cache: 'no-store'})
    if (totalUsers === 0 && username === 'admin') {
      const submitted = Buffer.from(password)
      const expected = Buffer.from(bootstrapKey)
      if (submitted.length !== expected.length || !timingSafeEqual(submitted, expected)) return {error: 'Invalid username or password.'}
      let writer
      try { writer = getControlRoomWriteClient() } catch { return {error: 'The first owner sign-in needs a CMS write token so the bootstrap account can be created.'} }
      const id = 'controlRoomUser-admin'
      await writer.createIfNotExists({_id: id, _type: 'controlRoomUser', username: 'admin', displayName: 'Clinic Owner', role: 'owner', isActive: true, mustChangePassword: true, permissions: ALL_PERMISSIONS.map(({key}) => key), permissionsConfigured: true, passwordHash: await hashPassword(bootstrapKey)})
      user = await writer.fetch<any>('*[_type == "controlRoomUser" && username == "admin" && !(_id in path("drafts.**"))][0]{_id,username,displayName,role,isActive,mustChangePassword,passwordHash,permissions,permissionsConfigured}', {}, {cache: 'no-store'})
      bootstrapped = true
    }
    if (!user) return {error: 'Invalid username or password.'}
    if (user.isActive === false) return {error: 'This account is inactive. Ask an owner to reactivate it.'}
    if (!(await verifyPassword(password, user.passwordHash || ''))) return {error: 'Invalid username or password.'}
    await createControlRoomSession({_id: user._id, username: user.username, displayName: user.displayName, role: user.role, isActive: true, mustChangePassword: Boolean(user.mustChangePassword), permissions: effectivePermissions(user.role, user.permissions, Boolean(user.permissionsConfigured))})
    if (bootstrapped) await recordAuditEvent({actorUsername: user.username, actorDisplayName: user.displayName, actorRole: user.role, action: 'user_create', entityType: 'user', entityId: user._id, entityLabel: user.username, summary: 'Created the initial owner account through secure bootstrap sign-in.'})
    await recordAuditEvent({actorUsername: user.username, actorDisplayName: user.displayName, actorRole: user.role, action: 'login', entityType: 'auth', summary: 'Signed in to the Control Room.'})
    revalidatePath('/control-room', 'layout')
    redirect('/control-room')
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error) throw error
    return {error: 'Sign in could not be completed. Check the content system connection and try again.'}
  }
}

export async function logoutAction() {
  const actor = await getCurrentControlRoomUser()
  if (actor) await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'logout', entityType: 'auth', summary: 'Signed out of the Control Room.'})
  ;(await cookies()).delete(CONTROL_ROOM_SESSION_COOKIE)
  revalidatePath('/control-room', 'layout')
  redirect('/control-room/login')
}

export async function changeControlRoomPassword(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentControlRoomUser()
  if (!user) return {error: 'Your session has expired. Sign in again.'}
  const current = typeof formData.get('currentPassword') === 'string' ? String(formData.get('currentPassword')) : ''
  const next = typeof formData.get('newPassword') === 'string' ? String(formData.get('newPassword')) : ''
  const confirm = typeof formData.get('confirmPassword') === 'string' ? String(formData.get('confirmPassword')) : ''
  if (next.length < 8) return {error: 'Use at least 8 characters for the new password.'}
  if (next !== confirm) return {error: 'The new password and confirmation do not match.'}
  try {
    const sanity = getControlRoomWriteClient()
    const record = await sanity.fetch<any>('*[_type == "controlRoomUser" && _id == $id][0]{passwordHash}', {id: user._id}, {cache: 'no-store'})
    if (!record || !(await verifyPassword(current, record.passwordHash || ''))) return {error: 'Current password is incorrect.'}
    await sanity.patch(user._id).set({passwordHash: await hashPassword(next), mustChangePassword: false}).commit()
    await recordAuditEvent({actorUsername: user.username, actorDisplayName: user.displayName, actorRole: user.role, action: 'password_change', entityType: 'auth', entityId: user._id, summary: 'Changed their account password.'})
    revalidatePath('/control-room', 'layout')
    return {error: '', success: true}
  } catch { return {error: 'Password update failed. Confirm CMS write access and try again.'} }
}

export async function createControlRoomUser(_state: FormState, formData: FormData): Promise<FormState> {
  const actor = await getCurrentControlRoomUser()
  if (!actor || actor.role !== 'owner') return {error: 'Only an owner can manage team accounts.'}
  const username = safeText(formData.get('username'), 32).toLowerCase()
  const displayName = safeText(formData.get('displayName'), 80)
  const role = safeText(formData.get('role'), 16) as ControlRoomRole
  const selectedPermissions = validPermissions(formData.getAll('permissions'))
  const password = typeof formData.get('password') === 'string' ? String(formData.get('password')) : ''
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) return {error: 'Username must be 3–32 lowercase letters, numbers, dots, underscores, or hyphens.'}
  if (!displayName || displayName.length < 2) return {error: 'Enter a display name.'}
  if (!['owner', 'editor', 'marketing'].includes(role)) return {error: 'Choose a valid role.'}
  if (password.length < 8) return {error: 'Use a password with at least 8 characters.'}
  try {
    const sanity = getControlRoomWriteClient()
    const duplicate = await sanity.fetch<number>('count(*[_type == "controlRoomUser" && username == $username])', {username}, {cache: 'no-store'})
    if (duplicate) return {error: 'That username is already in use.'}
    const permissions = role === 'owner' ? ALL_PERMISSIONS.map(({key}) => key) : selectedPermissions
    await sanity.create({_id: `controlRoomUser-${username}`, _type: 'controlRoomUser', username, displayName, role, isActive: true, mustChangePassword: false, permissions, permissionsConfigured: true, passwordHash: await hashPassword(password)})
    await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'user_create', entityType: 'user', entityId: `controlRoomUser-${username}`, entityLabel: username, summary: `Created the ${role} account “${username}”.`})
    revalidatePath('/control-room/settings')
    return {error: '', success: true}
  } catch { return {error: 'Could not create the account. Check the username and CMS write access.'} }
}

export async function toggleControlRoomUser(formData: FormData) {
  const actor = await getCurrentControlRoomUser()
  if (!actor || actor.role !== 'owner') throw new Error('Only an owner can manage team accounts.')
  const id = safeText(formData.get('userId'), 128)
  const active = formData.get('isActive') === 'true'
  if (!id || id === actor._id && !active) throw new Error('You cannot deactivate your own account.')
  const sanity = getControlRoomWriteClient()
  const target = await sanity.withConfig({perspective: 'raw'}).fetch<any>('*[_id == $id && _type == "controlRoomUser"][0]{_id,username,displayName,role,isActive}', {id}, {cache: 'no-store'})
  if (!target) throw new Error('Control Room user not found.')
  if (!active) {
    if (target?.role === 'owner' && target.isActive) {
      const owners = await sanity.fetch<number>('count(*[_type == "controlRoomUser" && role == "owner" && isActive == true])', {}, {cache: 'no-store'})
      if (owners <= 1) throw new Error('At least one active owner account must remain.')
    }
  }
  await sanity.patch(id).set({isActive: active}).commit()
  await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'user_toggle', entityType: 'user', entityId: id, entityLabel: target.username, summary: `${active ? 'Activated' : 'Deactivated'} the “${target.username}” account.`})
  revalidatePath('/control-room', 'layout')
  redirect('/control-room/settings?tab=users')
}

export async function updateControlRoomUserPermissions(formData: FormData) {
  const actor = await getCurrentControlRoomUser()
  if (!actor || actor.role !== 'owner') redirect('/control-room')
  const id = safeText(formData.get('userId'), 128)
  const sanity = getControlRoomWriteClient()
  const target = await sanity.withConfig({perspective: 'raw'}).fetch<any>('*[_id == $id && _type == "controlRoomUser"][0]{_id,username,role}', {id}, {cache: 'no-store'})
  if (!target || target.role === 'owner') redirect('/control-room/settings?tab=users&access=denied')
  const permissions = validPermissions(formData.getAll('permissions'))
  await sanity.patch(id).set({permissions, permissionsConfigured: true}).commit()
  const keys = ALL_PERMISSIONS.filter(({key}) => permissions.includes(key)).map(({key}) => key)
  await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'user_permissions_update', entityType: 'user', entityId: id, entityLabel: target.username, summary: `Updated permissions for “${target.username}”: ${keys.length ? keys.join(', ') : 'none'}.`})
  revalidatePath('/control-room', 'layout')
  redirect('/control-room/settings?tab=users&permissionsSaved=1')
}

const singletonFields: Record<string, string[]> = {
  siteSettings: ['phone','whatsapp','email','addressEn','addressAr','workingHoursEn','workingHoursAr','googleMapsUrl','gtmId','ga4Id','googleAdsConversionId','googleAdsConversionLabel','metaPixelId','clinicNameEn','clinicNameAr','licenseNumber','headerCtaEn','headerCtaAr','footerCtaEn','footerCtaAr','seoTitleEn','seoTitleAr','seoDescriptionEn','seoDescriptionAr'],
  homePage: ['eyebrowEn','headlineEn','subheadlineEn','eyebrowAr','headlineAr','subheadlineAr','primaryCtaEn','secondaryCtaEn','primaryCtaAr','secondaryCtaAr','seoTitleEn','seoTitleAr','seoDescriptionEn','seoDescriptionAr','primaryKeywordEn','primaryKeywordAr','secondaryKeywordsEn','secondaryKeywordsAr'],
  aboutPage: ['eyebrowEn','headlineEn','subheadlineEn','eyebrowAr','headlineAr','subheadlineAr','storyEn','storyAr','missionEn','missionAr','visionEn','visionAr','seoTitleEn','seoTitleAr','seoDescriptionEn','seoDescriptionAr','primaryKeywordEn','primaryKeywordAr','secondaryKeywordsEn','secondaryKeywordsAr'],
  contactPage: ['eyebrowEn','headlineEn','subheadlineEn','eyebrowAr','headlineAr','subheadlineAr','formHeadingEn','formHeadingAr','seoTitleEn','seoTitleAr','seoDescriptionEn','seoDescriptionAr','primaryKeywordEn','primaryKeywordAr','secondaryKeywordsEn','secondaryKeywordsAr'],
}

function revalidatePagePaths() {
  const paths = [
    '/',
    '/en',
    '/ar',
    '/about',
    '/en/about',
    '/ar/about',
    '/contact',
    '/en/contact',
    '/ar/contact',
    '/control-room',
    '/control-room/pages',
  ]
  revalidatePath('/control-room', 'layout')
  for (const target of paths) {
    revalidatePath(target)
  }
}

const pageSectionAllowlist: Record<'homePage' | 'aboutPage' | 'contactPage', readonly string[]> = {
  homePage: ['statsItems', 'standOutItems', 'faqItems', 'carePillars', 'testimonials', 'offers'],
  aboutPage: ['highlights', 'accreditations'],
  contactPage: ['branchDetails'],
}

export async function saveSingleton(formData: FormData) {
  const id = safeText(formData.get('documentId'), 32)
  const settingsTab = safeText(formData.get('settingsTab'), 24)
  const configuredFields = singletonFields[id]
  if (!configuredFields) throw new Error('Unknown singleton document.')
  const marketingOnlyFields = ['gtmId', 'ga4Id', 'googleAdsConversionId', 'googleAdsConversionLabel', 'metaPixelId']
  const allowed = id === 'siteSettings'
    ? settingsTab === 'marketing'
      ? configuredFields.filter((field) => marketingOnlyFields.includes(field) || field === 'email' || field === 'whatsapp')
      : configuredFields.filter((field) => !marketingOnlyFields.includes(field))
    : configuredFields
  const permission = id === 'siteSettings' ? settingsTab === 'marketing' ? 'settings_marketing' : 'settings_clinic' : 'pages'
  const actor = await requireControlRoomPermission(permission)
  const sanity = await requireWriteAccess()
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
  const label = ({siteSettings: 'Site Settings', homePage: 'Home Page', aboutPage: 'About Page', contactPage: 'Contact Page'} as Record<string, string>)[id]
  await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'publish', entityType: id === 'siteSettings' ? settingsTab === 'marketing' ? 'marketing' : 'settings' : 'page', entityId: id, entityLabel: label, summary: `Published changes to ${settingsTab === 'marketing' ? 'Marketing & Tracking settings' : label}.`})
  revalidatePagePaths()
  if (id === 'siteSettings') {
    const tab = ['clinic', 'content', 'marketing'].includes(settingsTab) ? settingsTab : 'clinic'
    redirect(`/control-room/settings?tab=${tab}&saved=1`)
  }
  redirect(`/control-room/pages?page=${id}&saved=1`)
}

export async function savePageSectionItem(formData: FormData) {
  const pageId = safeText(formData.get('pageId'), 32) as 'homePage' | 'aboutPage' | 'contactPage'
  const field = safeText(formData.get('field'), 48)
  const itemKey = safeText(formData.get('itemKey'), 96)
  const allowedFields = pageSectionAllowlist[pageId]
  if (!allowedFields || !allowedFields.includes(field)) throw new Error('Invalid page section.')

  const actor = await requireControlRoomPermission('pages')
  const sanity = await requireWriteAccess()
  const rawClient = sanity.withConfig({perspective: 'raw'})
  const draftId = `drafts.${pageId}`
  const [draft, published] = await Promise.all([
    rawClient.getDocument<Record<string, unknown>>(draftId),
    rawClient.getDocument<Record<string, unknown>>(pageId),
  ])
  const baseDoc = (draft || published || {_id: pageId, _type: pageId}) as Record<string, unknown>
  const existingItems = Array.isArray(baseDoc[field])
    ? [...(baseDoc[field] as Array<Record<string, unknown>>)]
    : []

  const isCreating = !itemKey || itemKey === '__new__'
  const key = isCreating ? `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}` : itemKey
  const entry: Record<string, unknown> = {_key: key}
  const existingIndex = isCreating ? -1 : existingItems.findIndex((item) => item?._key === key)
  if (existingIndex >= 0) Object.assign(entry, existingItems[existingIndex])

  for (const textField of ['labelEn', 'labelAr', 'titleEn', 'titleAr', 'descriptionEn', 'descriptionAr', 'value', 'suffix', 'imageAltEn', 'imageAltAr']) {
    if (formData.has(textField)) entry[textField] = safeText(formData.get(textField), textField.includes('description') ? 4000 : 600)
  }
  const uploadedImage = await uploadImage(formData, 'image')
  if (uploadedImage) entry.image = uploadedImage

  if (existingIndex >= 0) existingItems[existingIndex] = entry
  else existingItems.push(entry)

  if (draft) {
    const {_id: _draftId, _rev: _draftRev, _createdAt: _draftCreatedAt, _updatedAt: _draftUpdatedAt, ...draftFields} = draft
    await sanity.transaction()
      .createOrReplace({...draftFields, [field]: existingItems, _id: pageId, _type: pageId})
      .delete(draftId)
      .commit()
  } else {
    await sanity.transaction()
      .createIfNotExists({_id: pageId, _type: pageId})
      .patch(pageId, (doc) => doc.set({[field]: existingItems}))
      .commit()
  }

  const label = String(entry.titleEn || entry.labelEn || field)
  await recordAuditEvent({
    actorUsername: actor.username,
    actorDisplayName: actor.displayName,
    actorRole: actor.role,
    action: isCreating ? 'create' : 'publish',
    entityType: 'page',
    entityId: `${pageId}.${field}.${key}`,
    entityLabel: label,
    summary: `${isCreating ? 'Added' : 'Updated'} item “${label}” in ${pageId}.${field}.`,
  })
  revalidatePagePaths()
  redirect(`/control-room/pages?page=${pageId}&section=${field}&${isCreating ? 'created=1' : 'saved=1'}`)
}

export async function deletePageSectionItem(formData: FormData) {
  const pageId = safeText(formData.get('pageId'), 32) as 'homePage' | 'aboutPage' | 'contactPage'
  const field = safeText(formData.get('field'), 48)
  const itemKey = safeText(formData.get('itemKey'), 96)
  const allowedFields = pageSectionAllowlist[pageId]
  if (!allowedFields || !allowedFields.includes(field) || !itemKey) throw new Error('Invalid page section item.')

  const actor = await requireControlRoomPermission('pages')
  const sanity = await requireWriteAccess()
  const rawClient = sanity.withConfig({perspective: 'raw'})
  const draftId = `drafts.${pageId}`
  const [draft, published] = await Promise.all([
    rawClient.getDocument<Record<string, unknown>>(draftId),
    rawClient.getDocument<Record<string, unknown>>(pageId),
  ])
  const baseDoc = draft || published
  if (!baseDoc || !Array.isArray(baseDoc[field])) throw new Error('Page section item not found.')

  const currentItems = baseDoc[field] as Array<Record<string, unknown>>
  const target = currentItems.find((item) => item?._key === itemKey)
  if (!target) throw new Error('Page section item not found.')
  const nextItems = currentItems.filter((item) => item?._key !== itemKey)

  if (draft) {
    const {_id: _draftId, _rev: _draftRev, _createdAt: _draftCreatedAt, _updatedAt: _draftUpdatedAt, ...draftFields} = draft
    await sanity.transaction()
      .createOrReplace({...draftFields, [field]: nextItems, _id: pageId, _type: pageId})
      .delete(draftId)
      .commit()
  } else {
    await sanity.patch(pageId).set({[field]: nextItems}).commit()
  }

  const label = String(target.titleEn || target.labelEn || field)
  await recordAuditEvent({
    actorUsername: actor.username,
    actorDisplayName: actor.displayName,
    actorRole: actor.role,
    action: 'delete',
    entityType: 'page',
    entityId: `${pageId}.${field}.${itemKey}`,
    entityLabel: label,
    summary: `Deleted item “${label}” from ${pageId}.${field}.`,
  })
  revalidatePagePaths()
  redirect(`/control-room/pages?page=${pageId}&section=${field}&deleted=1`)
}

const catalogFields: Record<string, string[]> = {
  doctor: ['nameEn','nameAr','specialtyEn','specialtyAr','displayOrder','isActive'],
  service: ['titleEn','titleAr','kickerEn','kickerAr','descriptionEn','descriptionAr','introEn','introAr','nextEn','nextAr','bulletsEn','bulletsAr','displayOrder','isActive'],
  post: ['titleEn','titleAr','excerptEn','excerptAr','categories','categoriesAr','date','isActive'],
}

const seoObjectFields = ['metaTitleEn','metaTitleAr','metaDescriptionEn','metaDescriptionAr','primaryKeywordEn','primaryKeywordAr','secondaryKeywordsEn','secondaryKeywordsAr'] as const

function revalidateCatalogPaths(extraSlug?: string) {
  const paths = [
    '/',
    '/en',
    '/ar',
    '/control-room',
    '/control-room/doctors',
    '/control-room/services',
    '/control-room/articles',
    '/control-room/posts',
    '/doctors',
    '/services',
    '/blog',
    '/en/doctors',
    '/ar/doctors',
    '/en/services',
    '/ar/services',
    '/en/blog',
    '/ar/blog',
  ]
  if (extraSlug) {
    paths.push(`/services/${extraSlug}`, `/en/services/${extraSlug}`, `/ar/services/${extraSlug}`)
  }
  revalidatePath('/control-room', 'layout')
  for (const target of paths) {
    revalidatePath(target)
  }
}

export async function saveCatalogItem(formData: FormData) {
  const kind = safeText(formData.get('kind'), 24)
  const permission = kind === 'doctor' ? 'doctors' : kind === 'service' ? 'services' : kind === 'post' ? 'articles' : null
  if (!permission) throw new Error('Invalid content item.')
  const actor = await requireControlRoomPermission(permission)
  const sanity = await requireWriteAccess()
  const id = safeText(formData.get('documentId'), 128)
  const allowed = catalogFields[kind]
  if (!allowed || !id || id.length > 128) throw new Error('Invalid content item.')
  const expectedType = kind === 'post' ? 'post' : kind
  const isCreating = id === '__new__'
  const existing = isCreating
    ? null
    : await sanity.withConfig({perspective: 'raw'}).fetch<any>('*[_id == $id && _type == $type][0]{_id,_type,nameEn,titleEn,seo}', {id, type: expectedType}, {cache: 'no-store'})
  if (!isCreating && !existing) throw new Error('Content item not found.')
  const patch: Record<string, unknown> = {}
  for (const field of allowed) {
    if (!formData.has(field)) continue
    const value = safeText(formData.get(field), 10000)
    if (field === 'displayOrder') patch[field] = Number(value) || 0
    else if (field === 'date') patch[field] = value ? new Date(value).toISOString() : ''
    else if (field === 'isActive') patch[field] = value === 'true'
    else if (field === 'categories' || field === 'categoriesAr') patch[field] = value.split(',').map((entry) => entry.trim()).filter(Boolean).slice(0, 30)
    else if (field === 'bulletsEn' || field === 'bulletsAr') patch[field] = value.split(/\r?\n/).map((entry) => entry.trim()).filter(Boolean).slice(0, 40)
    else patch[field] = value
  }
  if (kind === 'service' || kind === 'post') {
    const seoUpdates: Record<string, string> = {}
    for (const seoField of seoObjectFields) {
      const formKey = `seo.${seoField}`
      if (!formData.has(formKey)) continue
      seoUpdates[seoField] = safeText(formData.get(formKey), seoField.includes('Description') || seoField.includes('secondaryKeywords') ? 1000 : 500)
    }
    if (Object.keys(seoUpdates).length > 0) {
      patch.seo = {...(existing?.seo && typeof existing.seo === 'object' ? existing.seo : {}), ...seoUpdates}
    }
  }
  if (kind === 'doctor' || kind === 'service' || kind === 'post') {
    const fileField = kind === 'post' ? 'featuredImage' : 'image'
    const image = await uploadImage(formData, fileField)
    if (image) patch[fileField] = image
  }
  const entityType = kind === 'post' ? 'article' : kind as 'doctor' | 'service'
  const path = kind === 'doctor' ? 'doctors' : kind === 'service' ? 'services' : 'articles'
  if (isCreating) {
    const rawTitle = String(kind === 'doctor' ? (patch.nameEn || '') : (patch.titleEn || '')).trim()
    if (!rawTitle) {
      throw new Error(
        kind === 'doctor'
          ? 'Please enter the doctor name (English) before saving.'
          : kind === 'service'
            ? 'Please enter the service title (English) before saving.'
            : 'Please enter the article title (English) before saving.',
      )
    }
    const titleValue = rawTitle
    const cleanSlug = slugify(titleValue)
    const slugConflict = await sanity.withConfig({perspective: 'raw'}).fetch<number>(
      'count(*[_type == $type && slug.current == $slug])',
      {type: expectedType, slug: cleanSlug},
      {cache: 'no-store'},
    )
    const slugBase = slugConflict > 0 ? `${cleanSlug}-${Date.now().toString(36).slice(-4)}` : cleanSlug
    const doc: {_type: string; [key: string]: unknown} = {
      _type: expectedType,
      isActive: true,
      displayOrder: 100,
      ...patch,
    }
    if (kind === 'doctor') {
      doc.nameEn = doc.nameEn || titleValue
      doc.slug = {_type: 'slug', current: slugBase}
    } else if (kind === 'service') {
      doc.key = slugBase
      doc.index = String(Number(doc.displayOrder) || 1).padStart(2, '0')
      doc.titleEn = doc.titleEn || titleValue
      doc.titleAr = doc.titleAr || ''
      doc.kickerEn = doc.kickerEn || 'Smile Care Medical Center'
      doc.kickerAr = doc.kickerAr || ''
      doc.descriptionEn = doc.descriptionEn || ''
      doc.descriptionAr = doc.descriptionAr || ''
      doc.introEn = doc.introEn || doc.descriptionEn || ''
      doc.introAr = doc.introAr || doc.descriptionAr || ''
      doc.bulletsEn = Array.isArray(doc.bulletsEn) ? doc.bulletsEn : []
      doc.bulletsAr = Array.isArray(doc.bulletsAr) ? doc.bulletsAr : []
      doc.meta = []
      doc.route = `/services/${slugBase}`
      doc.slug = {_type: 'slug', current: slugBase}
    } else {
      doc.titleEn = doc.titleEn || titleValue
      doc.date = doc.date || new Date().toISOString()
      doc.slug = {_type: 'slug', current: slugBase}
    }
    const created = await sanity.create(doc)
    await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'create', entityType, entityId: created._id, entityLabel: titleValue, summary: `Created ${kind === 'post' ? 'article or offer' : kind} “${titleValue}”.`})
    revalidateCatalogPaths(kind === 'service' ? String(doc.key) : undefined)
    redirect(`/control-room/${path}?created=1`)
  }
  const nextTitle = kind === 'doctor' ? patch.nameEn : patch.titleEn
  if (typeof nextTitle === 'string' && !nextTitle.trim()) {
    throw new Error(
      kind === 'doctor'
        ? 'Doctor name (English) cannot be empty.'
        : kind === 'service'
          ? 'Service title (English) cannot be empty.'
          : 'Article title (English) cannot be empty.',
    )
  }
  await sanity.patch(id).set(patch).commit()
  const entityLabel = existing.nameEn || existing.titleEn || kind
  await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'publish', entityType, entityId: id.replace(/^drafts\./, ''), entityLabel, summary: `Saved and published ${kind === 'post' ? 'article or offer' : kind} “${entityLabel}”.`})
  revalidateCatalogPaths(kind === 'service' ? String(existing.key || '') : undefined)
  redirect(`/control-room/${path}?saved=1`)
}

export async function deleteCatalogItem(formData: FormData) {
  const kind = safeText(formData.get('kind'), 24)
  const permission = kind === 'doctor' ? 'doctors' : kind === 'service' ? 'services' : kind === 'post' ? 'articles' : null
  if (!permission) throw new Error('Invalid content item.')
  const actor = await requireControlRoomPermission(permission)
  const sanity = await requireWriteAccess()
  const id = safeText(formData.get('documentId'), 128)
  if (!['doctor', 'service', 'post'].includes(kind) || !id || id.length > 128) throw new Error('Invalid content item.')
  const existing = await sanity.withConfig({perspective: 'raw'}).fetch<any>('*[_id == $id && _type == $type][0]{_id,_type,key,nameEn,titleEn}', {id, type: kind}, {cache: 'no-store'})
  if (!existing) throw new Error('Content item not found.')
  const entityLabel = existing.nameEn || existing.titleEn || kind
  const publishedId = id.replace(/^drafts\./, '')
  const draftId = `drafts.${publishedId}`
  await sanity.transaction().delete(publishedId).delete(draftId).commit()
  if (actor) await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'delete', entityType: kind === 'post' ? 'article' : kind as 'doctor' | 'service', entityId: publishedId, entityLabel, summary: `Deleted ${kind === 'post' ? 'article or offer' : kind} “${entityLabel}”.`})
  revalidateCatalogPaths(kind === 'service' ? String(existing.key || '') : undefined)
  redirect(`/control-room/${kind === 'doctor' ? 'doctors' : kind === 'service' ? 'services' : 'articles'}?deleted=1`)
}

export async function createCatalogItem(formData: FormData) {
  const kind = safeText(formData.get('kind'), 24)
  const permission = kind === 'doctor' ? 'doctors' : kind === 'service' ? 'services' : kind === 'post' ? 'articles' : null
  if (!permission) throw new Error('Unknown content type.')
  const actor = await requireControlRoomPermission(permission)
  const sanity = await requireWriteAccess()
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
  const created = await sanity.create(doc)
  await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'create', entityType: kind === 'post' ? 'article' : kind as 'doctor' | 'service', entityId: created._id, entityLabel: title, summary: `Created a ${kind === 'post' ? 'new article or offer' : `new ${kind}`} draft.`})
  revalidateCatalogPaths()
  redirect(`/control-room/${page}?created=1`)
}

export async function updateBooking(formData: FormData) {
  const actor = await requireControlRoomPermission('bookings')
  const sanity = await requireWriteAccess()
  const id = safeText(formData.get('documentId'), 128)
  const status = safeText(formData.get('status'), 24)
  const notes = safeText(formData.get('staffNotes'), 4000)
  if (!id || !['New','Contacted','Confirmed','Completed','Cancelled'].includes(status)) throw new Error('Invalid booking update.')
  const booking = await sanity.withConfig({perspective: 'raw'}).fetch<any>('*[_id == $id && _type == "bookingLead"][0]{_id,referenceId}', {id}, {cache: 'no-store'})
  if (!booking) throw new Error('Patient booking not found.')
  await sanity.patch(id).set({status, staffNotes: notes}).commit()
  await recordAuditEvent({actorUsername: actor.username, actorDisplayName: actor.displayName, actorRole: actor.role, action: 'booking_status', entityType: 'booking', entityId: id, entityLabel: booking.referenceId || 'Patient booking', summary: `Changed booking status to ${status}.`})
  revalidatePath('/control-room', 'layout')
  redirect('/control-room/bookings?saved=1')
}

export async function revalidateSitemapAction() {
  const actor = await requireControlRoomPermission('pages')
  revalidatePath('/sitemap.xml')
  revalidatePath('/control-room/sitemap')
  await recordAuditEvent({
    actorUsername: actor.username,
    actorDisplayName: actor.displayName,
    actorRole: actor.role,
    action: 'update',
    entityType: 'page',
    entityId: 'sitemap.xml',
    entityLabel: 'Sitemap',
    summary: 'Triggered manual sitemap revalidation (/sitemap.xml).',
  })
  redirect('/control-room/sitemap?refreshed=1')
}
