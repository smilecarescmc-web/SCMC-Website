import {defineArrayMember, defineField, defineType} from 'sanity'
import {ArabicInput} from '../components/ArabicInput'

const groupFor = (name: string) => name.endsWith('Ar') ? 'ar' : name.endsWith('En') ? 'en' : 'clinic'
const localized = (name: string, title: string, type = 'string', options: Record<string, unknown> = {}) => defineField({
  name,
  title,
  type,
  group: groupFor(name),
  ...(name.endsWith('Ar') && (type === 'string' || type === 'text') ? {components: {input: ArabicInput}} : {}),
  ...options,
})
const stringArray = (name: string, title: string) => defineField({
  name,
  title,
  type: 'array',
  group: groupFor(name),
  of: [defineArrayMember({type: 'string', ...(name.endsWith('Ar') ? {components: {input: ArabicInput}} : {})})],
})
const image = (name: string, title: string) => defineField({name, title, type: 'image', group: groupFor(name), options: {hotspot: true}})
const marketingDescription = (english: string, arabic: string) => `${english}\n${arabic}`
const marketingField = (name: string, title: string, description: string) => defineField({name, title, type: 'string', group: 'marketingTracking', description})

const copyEntries = defineField({
  name: 'copyEntries', title: 'Additional Public Copy (EN / AR)', type: 'array', group: 'clinic',
  of: [defineArrayMember({
    type: 'object',
    fieldsets: [
      {name: 'english', title: 'English Content (EN)', options: {columns: 2}},
      {name: 'arabic', title: 'Arabic Content (AR)', options: {columns: 2}},
      {name: 'source', title: 'Content Source', options: {columns: 3}},
    ],
    fields: [
      defineField({name: 'key', title: 'Content Key', type: 'string', readOnly: true, fieldset: 'source'}),
      defineField({name: 'section', title: 'Page or Section', type: 'string', readOnly: true, fieldset: 'source'}),
      defineField({name: 'source', title: 'Source Component', type: 'string', readOnly: true, fieldset: 'source'}),
      defineField({name: 'english', title: 'English Text (EN)', type: 'text', rows: 2, fieldset: 'english'}),
      defineField({name: 'arabic', title: 'Arabic Text (AR)', type: 'text', rows: 2, fieldset: 'arabic', components: {input: ArabicInput}}),
    ],
  })],
})

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  groups: [
    {name: 'clinic', title: 'Clinic & Shared Settings'},
    {name: 'en', title: 'English Content (EN)'},
    {name: 'ar', title: 'Arabic Content (AR)'},
    {name: 'marketingTracking', title: 'Marketing & Tracking Settings', default: true},
  ],
  fields: [
    localized('phone', 'Clinic Phone'),
    localized('whatsapp', 'WhatsApp Booking Number', 'string', {
      group: 'marketingTracking',
      description: marketingDescription('Official WhatsApp number used for patient booking inquiries.', 'رقم واتساب الرسمي لاستفسارات وحجوزات المرضى.'),
    }),
    localized('email', 'Official Clinic Inquiry Email', 'string', {
      group: 'marketingTracking',
      description: marketingDescription('Official inbox for direct website forms and clinic inquiries.', 'البريد الرسمي لنماذج التواصل المباشر واستفسارات العيادة.'),
    }),
    localized('addressEn', 'Clinic Address (EN)'),
    localized('addressAr', 'Clinic Address (AR) / عنوان العيادة'),
    localized('workingHoursEn', 'Working Hours (EN)'),
    localized('workingHoursAr', 'Working Hours (AR) / ساعات العمل'),
    localized('googleMapsUrl', 'Google Maps URL', 'url'),
    marketingField('gtmId', 'Google Tag Manager ID (GTM)', marketingDescription('Container ID, usually formatted as GTM-XXXXXXX. Replace it when the marketing team changes the container. Do not paste a script tag.', 'معرّف الحاوية بصيغة GTM-XXXXXXX عادةً. استبدله عند تغيير الحاوية. لا تلصق وسم script.')),
    marketingField('ga4Id', 'Google Analytics 4 Measurement ID', marketingDescription('Measurement ID, usually formatted as G-XXXXXXXXXX.', 'معرّف القياس بصيغة G-XXXXXXXXXX عادةً.')),
    marketingField('googleAdsConversionId', 'Google Ads Conversion ID', marketingDescription('Conversion ID for the active Google Ads conversion action. Enter the ID only.', 'معرّف التحويل النشط في إعلانات Google. أدخل المعرّف فقط.')),
    marketingField('googleAdsConversionLabel', 'Google Ads Conversion Label', marketingDescription('Conversion label paired with the Google Ads Conversion ID. Update both values together.', 'تصنيف التحويل المرتبط بمعرّف إعلانات Google. حدّث القيمتين معاً.')),
    marketingField('metaPixelId', 'Meta Pixel ID', marketingDescription('Numeric Pixel ID for the clinic’s Meta business account. Do not enter a Pixel script.', 'معرّف Pixel الرقمي لحساب Meta Business. لا تدخل كود Pixel.')),
    localized('clinicNameEn', 'Clinic Name (EN)'),
    localized('clinicNameAr', 'Clinic Name (AR) / اسم المركز'),
    localized('licenseLabelEn', 'License Label (EN)'),
    localized('licenseLabelAr', 'License Label (AR) / بيان الترخيص'),
    localized('licenseNumber', 'MOHAP License Number'),
    defineField({name: 'foundedYear', title: 'Founded Year', type: 'number', group: 'clinic'}),
    localized('footerCopyright', 'Footer Copyright Name'),
    localized('developerName', 'Website Developer Name'),
    localized('developerUrl', 'Website Developer URL', 'url'),
    defineField({
      name: 'socialLinks', title: 'Social Links', type: 'array', group: 'clinic',
      of: [defineArrayMember({type: 'object', fieldsets: [
        {name: 'english', title: 'English Content (EN)', options: {columns: 2}},
        {name: 'arabic', title: 'Arabic Content (AR)', options: {columns: 2}},
      ], fields: [
        defineField({name: 'labelEn', title: 'Label (EN)', type: 'string', fieldset: 'english'}),
        defineField({name: 'labelAr', title: 'Label (AR)', type: 'string', fieldset: 'arabic', components: {input: ArabicInput}}),
        defineField({name: 'url', title: 'URL', type: 'url'}),
      ]})],
    }),
    defineField({
      name: 'navigationItems', title: 'Shared Navigation Items', type: 'array', group: 'clinic',
      of: [defineArrayMember({type: 'object', fieldsets: [
        {name: 'english', title: 'English Content (EN)', options: {columns: 2}},
        {name: 'arabic', title: 'Arabic Content (AR)', options: {columns: 2}},
      ], fields: [
        defineField({name: 'labelEn', title: 'Label (EN)', type: 'string', fieldset: 'english'}),
        defineField({name: 'labelAr', title: 'Label (AR)', type: 'string', fieldset: 'arabic', components: {input: ArabicInput}}),
        defineField({name: 'href', title: 'Local URL', type: 'string'}),
      ]})],
    }),
    defineField({name: 'logo', title: 'Website Logo', type: 'image', group: 'clinic', options: {hotspot: true}}),
    defineField({name: 'mohapLogo', title: 'MOHAP Accreditation Logo', type: 'image', group: 'clinic', options: {hotspot: true}}),
    copyEntries,
    ...['En', 'Ar'].flatMap((locale) => [
      stringArray(`headerNav${locale}`, `Header Navigation (${locale.toUpperCase()})`),
      localized(`headerCta${locale}`, `Header CTA (${locale.toUpperCase()})`),
      stringArray(`footerNav${locale}`, `Footer Navigation (${locale.toUpperCase()})`),
      localized(`footerCta${locale}`, `Footer CTA (${locale.toUpperCase()})`),
      localized(`seoTitle${locale}`, `Default SEO title (${locale.toUpperCase()})`),
      localized(`seoDescription${locale}`, `Default SEO description (${locale.toUpperCase()})`, 'text'),
      image(`ogImage${locale}`, `Default OG image (${locale.toUpperCase()})`),
    ]),
  ],
  preview: {prepare() { return {title: 'Site Settings'} }},
})
