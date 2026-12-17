import {defineField, defineType} from 'sanity'
const localized = (name: string, title: string, type = 'string') => defineField({name, title, type})
const stringArray = (name: string, title: string) => defineField({name, title, type:'array', of:[{type:'string'}]})
const seoFields = (locale: string) => [localized(`seoTitle${locale}`, `Default SEO title (${locale})`), localized(`seoDescription${locale}`, `Default SEO description (${locale})`, 'text'), defineField({name: `ogImage${locale}`, title: `Default OG image (${locale})`, type: 'image'})]
export const siteSettings = defineType({name:'siteSettings', title:'Site Settings', type:'document', fields:[
  localized('phone','Clinic Phone'), localized('whatsapp','WhatsApp'), localized('email','Email'), localized('addressEn','Address (English)'), localized('addressAr','العنوان (عربي)'), localized('workingHoursEn','Working Hours (English)'), localized('workingHoursAr','ساعات العمل (عربي)'), localized('googleMapsUrl','Google Maps URL','url'),
  localized('clinicNameEn','Clinic Name (English)'), localized('clinicNameAr','اسم المركز (عربي)'), localized('licenseLabelEn','License Label (English)'), localized('licenseLabelAr','بيان الترخيص (عربي)'), localized('licenseNumber','MOHAP License Number'), defineField({name:'foundedYear',title:'Founded Year',type:'number'}), localized('footerCopyright','Footer Copyright Name'), localized('developerName','Website Developer Name'), localized('developerUrl','Website Developer URL','url'),
  defineField({name:'socialLinks', title:'Social Links', type:'array', of:[{type:'object', fields:[localized('labelEn','Label (English)'),localized('labelAr','Label (Arabic)'),localized('url','URL','url')]}]}),
  defineField({name:'navigationItems',title:'Shared Navigation Items',type:'array',of:[{type:'object',fields:[localized('labelEn','Label (English)'),localized('labelAr','Label (Arabic)'),localized('href','Local URL')]}]}),
  defineField({name:'logo',title:'Website Logo',type:'image',options:{hotspot:true}}),
  defineField({name:'mohapLogo',title:'MOHAP Accreditation Logo',type:'image',options:{hotspot:true}}),
  defineField({name:'copyEntries', title:'Public Site Copy (EN / AR)', type:'array', of:[{type:'object', fields:[
    defineField({name:'key', title:'Content Key', type:'string', readOnly:true}),
    defineField({name:'section', title:'Page or Section', type:'string', readOnly:true}),
    defineField({name:'source', title:'Source Component', type:'string', readOnly:true}),
    defineField({name:'english', title:'English Text', type:'text', rows:2}),
    defineField({name:'arabic', title:'Arabic Text', type:'text', rows:2}),
  ]}]}),
  ...['En','Ar'].flatMap(locale => [stringArray(`headerNav${locale}`,`Header Navigation (${locale})`), localized(`headerCta${locale}`,`Header CTA (${locale})`), stringArray(`footerNav${locale}`,`Footer Navigation (${locale})`), localized(`footerCta${locale}`,`Footer CTA (${locale})`), ...seoFields(locale)]),
]})
