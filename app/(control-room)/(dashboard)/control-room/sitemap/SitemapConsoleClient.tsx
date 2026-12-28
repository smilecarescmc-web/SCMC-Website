'use client'

import {useMemo, useState} from 'react'
import {useFormStatus} from 'react-dom'
import {Check, CheckCircle2, Copy, ExternalLink, Globe2, RefreshCw, Search} from 'lucide-react'
import {revalidateSitemapAction} from '../actions'
import styles from '../control-room.module.css'

export type SitemapConsoleRow = {
  url: string
  path: string
  locale: 'en' | 'ar'
  category: 'static' | 'service' | 'treatment' | 'doctor' | 'article'
  lastModified: string
  priority: number
  changeFrequency: 'weekly' | 'monthly'
}

type Counts = {
  total: number
  en: number
  ar: number
  static: number
  service: number
  treatment: number
  doctor: number
  article: number
}

const categoryLabels: Record<SitemapConsoleRow['category'], string> = {
  static: 'Static',
  service: 'Department',
  treatment: 'Treatment',
  doctor: 'Doctor',
  article: 'Article',
}

function RefreshSitemapButton() {
  const {pending} = useFormStatus()
  return (
    <button type="submit" className={styles.primaryButton} disabled={pending}>
      <RefreshCw size={14} className={pending ? styles.spinIcon : undefined} aria-hidden="true" />
      {pending ? 'Refreshing...' : 'Refresh / Revalidate Sitemap'}
    </button>
  )
}

