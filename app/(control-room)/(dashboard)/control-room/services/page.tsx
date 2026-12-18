import type {Metadata} from 'next'
import {CatalogWorkspace, PageHeading} from '../ControlRoomModules'
import {getControlRoomServices} from '@/sanity/lib/control-room'
import {hasControlRoomWriteAccess, requireControlRoomPermission} from '@/sanity/lib/control-room-auth'

export const metadata: Metadata = {title: 'Medical Services'}

export default async function ServicesPage() {
  await requireControlRoomPermission('services')
  const [items, canEdit] = await Promise.all([getControlRoomServices(), hasControlRoomWriteAccess()])
  return <><PageHeading eyebrow="CARE & TREATMENTS" title="Medical Services" description="Manage departments and treatments in English and Arabic, with clinical imagery and clear descriptions." /><CatalogWorkspace kind="service" items={items} canEdit={canEdit} /></>
}
