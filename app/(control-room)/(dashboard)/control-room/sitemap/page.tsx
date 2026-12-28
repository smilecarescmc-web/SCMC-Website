import type {Metadata} from 'next'
import {PageHeading} from '../ControlRoomModules'
import {SitemapConsoleClient, type SitemapConsoleRow} from './SitemapConsoleClient'
import {getSitemapEntries} from '@/lib/sitemap-entries'
import {requireControlRoomPermission} from '@/sanity/lib/control-room-auth'

export const metadata: Metadata = {title: 'Sitemap & Search Console'}

export default async function SitemapControlRoomPage({
  searchParams,
}: {
  searchParams: Promise<{refreshed?: string}>
}) {
  await requireControlRoomPermission('pages')
  const [params, data] = await Promise.all([
    searchParams,
    getSitemapEntries({fresh: true}),
  ])

  const rows: SitemapConsoleRow[] = data.entries.map((entry) => ({
    url: entry.url,
    path: entry.path,
    locale: entry.locale,
    category: entry.category,
    lastModified: entry.lastModified.toISOString().slice(0, 10),
    priority: entry.priority,
    changeFrequency: entry.changeFrequency,
  }))

  const hasPublicVerification = Boolean(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION)
  const hasServerVerification = Boolean(process.env.GOOGLE_SITE_VERIFICATION)
  const verificationConfigured = hasPublicVerification || hasServerVerification
  const verificationEnvName = hasPublicVerification
    ? 'NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION'
    : 'GOOGLE_SITE_VERIFICATION'

  return (
    <>
      <PageHeading
        eyebrow="INDEXING & SEARCH CONSOLE"
        title="Sitemap & Search Console"
        description="Inspect every live English and Arabic URL in sitemap.xml, trigger instant revalidation, and submit directly to Google Search Console."
      />
      <SitemapConsoleClient
        sitemapUrl={data.sitemapUrl}
        counts={data.counts}
        rows={rows}
        sanityConnected={data.sanityConnected}
        refreshed={params.refreshed === '1'}
        verificationConfigured={verificationConfigured}
        verificationEnvName={verificationEnvName}
        gscConfigured={Boolean(process.env.GSC_SITE_URL)}
      />
    </>
  )
}
