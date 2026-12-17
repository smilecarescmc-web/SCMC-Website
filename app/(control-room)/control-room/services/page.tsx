import type {Metadata} from 'next'
import {CatalogWorkspace, PageHeading} from '../ControlRoomModules'
import {getControlRoomServices} from '@/sanity/lib/control-room'
import {isControlRoomAuthenticated} from '@/sanity/lib/control-room-auth'

export const metadata: Metadata = {title: 'Medical Services'}

export default async function ServicesPage() {
  const [items, canEdit] = await Promise.all([getControlRoomServices(), isControlRoomAuthenticated()])
  return <><PageHeading eyebrow="CARE & TREATMENTS" title="Medical Services" description="Manage departments and treatments in English and Arabic, with clinical imagery and clear descriptions." /><CatalogWorkspace kind="service" items={items} canEdit={canEdit} /></>
}
