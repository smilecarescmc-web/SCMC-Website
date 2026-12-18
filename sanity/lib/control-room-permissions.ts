export const ALL_PERMISSIONS = [
  {key: 'bookings', label: 'Patient Bookings'},
  {key: 'doctors', label: 'Doctors'},
  {key: 'services', label: 'Medical Services'},
  {key: 'articles', label: 'Articles & Offers'},
  {key: 'pages', label: 'Pages Manager'},
  {key: 'settings_clinic', label: 'Clinic Info Settings'},
  {key: 'settings_marketing', label: 'Marketing & Tracking Settings'},
] as const

export type ControlRoomPermissionKey = typeof ALL_PERMISSIONS[number]['key']
export type ControlRoomRole = 'owner' | 'editor' | 'marketing'

export const DEFAULT_ROLE_PERMISSIONS: Record<ControlRoomRole, ControlRoomPermissionKey[]> = {
  owner: ALL_PERMISSIONS.map(({key}) => key),
  editor: ['doctors', 'services', 'articles', 'pages'],
  marketing: ['articles', 'settings_marketing'],
}

export function validPermissions(values: unknown): ControlRoomPermissionKey[] {
  if (!Array.isArray(values)) return []
  const valid = new Set<string>(ALL_PERMISSIONS.map(({key}) => key))
  return [...new Set(values.filter((value): value is ControlRoomPermissionKey => typeof value === 'string' && valid.has(value)))]
}

export function effectivePermissions(role: ControlRoomRole, values: unknown, configured = false): ControlRoomPermissionKey[] {
  if (role === 'owner') return [...DEFAULT_ROLE_PERMISSIONS.owner]
  const stored = validPermissions(values)
  return configured || stored.length > 0 ? stored : [...DEFAULT_ROLE_PERMISSIONS[role]]
}
