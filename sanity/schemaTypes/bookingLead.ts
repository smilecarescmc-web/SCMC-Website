import {defineField, defineType} from 'sanity'
import {createElement} from 'react'

export const bookingLead = defineType({
  name: 'bookingLead', title: 'Patient Booking', type: 'document',
  fields: [
    defineField({name: 'referenceId', title: 'Reference ID', type: 'string', readOnly: true}),
    defineField({name: 'patientName', title: 'Patient Name', type: 'string', validation: r => r.required()}),
    defineField({name: 'phoneNumber', title: 'Phone Number', type: 'string', validation: r => r.required()}),
    defineField({name: 'departmentOrService', title: 'Department or Service', type: 'string', validation: r => r.required()}),
    defineField({name: 'preferredDoctor', title: 'Preferred Doctor', type: 'string'}),
    defineField({name: 'preferredContactMethod', title: 'Preferred Contact Method', type: 'string', options: {list: ['WhatsApp', 'Phone Call']}, initialValue: 'WhatsApp'}),
    defineField({name: 'preferredDateTime', title: 'Preferred Date and Time', type: 'datetime'}),
    defineField({name: 'locale', title: 'Locale', type: 'string', options: {list: ['en', 'ar']}, validation: r => r.required()}),
    defineField({name: 'status', title: 'Status', type: 'string', options: {list: [{title: 'New', value: 'New'}, {title: 'Contacted', value: 'Contacted'}, {title: 'Confirmed', value: 'Confirmed'}, {title: 'Completed', value: 'Completed'}, {title: 'Cancelled', value: 'Cancelled'}]}, initialValue: 'New'}),
    defineField({name: 'submittedAt', title: 'Submitted At', type: 'datetime', readOnly: true}),
    defineField({name: 'staffNotes', title: 'Staff Notes', type: 'text', rows: 4}),
  ],
  preview: {select: {title: 'patientName', phone: 'phoneNumber', service: 'departmentOrService', status: 'status'}, prepare({title, phone, service, status}) {
    const colors: Record<string, string> = {New:'#34D399', Contacted:'#60A5FA', Confirmed:'#2DD4BF', Completed:'#A78BFA', Cancelled:'#F87171'}
    const label = status || 'New'
    return {title: `${title || 'Patient'} · ${phone || ''}`, subtitle: service || '', media: createElement('span', {style:{alignItems:'center',background:colors[label] || '#34D399',borderRadius:999,color:'#0B1412',display:'inline-flex',fontSize:10,fontWeight:700,justifyContent:'center',minHeight:28,minWidth:28,padding:'0 7px'}}, label)}
  }},
})
