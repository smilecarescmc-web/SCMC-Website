import type { StructureResolver } from 'sanity/structure'
import {StudioOverview} from './components/StudioOverview'
import {getStoredStudioLocale} from './components/StudioPreferences'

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
] as const

export const structure: StructureResolver = (S) =>
  (() => {
    const isArabic = getStoredStudioLocale() === 'ar'
    const labels = isArabic ? {
      room: 'غرفة تحكم سمايل كير', overview: 'نظرة عامة', siteSettings: 'إعدادات الموقع', homePage: 'الصفحة الرئيسية',
      aboutPage: 'من نحن', contactPage: 'اتصل بنا', bookings: 'حجوزات المرضى (إدارة مصغّرة)', patientBookings: 'حجوزات المرضى',
      doctors: 'الأطباء', services: 'الخدمات الطبية', posts: 'المقالات والعروض',
    } : {
      room: 'Smile Care Control Room', overview: 'Welcome & Overview', siteSettings: 'Site Settings', homePage: 'Home Page',
      aboutPage: 'About Page', contactPage: 'Contact Page', bookings: 'Patient Bookings (Mini CRM)', patientBookings: 'Patient Bookings',
      doctors: 'Doctors', services: 'Medical Services', posts: 'Articles & Offers',
    }
    const singletonTitles = {siteSettings: labels.siteSettings, homePage: labels.homePage, aboutPage: labels.aboutPage, contactPage: labels.contactPage}

    return S.list()
    .title(labels.room)
    .items([
      S.listItem()
        .id('overview')
        .title(labels.overview)
        .child(S.component(StudioOverview).id('overview').title(labels.overview)),
      S.divider(),
      ...(['siteSettings', 'homePage', 'aboutPage', 'contactPage'] as const).map((type) =>
        S.listItem()
          .id(type)
          .title(singletonTitles[type])
          .child(S.document().schemaType(type).documentId(type).title(singletonTitles[type]))
      ),
      S.divider(),
      S.listItem().id('bookings').title(labels.bookings).child(
        S.documentTypeList('bookingLead').title(labels.patientBookings).defaultOrdering([{field: 'submittedAt', direction: 'desc'}])
      ),
      S.documentTypeListItem('doctor')
        .title(labels.doctors)
        .child(
          S.documentList()
            .title(labels.doctors)
            .filter('_type == "doctor"')
            .defaultOrdering([{ field: 'displayOrder', direction: 'asc' }])
        ),
      S.documentTypeListItem('service').title(labels.services),
      S.documentTypeListItem('post')
        .title(labels.posts)
        .child(
          S.documentList()
            .title(labels.posts)
            .filter('_type == "post"')
            .defaultOrdering([{ field: 'date', direction: 'desc' }])
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !customDocumentTypes.includes(listItem.getId() as (typeof customDocumentTypes)[number])
      ),
    ])
  })()
