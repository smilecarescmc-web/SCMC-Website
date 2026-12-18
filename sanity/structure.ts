import type { StructureResolver } from 'sanity/structure'
import {StudioOverview} from './components/StudioOverview'

// Desk structure configuration for Smile Care Medical Center Sanity Studio
const customDocumentTypes = [
  'siteSettings',
  'homePage',
  'aboutPage',
  'contactPage',
  'bookingLead',
  'doctor',
  'service',
  'post',
  'auditLog',
  'controlRoomUser',
] as const

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Smile Care Control Room')
    .items([
      S.listItem()
        .id('overview')
        .title('Welcome & Overview')
        .child(S.component(StudioOverview).id('overview')),
      S.divider(),
      ...(['siteSettings', 'homePage', 'aboutPage', 'contactPage'] as const).map((type) =>
        S.listItem()
          .id(type)
          .title(({siteSettings: 'Site Settings', homePage: 'Home Page', aboutPage: 'About Page', contactPage: 'Contact Page'})[type])
          .child(S.document().schemaType(type).documentId(type).title(({siteSettings: 'Site Settings', homePage: 'Home Page', aboutPage: 'About Page', contactPage: 'Contact Page'})[type]))
      ),
      S.divider(),
      S.listItem().id('bookings').title('Patient Bookings (Mini CRM)').child(
        S.documentTypeList('bookingLead').title('Patient Bookings').defaultOrdering([{field: 'submittedAt', direction: 'desc'}])
      ),
      S.documentTypeListItem('doctor')
        .title('Doctors')
        .child(
          S.documentList()
            .title('Doctors')
            .filter('_type == "doctor"')
            .defaultOrdering([{ field: 'displayOrder', direction: 'asc' }])
        ),
      S.documentTypeListItem('service').title('Medical Services'),
      S.documentTypeListItem('post')
        .title('Articles & Offers')
        .child(
          S.documentList()
            .title('Articles & Offers')
            .filter('_type == "post"')
            .defaultOrdering([{ field: 'date', direction: 'desc' }])
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !customDocumentTypes.includes(listItem.getId() as (typeof customDocumentTypes)[number])
      ),
    ])
