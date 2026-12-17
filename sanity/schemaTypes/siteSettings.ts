import {defineField, defineType} from 'sanity'
const localized = (name: string, title: string, type = 'string', options: Record<string, unknown> = {}) => defineField({name, title, type, ...options})
const stringArray = (name: string, title: string) => defineField({name, title, type:'array', of:[{type:'string'}]})
const seoFields = (locale: string) => [localized(`seoTitle${locale}`, `Default SEO title (${locale})`), localized(`seoDescription${locale}`, `Default SEO description (${locale})`, 'text'), defineField({name: `ogImage${locale}`, title: `Default OG image (${locale})`, type: 'image'})]
const marketingDescription = (english: string, arabic: string) => `${english}\n${arabic}`
const marketingField = (name: string, title: string, description: string, type = 'string') => defineField({name, title, type, group:'marketingTracking', description})

export const siteSettings = defineType({name:'siteSettings', title:'Site Settings', type:'document', groups:[
  {name:'clinic', title:'Clinic Details'},
  {name:'marketingTracking', title:'Marketing & Tracking Settings / إعدادات التسويق والتتبع', default:true},
], fields:[
  localized('phone','Clinic Phone'),
  localized('whatsapp','WhatsApp Booking Number / رقم حجز واتساب', 'string', {group:'marketingTracking', description:marketingDescription('Official WhatsApp number used for patient booking inquiries. Update it here when the clinic changes its booking line.', 'رقم واتساب الرسمي لاستفسارات وحجوزات المرضى. حدّثه هنا عند تغيير رقم الحجز في العيادة.')}),
  localized('email','Official Clinic Inquiry Email / البريد الرسمي لاستفسارات العيادة', 'string', {group:'marketingTracking', description:marketingDescription('Official inbox for direct website email forms and clinic inquiries. Update the address here when the recipient changes.', 'البريد الرسمي لنماذج التواصل المباشر واستفسارات العيادة. حدّث العنوان هنا عند تغيير جهة الاستلام.')}),
  localized('addressEn','Address (English)'), localized('addressAr','العنوان (عربي)'), localized('workingHoursEn','Working Hours (English)'), localized('workingHoursAr','ساعات العمل (عربي)'), localized('googleMapsUrl','Google Maps URL','url'),
  marketingField('gtmId','Google Tag Manager ID (GTM)', marketingDescription('Container ID, usually formatted as GTM-XXXXXXX. Replace this value when your marketing team updates the GTM container. Do not paste a script tag.', 'معرّف الحاوية ويكون عادةً بصيغة GTM-XXXXXXX. استبدل القيمة عند تحديث حاوية مدير العلامات. لا تلصق وسم script.')),
  marketingField('ga4Id','Google Analytics 4 Measurement ID', marketingDescription('Measurement ID, usually formatted as G-XXXXXXXXXX. Update this value when the GA4 property changes.', 'معرّف القياس ويكون عادةً بصيغة G-XXXXXXXXXX. حدّث القيمة عند تغيير خاصية GA4.')),
  marketingField('googleAdsConversionId','Google Ads Conversion ID', marketingDescription('Conversion ID for the active Google Ads conversion action. Enter the ID only, without JavaScript.', 'معرّف التحويل لإجراء التحويل النشط في إعلانات Google. أدخل المعرّف فقط دون JavaScript.')),
  marketingField('googleAdsConversionLabel','Google Ads Conversion Label', marketingDescription('Conversion label paired with the Google Ads Conversion ID. Update both values together when replacing the conversion action.', 'تصنيف التحويل المرتبط بمعرّف تحويل إعلانات Google. حدّث القيمتين معاً عند استبدال إجراء التحويل.')),
  marketingField('metaPixelId','Meta Pixel ID', marketingDescription('Numeric Pixel ID for the clinic’s Meta business account. Do not enter a Pixel script.', 'معرّف Pixel الرقمي لحساب Meta Business الخاص بالعيادة. لا تدخل كود Pixel.')),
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
