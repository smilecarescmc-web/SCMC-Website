import type {Metadata} from 'next'
import {CatalogWorkspace, PageHeading} from '../ControlRoomModules'
import {getControlRoomArticles} from '@/sanity/lib/control-room'
import {isControlRoomAuthenticated} from '@/sanity/lib/control-room-auth'

export const metadata: Metadata = {title: 'Articles & Offers'}

export default async function ArticlesPage() {
  const [items, canEdit] = await Promise.all([getControlRoomArticles(), isControlRoomAuthenticated()])
  return <><PageHeading eyebrow="EDITORIAL & CAMPAIGNS" title="Articles & Offers" description="Search published and draft content, review bilingual titles, and update medical articles and clinic offers." /><CatalogWorkspace kind="post" items={items} canEdit={canEdit} /></>
}
