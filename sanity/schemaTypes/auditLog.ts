import {defineField, defineType} from 'sanity'

const readOnly = {readOnly: true} as const

export const auditLog = defineType({
  name: 'auditLog',
  title: 'Audit Log Entry',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({name: 'timestamp', type: 'datetime', validation: (Rule) => Rule.required(), ...readOnly}),
    defineField({name: 'actorUsername', title: 'Username', type: 'string', validation: (Rule) => Rule.required(), ...readOnly}),
    defineField({name: 'actorDisplayName', title: 'Display Name', type: 'string', ...readOnly}),
    defineField({name: 'actorRole', title: 'Role', type: 'string', ...readOnly}),
    defineField({name: 'action', type: 'string', options: {list: ['create', 'update', 'publish', 'delete', 'login', 'logout', 'password_change', 'user_create', 'user_toggle', 'user_permissions_update', 'booking_status']}, validation: (Rule) => Rule.required(), ...readOnly}),
    defineField({name: 'entityType', type: 'string', options: {list: ['doctor', 'service', 'article', 'page', 'settings', 'marketing', 'booking', 'user', 'auth']}, validation: (Rule) => Rule.required(), ...readOnly}),
    defineField({name: 'entityId', type: 'string', ...readOnly}),
    defineField({name: 'entityLabel', type: 'string', ...readOnly}),
    defineField({name: 'summary', type: 'string', validation: (Rule) => Rule.required(), ...readOnly}),
  ],
  preview: {select: {title: 'summary', subtitle: 'timestamp'}},
})
