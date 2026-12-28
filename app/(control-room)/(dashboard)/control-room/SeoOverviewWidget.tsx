import {AlertTriangle, ArrowRight, BarChart3, CheckCircle2, Globe2} from 'lucide-react'
import type {ControlRoomService} from '@/sanity/lib/control-room'
import {departments} from '@/lib/departments'
import styles from './control-room.module.css'

type ServiceSeoSummary = {
  key: string
  label: string
  primaryEn: string
  primaryAr: string
  missing: string[]
  source: 'cms' | 'default'
}

export function SeoOverviewWidget({services}: {services: ControlRoomService[]}) {
  const summaries: ServiceSeoSummary[] = departments.map((dept) => {
    const match = services.find((item) => item.key === dept.key || item.slug === dept.key)
    const seo = match?.seo
    const missing: string[] = []
    if (!seo?.metaTitleEn?.trim()) missing.push('Title EN')
    if (!seo?.metaTitleAr?.trim()) missing.push('Title AR')
    if (!seo?.metaDescriptionEn?.trim()) missing.push('Desc EN')
    if (!seo?.metaDescriptionAr?.trim()) missing.push('Desc AR')
    if (!seo?.primaryKeywordEn?.trim()) missing.push('Keyword EN')
    if (!seo?.primaryKeywordAr?.trim()) missing.push('Keyword AR')

    return {
      key: dept.key,
      label: match?.titleEn || dept.name.en,
      primaryEn: seo?.primaryKeywordEn?.trim() || dept.primaryKeyword.en,
      primaryAr: seo?.primaryKeywordAr?.trim() || dept.primaryKeyword.ar,
      missing,
      source: seo?.primaryKeywordEn?.trim() || seo?.primaryKeywordAr?.trim() ? 'cms' : 'default',
    }
  })

  const totalAlerts = summaries.reduce((acc, row) => acc + row.missing.length, 0)
  const ga4Configured = Boolean(process.env.GA4_PROPERTY_ID)
  const gscConfigured = Boolean(process.env.GSC_SITE_URL)

  return (
    <section className={styles.seoWidget} aria-labelledby="seo-widget-title">
      <div className={styles.sectionHeading}>
        <div>
          <span className={styles.eyebrow}>SEO &amp; TRAFFIC VISIBILITY</span>
          <h2 id="seo-widget-title">Top Services &amp; SEO Keywords</h2>
        </div>
        <span className={`${styles.seoAlertPill} ${totalAlerts > 0 ? styles.seoAlertWarn : styles.seoAlertOk}`}>
          {totalAlerts > 0 ? (
            <><AlertTriangle size={13} /> {totalAlerts} missing CMS SEO field{totalAlerts === 1 ? '' : 's'}</>
          ) : (
            <><CheckCircle2 size={13} /> All department SEO fields complete</>
          )}
        </span>
      </div>

      <div className={styles.seoTableWrap}>
        <table className={styles.seoTable}>
          <thead>
            <tr>
              <th>Department</th>
              <th>Primary Keyword (EN)</th>
              <th>الكلمة المفتاحية (AR)</th>
              <th>CMS Status</th>
              <th>Traffic</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map((row) => (
              <tr key={row.key}>
                <td>
                  <strong>{row.label}</strong>
                  <small className={styles.seoSlug}>/{row.key}</small>
                </td>
                <td>
                  <span className={styles.seoKeyword}>{row.primaryEn}</span>
                  {row.source === 'default' && <small className={styles.seoFallbackTag}>default</small>}
                </td>
                <td dir="rtl">
                  <span className={styles.seoKeyword}>{row.primaryAr}</span>
                </td>
                <td>
                  {row.missing.length === 0 ? (
                    <span className={styles.seoOkTag}>Complete</span>
                  ) : (
                    <span className={styles.seoMissingTag} title={`Missing: ${row.missing.join(', ')}`}>
                      Missing {row.missing.slice(0, 2).join(', ')}{row.missing.length > 2 ? ` +${row.missing.length - 2}` : ''}
                    </span>
                  )}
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
        <a href="/control-room/services" className={styles.seoManageLink}>
          <Globe2 size={14} aria-hidden="true" /> Edit service SEO <ArrowRight size={14} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
