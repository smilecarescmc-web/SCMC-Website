import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {PageHeading, SettingsEditor} from '../ControlRoomModules'
import {getControlRoomSingleton} from '@/sanity/lib/control-room'
import {getControlRoomReadClient, getCurrentControlRoomUser, hasControlRoomWriteAccess, hasPermission, requireControlRoomPermission} from '@/sanity/lib/control-room-auth'
import {effectivePermissions, type ControlRoomPermissionKey} from '@/sanity/lib/control-room-permissions'

export const metadata: Metadata = {title: 'Site Settings & Marketing'}

export default async function SettingsPage({searchParams}: {searchParams: Promise<{tab?: string; saved?: string; permissionsSaved?: string}>}) {
  const {tab: requestedTab, saved, permissionsSaved} = await searchParams
  const user = await getCurrentControlRoomUser()
  const tab = requestedTab || (user && hasPermission(user, 'settings_marketing') && !hasPermission(user, 'settings_clinic') ? 'marketing' : 'clinic')
  if (tab === 'users') {
    if (user?.role !== 'owner') notFound()
  } else await requireControlRoomPermission(tab === 'marketing' ? 'settings_marketing' : 'settings_clinic')
  const [document, canEdit] = await Promise.all([getControlRoomSingleton('siteSettings'), hasControlRoomWriteAccess()])
  const visibleFields = tab === 'marketing'
    ? ['gtmId', 'ga4Id', 'googleAdsConversionId', 'googleAdsConversionLabel', 'metaPixelId', 'email', 'whatsapp']
    : tab === 'content'
      ? ['clinicNameEn', 'clinicNameAr', 'headerCtaEn', 'headerCtaAr', 'footerCtaEn', 'footerCtaAr', 'seoTitleEn', 'seoTitleAr', 'seoDescriptionEn', 'seoDescriptionAr']
      : ['phone', 'whatsapp', 'email', 'addressEn', 'addressAr', 'workingHoursEn', 'workingHoursAr', 'googleMapsUrl']
  const visibleDocument = document ? Object.fromEntries(Object.entries(document).filter(([key]) => key === '_id' || key === '_type' || visibleFields.includes(key))) : null
  const userDocs = user?.role === 'owner' ? await getControlRoomReadClient().fetch<Array<{_id: string; username: string; displayName: string; role: 'owner'|'editor'|'marketing'; isActive: boolean; permissions?: string[]; permissionsConfigured?: boolean}>>('*[_type == "controlRoomUser" && !(_id in path("drafts.**"))]|order(username asc){_id,username,displayName,role,isActive,permissions,permissionsConfigured}', {}, {cache: 'no-store'}).catch(() => []) : []
  const users = userDocs.map((entry) => ({...entry, permissions: effectivePermissions(entry.role, entry.permissions, Boolean(entry.permissionsConfigured)) as ControlRoomPermissionKey[]}))
  return <><PageHeading eyebrow="CLINIC CONFIGURATION" title="Site Settings" description="Manage clinic contact information, bilingual brand content, and campaign tracking identifiers." /><SettingsEditor document={visibleDocument} canEdit={canEdit} tab={tab} saved={saved === '1'} permissionsSaved={permissionsSaved === '1'} isOwner={user?.role === 'owner'} permissions={user?.permissions} users={users} currentUserId={user?._id} /></>
}
