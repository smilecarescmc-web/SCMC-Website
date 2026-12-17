import type {Metadata} from 'next'
import {PageHeading, SettingsEditor} from '../ControlRoomModules'
import {getControlRoomSingleton} from '@/sanity/lib/control-room'
import {getControlRoomReadClient, getCurrentControlRoomUser, hasControlRoomWriteAccess} from '@/sanity/lib/control-room-auth'

export const metadata: Metadata = {title: 'Site Settings & Marketing'}

export default async function SettingsPage({searchParams}: {searchParams: Promise<{tab?: string; saved?: string}>}) {
  const [{tab, saved}, document, canEdit, user] = await Promise.all([searchParams, getControlRoomSingleton('siteSettings'), hasControlRoomWriteAccess(), getCurrentControlRoomUser()])
  const users = user?.role === 'owner' ? await getControlRoomReadClient().fetch<Array<{_id: string; username: string; displayName: string; role: 'owner'|'editor'|'marketing'; isActive: boolean}>>('*[_type == "controlRoomUser" && !(_id in path("drafts.**"))]|order(username asc){_id,username,displayName,role,isActive}', {}, {cache: 'no-store'}).catch(() => []) : []
  return <><PageHeading eyebrow="CLINIC CONFIGURATION" title="Site Settings" description="Manage clinic contact information, bilingual brand content, and campaign tracking identifiers." /><SettingsEditor document={document} canEdit={canEdit} tab={tab} saved={saved === '1'} isOwner={user?.role === 'owner'} users={users} currentUserId={user?._id} /></>
}
