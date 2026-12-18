import { type SchemaTypeDefinition } from 'sanity'
import { blockContentType } from './blockContentType'
import { doctorType } from './doctorType'
import { postType } from './postType'
import { serviceType } from './serviceType'
import { bookingLead } from './bookingLead'
import { siteSettings } from './siteSettings'
import { homePage, aboutPage, contactPage } from './pageSingletons'
import { controlRoomUser } from './controlRoomUser'
import { auditLog } from './auditLog'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    blockContentType,
    doctorType,
    postType,
    serviceType,
    bookingLead,
    siteSettings,
    homePage,
    aboutPage,
    contactPage,
    controlRoomUser,
    auditLog,
  ],
}
