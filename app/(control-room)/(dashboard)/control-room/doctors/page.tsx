import type {Metadata} from 'next'
import {CatalogWorkspace, PageHeading} from '../ControlRoomModules'
import {getControlRoomDoctors} from '@/sanity/lib/control-room'
import {hasControlRoomWriteAccess, requireControlRoomPermission} from '@/sanity/lib/control-room-auth'

export const metadata: Metadata = {title: 'Doctors Directory'}

export default async function DoctorsPage() {
  await requireControlRoomPermission('doctors')
  const [items, canEdit] = await Promise.all([getControlRoomDoctors(), hasControlRoomWriteAccess()])
  return <><PageHeading eyebrow="CLINICAL TEAM" title="Doctors Directory" description="Explore doctor profiles, bilingual specialties, photography, and directory order." /><CatalogWorkspace kind="doctor" items={items} canEdit={canEdit} /></>
}