export function SitemapConsoleClient({
  sitemapUrl,
  counts,
  rows,
  sanityConnected,
  refreshed,
  verificationConfigured,
  verificationEnvName,
  gscConfigured,
}: {
  sitemapUrl: string
  counts: Counts
  rows: SitemapConsoleRow[]
  sanityConnected: boolean
  refreshed: boolean
  verificationConfigured: boolean
  verificationEnvName: string
  gscConfigured: boolean
}) {
  const [copied, setCopied] = useState(false)
  const [search, setSearch] = useState('')
  const [localeFilter, setLocaleFilter] = useState<'all' | 'en' | 'ar'>('all')
  const [categoryFilter, setCategoryFilter] = useState<'all' | SitemapConsoleRow['category']>('all')

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(sitemapUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return rows.filter((row) => {
      if (localeFilter !== 'all' && row.locale !== localeFilter) return false
      if (categoryFilter !== 'all' && row.category !== categoryFilter) return false
      if (!query) return true
      return row.url.toLowerCase().includes(query) || row.category.toLowerCase().includes(query)
    })
  }, [rows, search, localeFilter, categoryFilter])

  const cards = [
    {label: 'Total Indexed URLs', value: counts.total, meta: `${counts.en} EN · ${counts.ar} AR`},
    {label: 'Static Pages', value: counts.static, meta: 'Home, About, Contact, etc.'},
    {label: 'Services & Treatments', value: counts.service + counts.treatment, meta: `${counts.service} dept · ${counts.treatment} treatments`},
    {label: 'Doctors', value: counts.doctor, meta: 'Bilingual profiles'},
    {label: 'Articles / Blog', value: counts.article, meta: 'Published posts'},
  ]

  return (
    <div className={styles.sitemapStack}>
      {refreshed && (
        <div className={styles.successNotice} role="status">
          <CheckCircle2 size={16} /> Sitemap cache revalidated (<code>/sitemap.xml</code> is now fresh).
        </div>
      )}

      {/* Live Sitemap URL Card */}
      <section className={styles.sitemapHeroCard}>
        <div className={styles.sitemapHeroCopy}>
          <span className={styles.eyebrow}>LIVE XML SITEMAP</span>
          <div className={styles.sitemapUrlRow}>
            <Globe2 size={18} aria-hidden="true" />
            <code className={styles.sitemapUrlCode}>{sitemapUrl}</code>
          </div>
          <span className={`${styles.connectionBadge} ${sanityConnected ? styles.connected : styles.disconnected}`}>
            <span />{sanityConnected ? 'Synced with Sanity live dataset' : 'Sanity offline — showing static/fallback routes'}
          </span>
        </div>
        <div className={styles.sitemapHeroActions}>
          <button type="button" className={styles.secondaryButton} onClick={copyUrl}>
            {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy URL</>}
          </button>
          <a href={sitemapUrl} target="_blank" rel="noreferrer" className={styles.secondaryButton}>
            Open live sitemap <ExternalLink size={13} aria-hidden="true" />
          </a>
          <form action={revalidateSitemapAction}>
            <RefreshSitemapButton />
          </form>
        </div>
      </section>

      {/* URL Counts Breakdown */}
      <section className={styles.sitemapStatsGrid} aria-label="Sitemap URL counts">
        {cards.map((card) => (
          <div key={card.label} className={styles.sitemapStatCard}>
            <span className={styles.metricLabel}>{card.label}</span>
            <strong>{new Intl.NumberFormat('en').format(card.value)}</strong>
            <small>{card.meta}</small>
          </div>
        ))}
      </section>

      {/* Google Search Console Integration Card */}
      <section className={styles.sitemapGscCard} aria-labelledby="gsc-card-title">
        <div className={styles.sitemapGscHead}>
          <div>
            <span className={styles.eyebrow}>GOOGLE SEARCH CONSOLE</span>
            <h2 id="gsc-card-title">Submit &amp; verify your sitemap</h2>
          </div>
          <a
            href="https://search.google.com/search-console/sitemaps"
            target="_blank"
            rel="noreferrer"
            className={styles.primaryButton}
          >
            Open Search Console <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>

        <ol className={styles.sitemapGuide}>
          <li>
            <strong>Step 1 — Open Sitemaps in Google Search Console:</strong> Select your <code>smilecare.ae</code> property using the button above.
          </li>
          <li>
            <strong>Step 2 — Submit once:</strong> Under “Add a new sitemap”, paste <code>sitemap.xml</code> and click <strong>Submit</strong>. Google will automatically recrawl updates after each Control Room publish.
          </li>
        </ol>

        <div className={styles.sitemapEnvRow}>
          <span className={`${styles.seoAlertPill} ${verificationConfigured ? styles.seoAlertOk : styles.seoAlertWarn}`}>
            {verificationConfigured
              ? `Verification configured (${verificationEnvName})`
              : 'NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION not set'}
          </span>
          <span className={`${styles.seoAlertPill} ${gscConfigured ? styles.seoAlertOk : styles.seoAlertWarn}`}>
            {gscConfigured ? 'GSC_SITE_URL configured' : 'GSC_SITE_URL not set (optional API sync)'}
          </span>
        </div>
      </section>

      {/* URL List Table */}
      <section className={styles.seoWidget} aria-labelledby="sitemap-urls-title">
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>INDEXED ROUTES</span>
            <h2 id="sitemap-urls-title">Live URL Directory ({filtered.length} of {rows.length})</h2>
          </div>
        </div>

        <div className={styles.bookingToolbar}>
          <label className={styles.searchBox}>
            <Search size={17} />
            <input
              aria-label="Filter sitemap URLs"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Filter by URL path or category..."
            />
          </label>
          <div className={styles.seoToggle} role="group" aria-label="Filter sitemap locale">
            {([['all', 'All'], ['en', 'EN'], ['ar', 'AR']] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`${styles.seoToggleBtn} ${localeFilter === value ? styles.seoToggleActive : ''}`}
                aria-pressed={localeFilter === value}
                onClick={() => setLocaleFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.filterPills} role="group" aria-label="Filter sitemap category">
          {([
            ['all', 'All'],
            ['static', 'Static'],
            ['service', 'Departments'],
            ['treatment', 'Treatments'],
            ['doctor', 'Doctors'],
            ['article', 'Articles'],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`${styles.filterPill} ${categoryFilter === value ? styles.filterSelected : ''}`}
              aria-pressed={categoryFilter === value}
              onClick={() => setCategoryFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className={styles.sitemapTableWrap}>
          <table className={styles.seoTable}>
            <thead>
              <tr>
                <th>URL</th>
                <th>Locale</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.url}>
                  <td>
                    <a href={row.url} target="_blank" rel="noreferrer" className={styles.sitemapRowLink}>
                      {row.url} <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  </td>
                  <td>
                    <span className={`${styles.bookingLocaleBadge} ${row.locale === 'ar' ? styles.bookingLocaleAr : ''}`}>
                      {row.locale.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span className={styles.seoChip}>{categoryLabels[row.category]}</span>
                  </td>
                  <td>{row.priority.toFixed(1)}</td>
                  <td>{row.lastModified}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
