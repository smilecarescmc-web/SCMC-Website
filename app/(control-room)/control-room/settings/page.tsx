import type {Metadata} from 'next'
import {PageHeading, SettingsEditor} from '../ControlRoomModules'
import {getControlRoomSingleton} from '@/sanity/lib/control-room'
import {isControlRoomAuthenticated} from '@/sanity/lib/control-room-auth'

export const metadata: Metadata = {title: 'Site Settings & Marketing'}

export default async function SettingsPage({searchParams}: {searchParams: Promise<{tab?: string; saved?: string}>}) {
  const [{tab, saved}, document, canEdit] = await Promise.all([searchParams, getControlRoomSingleton('siteSettings'), isControlRoomAuthenticated()])
  return <><PageHeading eyebrow="CLINIC CONFIGURATION" title="Site Settings" description="Manage clinic contact information, bilingual brand content, and campaign tracking identifiers." /><SettingsEditor document={document} canEdit={canEdit} tab={tab} saved={saved === '1'} /></>
}
