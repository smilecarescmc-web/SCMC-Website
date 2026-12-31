import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {getCurrentControlRoomUser} from '@/sanity/lib/control-room-auth'
import {getAuditLogs, type AuditEntityType} from '@/sanity/lib/audit-log'
import {PageHeading} from '../ControlRoomModules'
import styles from '../control-room.module.css'

export const metadata: Metadata = {title: 'Activity Log'}

const entityTypes: {value: AuditEntityType; label: string}[] = [
  {value: 'doctor', label: 'Doctors'}, {value: 'service', label: 'Services'}, {value: 'article', label: 'Articles'},
  {value: 'page', label: 'Pages'}, {value: 'settings', label: 'Clinic Settings'}, {value: 'marketing', label: 'Marketing'},
  {value: 'booking', label: 'Bookings'}, {value: 'user', label: 'Users'}, {value: 'auth', label: 'Authentication'},
]

const actionLabel = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())

export default async function AuditLogPage({searchParams}: {searchParams: Promise<{search?: string; entityType?: string}>}) {
  const user = await getCurrentControlRoomUser()
  if (user?.role !== 'owner') notFound()
  const params = await searchParams
  const search = (params.search || '').slice(0, 80)
  const entityType = entityTypes.some((item) => item.value === params.entityType) ? params.entityType : ''
  const logs = await getAuditLogs({limit: 150, search, entityType})

  return <>
    <PageHeading eyebrow="SECURITY & OPERATIONS" title="Activity Log" description="A read-only record of Control Room sign-ins, content changes, and team operations." />
    <form method="get" className={styles.auditFilters} role="search">
      <label className={styles.auditSearchLabel}><span className={styles.srOnly}>Search activity log</span><input type="search" name="search" defaultValue={search} placeholder="Search users, sections, or summaries..." /></label>
      <label className={styles.auditEntityLabel}><span className={styles.srOnly}>Filter by section</span><select name="entityType" defaultValue={entityType}><option value="">All sections</option>{entityTypes.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</select></label>
      <button type="submit" className={styles.primaryButton}>Search log</button>
    </form>
    <section className={styles.auditPanel} aria-label="Audit log entries">
      {logs.length === 0 ? <div className={styles.emptyState}><span className={styles.eyebrow}>NO MATCHING ACTIVITY</span><h2>The log is clear</h2><p>New Control Room actions will appear here after the audit schema is deployed.</p></div> : <div className={styles.auditTableWrap}>
        <table className={styles.auditTable}><thead><tr><th scope="col">Date &amp; time</th><th scope="col">User</th><th scope="col">Action</th><th scope="col">Section / Entity</th><th scope="col">Summary</th></tr></thead><tbody>
          {logs.map((entry) => <tr key={entry._id}>
            <td><time dateTime={entry.timestamp}>{new Date(entry.timestamp).toLocaleString('en-GB', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dubai'})}</time></td>
            <td><span className={styles.auditActor}>{entry.actorDisplayName || entry.actorUsername}</span><span className={styles.auditActorMeta}>@{entry.actorUsername} · {entry.actorRole || 'user'}</span></td>
            <td><span className={styles.auditAction}>{actionLabel(entry.action)}</span></td>
            <td><span className={styles.auditEntity}>{entityTypes.find((item) => item.value === entry.entityType)?.label || entry.entityType}</span>{entry.entityLabel && <span className={styles.auditActorMeta}>{entry.entityLabel}</span>}</td>
            <td className={styles.auditSummary}>{entry.summary}</td>
          </tr>)}
        </tbody></table>
      </div>}
    </section>
    <p className={styles.auditFootnote}>Showing up to 150 most recent records. History is permanent and cannot be edited or deleted.</p>
  </>
}
