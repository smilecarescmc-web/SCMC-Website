import type {Metadata} from 'next'
import {PageHeading, SingletonEditor} from '../ControlRoomModules'
import {PageSectionsManager} from '../PageSectionsManager'
import {getControlRoomSingleton} from '@/sanity/lib/control-room'
import {hasControlRoomWriteAccess, requireControlRoomPermission} from '@/sanity/lib/control-room-auth'
import styles from '../control-room.module.css'

export const metadata: Metadata = {title: 'Pages Manager'}

const pages = [
  {id: 'homePage', label: 'Home Page'},
  {id: 'aboutPage', label: 'About Page'},
  {id: 'contactPage', label: 'Contact Page'},
] as const

export default async function PagesManager({searchParams}: {searchParams: Promise<{page?: string; section?: string; saved?: string}>}) {
  await requireControlRoomPermission('pages')
  const params = await searchParams
  const id = pages.some((page) => page.id === params.page) ? params.page as typeof pages[number]['id'] : 'homePage'
  const [document, canEdit] = await Promise.all([getControlRoomSingleton(id), hasControlRoomWriteAccess()])
  return <>
    <PageHeading eyebrow="PUBLIC WEBSITE CONTENT" title="Pages Manager" description="Keep each page’s English and Arabic content clear, balanced, and ready to publish — with full add, edit, and delete controls for page sections." />
    <div className={styles.tabList} role="tablist" aria-label="Page to manage">{pages.map((page) => <a key={page.id} role="tab" aria-selected={page.id === id} className={`${styles.tab} ${page.id === id ? styles.tabSelected : ''}`} href={`/control-room/pages?page=${page.id}`}>{page.label}</a>)}</div>
    <SingletonEditor id={id} document={document} canEdit={canEdit} saved={params.saved === '1'} />
    <PageSectionsManager pageId={id} document={document} canEdit={canEdit} initialSection={params.section} />
  </>
}
