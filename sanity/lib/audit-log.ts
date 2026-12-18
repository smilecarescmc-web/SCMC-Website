import 'server-only'
import {getControlRoomReadClient, getControlRoomWriteClient, type ControlRoomRole} from './control-room-auth'

export type AuditAction = 'create' | 'update' | 'publish' | 'delete' | 'login' | 'logout' | 'password_change' | 'user_create' | 'user_toggle' | 'user_permissions_update' | 'booking_status'
export type AuditEntityType = 'doctor' | 'service' | 'article' | 'page' | 'settings' | 'marketing' | 'booking' | 'user' | 'auth'

export type AuditEventInput = {
  actorUsername: string
  actorDisplayName?: string
  actorRole?: ControlRoomRole
  action: AuditAction
  entityType: AuditEntityType
  entityId?: string
  entityLabel?: string
  summary: string
}

export type AuditLogEntry = AuditEventInput & {_id: string; timestamp: string}

export async function recordAuditEvent(event: AuditEventInput) {
  try {
    await getControlRoomWriteClient().create({
      _type: 'auditLog',
      timestamp: new Date().toISOString(),
      actorUsername: event.actorUsername.slice(0, 80),
      ...(event.actorDisplayName ? {actorDisplayName: event.actorDisplayName.slice(0, 120)} : {}),
      ...(event.actorRole ? {actorRole: event.actorRole} : {}),
      action: event.action,
      entityType: event.entityType,
      ...(event.entityId ? {entityId: event.entityId.slice(0, 128)} : {}),
      ...(event.entityLabel ? {entityLabel: event.entityLabel.slice(0, 160)} : {}),
      summary: event.summary.slice(0, 500),
    })
  } catch (error) {
    console.error('[Control Room audit] Could not append an audit event.', error instanceof Error ? error.name : 'UnknownError')
  }
}

export async function getAuditLogs({limit = 100, search = '', entityType = ''}: {limit?: number; search?: string; entityType?: string} = {}): Promise<AuditLogEntry[]> {
  const safeLimit = Math.max(1, Math.min(Math.floor(limit), 200))
  const safeSearch = search.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 80)
  const pattern = safeSearch ? `*${safeSearch}*` : ''
  const safeEntity = (['doctor', 'service', 'article', 'page', 'settings', 'marketing', 'booking', 'user', 'auth'] as const).includes(entityType as AuditEntityType) ? entityType : ''
  try {
    const rows = await getControlRoomReadClient().fetch<AuditLogEntry[]>(
      `*[_type == "auditLog" && ($entityType == "" || entityType == $entityType) && ($pattern == "" || lower(actorUsername) match $pattern || lower(actorDisplayName) match $pattern || lower(entityLabel) match $pattern || lower(summary) match $pattern)] | order(timestamp desc)[0...$limit]{_id,timestamp,actorUsername,actorDisplayName,actorRole,action,entityType,entityId,entityLabel,summary}`,
      {entityType: safeEntity, pattern, limit: safeLimit},
      {cache: 'no-store'},
    )
    return Array.isArray(rows) ? rows : []
  } catch {
    console.error('[Control Room audit] Could not load audit entries.')
    return []
  }
}
