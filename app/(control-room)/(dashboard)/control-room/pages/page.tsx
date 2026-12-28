import type {Metadata} from 'next'
import {PageHeading, SingletonEditor} from '../ControlRoomModules'
import {PageSectionsManager} from '../PageSectionsManager'
import {getControlRoomOverview, getControlRoomSingleton} from '@/sanity/lib/control-room'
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
  const [document, canEdit, overview] = await Promise.all([
    getControlRoomSingleton(id),
    hasControlRoomWriteAccess(),
    getControlRoomOverview(),
  ])

  return <>
    <PageHeading
      eyebrow="PUBLIC WEBSITE CONTENT"
      title="Pages Manager"
      description="Follow each page’s top-to-bottom roadmap to edit sections directly, jump to the live section, or open auto-synced directories."
    />
    <div className={styles.tabList} role="tablist" aria-label="Page to manage">
      {pages.map((page) => (
        <a
          key={page.id}
          role="tab"
          aria-selected={page.id === id}
          className={`${styles.tab} ${page.id === id ? styles.tabSelected : ''}`}
          href={`/control-room/pages?page=${page.id}`}
        >
          {page.label}
        </a>
      ))}
      <a className={styles.tab} href="/control-room/sitemap">
        Sitemap &amp; Search Console ↗
      </a>
    </div>
    <PageSectionsManager
      pageId={id}
      document={document}
      canEdit={canEdit}
      initialSection={params.section}
      liveCounts={{
        services: overview.services,
        doctors: overview.doctors,
        articles: overview.articles,
      }}
      heroEditor={<SingletonEditor id={id} document={document} canEdit={canEdit} saved={params.saved === '1'} />}
    />
  </>
}
