'use client'

import {useState} from 'react'
import {AlertTriangle, ArrowRight, BarChart3, CheckCircle2, Globe2} from 'lucide-react'
import styles from './control-room.module.css'

export type ServiceSeoSummary = {
  key: string
  label: string
  labelAr: string
  primaryEn: string
  primaryAr: string
  secondaryEn: string[]
  secondaryAr: string[]
  sourceEn: 'cms' | 'default'
  sourceAr: 'cms' | 'default'
  missingEn: string[]
  missingAr: string[]
}

type LangMode = 'both' | 'en' | 'ar'

export function SeoOverviewClient({
  summaries,
  ga4Configured,
  gscConfigured,
}: {
  summaries: ServiceSeoSummary[]
  ga4Configured: boolean
  gscConfigured: boolean
}) {
  const [mode, setMode] = useState<LangMode>('both')

  const totalMissingEn = summaries.reduce((acc, row) => acc + row.missingEn.length, 0)
  const totalMissingAr = summaries.reduce((acc, row) => acc + row.missingAr.length, 0)
  const totalMissing = totalMissingEn + totalMissingAr

  return (
    <section className={styles.seoWidget} aria-labelledby="seo-widget-title">
      <div className={styles.sectionHeading}>
        <div>
          <span className={styles.eyebrow}>SEO &amp; TRAFFIC VISIBILITY</span>
          <h2 id="seo-widget-title">Top Services &amp; Bilingual SEO Keywords</h2>
        </div>
        <div className={styles.seoToolbar}>
          <div className={styles.seoToggle} role="tablist" aria-label="Filter keyword language">
            {([
              ['both', 'Both EN/AR'],
              ['en', 'EN'],
              ['ar', 'AR'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                className={`${styles.seoToggleBtn} ${mode === value ? styles.seoToggleActive : ''}`}
                onClick={() => setMode(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={`${styles.seoAlertPill} ${totalMissing > 0 ? styles.seoAlertWarn : styles.seoAlertOk}`}>
            {totalMissing > 0 ? (
              <><AlertTriangle size={13} /> EN: {totalMissingEn} · AR: {totalMissingAr} missing CMS fields</>
            ) : (
              <><CheckCircle2 size={13} /> EN &amp; AR CMS SEO complete</>
            )}
          </span>
        </div>
      </div>

      <div className={styles.seoTableWrap}>
        <table className={styles.seoTable}>
          <thead>
            <tr>
              <th>Department</th>
              {(mode === 'both' || mode === 'en') && <th>English Keywords (EN)</th>}
              {(mode === 'both' || mode === 'ar') && <th dir="rtl">الكلمات المفتاحية (AR)</th>}
              <th>CMS Status (EN / AR)</th>
              <th>Traffic</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map((row) => (
              <tr key={row.key}>
                <td>
                  <strong>{row.label}</strong>
                  <small className={styles.seoSlug} dir="rtl">{row.labelAr}</small>
                  <small className={styles.seoSlug}>/{row.key}</small>
                </td>
                {(mode === 'both' || mode === 'en') && (
                  <td className={styles.seoKwCell}>
                    <div className={styles.seoKwPrimary}>
                      <span className={styles.seoKeyword}>{row.primaryEn}</span>
                      <small className={row.sourceEn === 'cms' ? styles.seoCmsTag : styles.seoFallbackTag}>
                        {row.sourceEn === 'cms' ? 'CMS' : 'default'}
                      </small>
                    </div>
                    <div className={styles.seoChipRow}>
                      {row.secondaryEn.slice(0, 4).map((kw) => (
                        <span key={kw} className={styles.seoChip}>{kw}</span>
                      ))}
                      {row.secondaryEn.length > 4 && (
                        <span className={styles.seoChipMore} title={row.secondaryEn.slice(4).join(', ')}>
                          +{row.secondaryEn.length - 4} more
                        </span>
                      )}
                    </div>
                  </td>
                )}
                {(mode === 'both' || mode === 'ar') && (
                  <td className={styles.seoKwCell} dir="rtl">
                    <div className={styles.seoKwPrimary}>
                      <span className={styles.seoKeyword}>{row.primaryAr}</span>
                      <small className={row.sourceAr === 'cms' ? styles.seoCmsTag : styles.seoFallbackTag}>
                        {row.sourceAr === 'cms' ? 'CMS' : 'افتراضي'}
                      </small>
                    </div>
                    <div className={styles.seoChipRow}>
                      {row.secondaryAr.slice(0, 4).map((kw) => (
                        <span key={kw} className={styles.seoChip}>{kw}</span>
                      ))}
                      {row.secondaryAr.length > 4 && (
                        <span className={styles.seoChipMore} title={row.secondaryAr.slice(4).join('، ')}>
                          +{row.secondaryAr.length - 4} أكثر
                        </span>
                      )}
                    </div>
                  </td>
                )}
                <td>
                  <div className={styles.seoStatusStack}>
                    <span
                      className={row.missingEn.length === 0 ? styles.seoOkTag : styles.seoMissingTag}
                      title={row.missingEn.length ? `EN missing: ${row.missingEn.join(', ')}` : 'All 4 EN SEO fields saved in Sanity'}
                    >
                      EN: {4 - row.missingEn.length}/4
                    </span>
                    <span
                      className={row.missingAr.length === 0 ? styles.seoOkTag : styles.seoMissingTag}
                      title={row.missingAr.length ? `AR missing: ${row.missingAr.join(', ')}` : 'All 4 AR SEO fields saved in Sanity'}
                    >
                      AR: {4 - row.missingAr.length}/4
                    </span>
                  </div>
                </td>
                <td>
                  <span className={styles.seoMetricPlaceholder}>
                    {ga4Configured ? 'Awaiting GA4 sync' : 'GA4 not connected'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.seoIntegrationsBar}>
        <div className={styles.seoIntegrationNote}>
          <BarChart3 size={16} aria-hidden="true" />
          <div>
            <strong>Analytics &amp; Search Console Hooks Ready</strong>
            <span>
              Live client events (<code>service_view</code>, <code>service_click</code>, <code>booking_cta_click</code>) send{' '}
              <code>service_slug</code>, <code>locale</code> &amp; <code>page_path</code> to GA4/GTM. Connect{' '}
              <code>GA4_PROPERTY_ID</code>{ga4Configured ? ' (set)' : ''} and <code>GSC_SITE_URL</code>{gscConfigured ? ' (set)' : ''} to populate top-visited service metrics here.
            </span>
          </div>
        </div>
        <div className={styles.sitemapActionLinks}>
          <a href="/control-room/sitemap" className={styles.seoManageLink}>
            <Globe2 size={14} aria-hidden="true" /> Sitemap &amp; Search Console <ArrowRight size={14} aria-hidden="true" />
          </a>
          <a href="/control-room/services" className={styles.seoManageLink}>
            <Globe2 size={14} aria-hidden="true" /> Edit service SEO <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
