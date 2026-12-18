import {defineField, defineType} from 'sanity'
import {ALL_PERMISSIONS} from '../lib/control-room-permissions'

export const controlRoomUser = defineType({
  name: 'controlRoomUser',
  title: 'Control Room User',
  type: 'document',
  readOnly: true,
  groups: [
    {name: 'account', title: 'Account'},
    {name: 'security', title: 'Security'},
  ],
  fields: [
    defineField({
      name: 'username',
      title: 'Username',
      type: 'string',
      group: 'account', readOnly: true,
      validation: (Rule) => Rule.required().regex(/^[a-z0-9][a-z0-9._-]{2,31}$/).custom(async (value, context) => {
        if (!value) return true
        const sanity = context.getClient({apiVersion: '2025-01-01'})
        const documentId = context.document?._id || ''
        const existing = await sanity.fetch<number>(
          'count(*[_type == "controlRoomUser" && username == $username && _id != $id && _id != $draftId])',
          {username: value, id: documentId, draftId: documentId.replace(/^drafts\./, '')},
        )
        return existing === 0 || 'This username is already in use.'
      }),
    }),
    defineField({name: 'displayName', title: 'Display Name', type: 'string', group: 'account', readOnly: true, validation: (Rule) => Rule.required().min(2).max(80)}),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      group: 'account',
      readOnly: true,
      options: {list: [{title: 'Owner', value: 'owner'}, {title: 'Editor', value: 'editor'}, {title: 'Marketing', value: 'marketing'}]},
      initialValue: 'editor',
      validation: (Rule) => Rule.required(),
    }),
    defineField({name: 'isActive', title: 'Active', type: 'boolean', group: 'account', readOnly: true, initialValue: true}),
    defineField({
      name: 'permissions', title: 'Control Room Permissions', type: 'array', group: 'account', readOnly: true, hidden: true,
      description: 'Module access managed by an owner in the Control Room. Owners always retain full access.',
      of: [{type: 'string', options: {list: ALL_PERMISSIONS.map(({key, label}) => ({title: label, value: key}))}}],
      validation: (Rule) => Rule.unique(),
    }),
    defineField({name: 'permissionsConfigured', title: 'Custom Permissions Set', type: 'boolean', group: 'security', hidden: true, readOnly: true, initialValue: false}),
    defineField({name: 'mustChangePassword', title: 'Require Password Change', type: 'boolean', group: 'security', initialValue: false, hidden: true}),
    defineField({name: 'passwordHash', title: 'Password Hash', type: 'string', group: 'security', readOnly: true, hidden: true, description: 'Generated and updated by the Control Room server. Plaintext passwords are never stored.'}),
  ],
  preview: {select: {title: 'displayName', subtitle: 'username', role: 'role', active: 'isActive'}, prepare({title, subtitle, role, active}) {
    return {title: title || subtitle || 'Control Room user', subtitle: `${subtitle || ''} · ${role || 'editor'}${active === false ? ' · Inactive' : ''}`}
  }},
})
