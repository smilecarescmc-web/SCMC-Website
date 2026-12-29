import {defineArrayMember, defineField, defineType} from 'sanity'
import {ArabicInput} from '../components/ArabicInput'

const languageGroup = (name: string) => name.endsWith('Ar') ? 'ar' : name.endsWith('En') ? 'en' : 'shared'
const t = (name: string, title: string, type = 'text') => defineField({
  name,
  title,
  type,
  group: languageGroup(name),
  ...(name.endsWith('Ar') && (type === 'string' || type === 'text') ? {components: {input: ArabicInput}} : {}),
})
const strings = (name: string, title: string) => defineField({
  name,
  title,
  type: 'array',
  group: languageGroup(name),
  of: [defineArrayMember({type: 'string', ...(name.endsWith('Ar') ? {components: {input: ArabicInput}} : {})})],
})
const image = (name: string, title: string) => defineField({name, title, type: 'image', group: languageGroup(name) === 'shared' ? 'media' : languageGroup(name), options: {hotspot: true}})

const copyEntries = defineField({
  name: 'copyEntries', title: 'Additional Public Copy (EN / AR)', type: 'array', group: 'shared',
  of: [defineArrayMember({type: 'object', fieldsets: [
    {name: 'english', title: 'English Content (EN)', options: {columns: 2}},
    {name: 'arabic', title: 'Arabic Content (AR)', options: {columns: 2}},
    {name: 'source', title: 'Content Source', options: {columns: 3}},
  ], fields: [
    defineField({name: 'key', title: 'Content Key', type: 'string', readOnly: true, fieldset: 'source'}),
    defineField({name: 'section', title: 'Page or Section', type: 'string', readOnly: true, fieldset: 'source'}),
    defineField({name: 'source', title: 'Source Component', type: 'string', readOnly: true, fieldset: 'source'}),
    defineField({name: 'english', title: 'English Text (EN)', type: 'text', rows: 2, fieldset: 'english'}),
    defineField({name: 'arabic', title: 'Arabic Text (AR)', type: 'text', rows: 2, fieldset: 'arabic', components: {input: ArabicInput}}),
  ]})],
})

const bilingualItems = (name: string, title: string) => defineField({
  name, title, type: 'array', group: 'shared',
  of: [defineArrayMember({type: 'object', fieldsets: [
    {name: 'english', title: 'English Content (EN)', options: {columns: 2}},
    {name: 'arabic', title: 'Arabic Content (AR)', options: {columns: 2}},
    {name: 'shared', title: 'Shared Details', options: {columns: 2}},
  ], fields: [
    defineField({name: 'labelEn', title: 'Label (EN)', type: 'string', fieldset: 'english'}),
    defineField({name: 'titleEn', title: 'Title (EN)', type: 'text', fieldset: 'english'}),
    defineField({name: 'descriptionEn', title: 'Description (EN)', type: 'text', fieldset: 'english'}),
    defineField({name: 'imageAltEn', title: 'Image Alt Text (EN)', type: 'string', fieldset: 'english'}),
    defineField({name: 'labelAr', title: 'Label (AR)', type: 'string', fieldset: 'arabic', components: {input: ArabicInput}}),
    defineField({name: 'titleAr', title: 'Title (AR)', type: 'text', fieldset: 'arabic', components: {input: ArabicInput}}),
    defineField({name: 'descriptionAr', title: 'Description (AR)', type: 'text', fieldset: 'arabic', components: {input: ArabicInput}}),
    defineField({name: 'imageAltAr', title: 'Image Alt Text (AR)', type: 'string', fieldset: 'arabic', components: {input: ArabicInput}}),
    defineField({name: 'value', title: 'Value / Statistic', type: 'string', fieldset: 'shared'}),
    defineField({name: 'suffix', title: 'Value Suffix (e.g. +)', type: 'string', fieldset: 'shared'}),
    defineField({name: 'image', title: 'Image', type: 'image', fieldset: 'shared', options: {hotspot: true}}),
  ]})],
})

const seo = [
  t('seoTitleEn', 'SEO Title (EN)', 'string'),
  t('seoDescriptionEn', 'SEO Description (EN)'),
  t('primaryKeywordEn', 'Primary Keyword (EN)', 'string'),
  t('secondaryKeywordsEn', 'Secondary Keywords (EN)', 'string'),
  image('ogImageEn', 'Open Graph Image (EN)'),
  t('seoTitleAr', 'SEO Title (AR)', 'string'),
  t('seoDescriptionAr', 'SEO Description (AR)'),
  t('primaryKeywordAr', 'Primary Keyword (AR)', 'string'),
  t('secondaryKeywordsAr', 'Secondary Keywords (AR)', 'string'),
  image('ogImageAr', 'Open Graph Image (AR)'),
]

const common = [
  t('eyebrowEn', 'Eyebrow (EN)', 'string'),
  t('headlineEn', 'Headline (EN)'),
  t('subheadlineEn', 'Subheadline (EN)'),
  t('eyebrowAr', 'Eyebrow (AR)', 'string'),
  t('headlineAr', 'Headline (AR)'),
  t('subheadlineAr', 'Subheadline (AR)'),
  image('heroImage', 'Hero Image'),
]

const groups = [
  {name: 'en', title: 'English Content (EN)'},
  {name: 'ar', title: 'Arabic Content (AR)'},
  {name: 'shared', title: 'Sections & Additional Copy'},
  {name: 'media', title: 'Media & Images'},
]

export const homePage = defineType({
  name: 'homePage', title: 'Home Page', type: 'document', groups,
  preview: {prepare() { return {title: 'Home Page'} }},
  fields: [
    ...common,
    t('primaryCtaEn', 'Primary CTA (EN)', 'string'), t('secondaryCtaEn', 'Secondary CTA (EN)', 'string'),
    t('primaryCtaAr', 'Primary CTA (AR)', 'string'), t('secondaryCtaAr', 'Secondary CTA (AR)', 'string'),
    bilingualItems('statsItems', 'Statistics'), bilingualItems('standOutItems', 'Why Smile Care Cards'),
    bilingualItems('faqItems', 'Frequently Asked Questions'), bilingualItems('testimonials', 'Patient Testimonials'),
    bilingualItems('carePillars', 'Care Pillars'), bilingualItems('discountPartners', 'Discount Partners'),
    bilingualItems('offers', 'Promotional Offers'), strings('stats', 'Statistics (Legacy)'), strings('sections', 'Sections (Legacy)'),
    image('standOutBackground', 'Why Smile Care Background'), image('storyImage', 'Story Image'),
    image('testimonialDefaultImage', 'Default Testimonial Image'), copyEntries, ...seo,
  ],
})

export const aboutPage = defineType({
  name: 'aboutPage', title: 'About Page', type: 'document', groups,
  preview: {prepare() { return {title: 'About Page'} }},
  fields: [
    ...common,
    t('storyEn', 'Clinic Story (EN)'), t('storyAr', 'Clinic Story (AR)'),
    t('missionEn', 'Mission (EN)'), t('missionAr', 'Mission (AR)'),
    t('visionEn', 'Vision (EN)'), t('visionAr', 'Vision (AR)'),
    bilingualItems('highlights', 'Highlights and Values'), bilingualItems('accreditations', 'Accreditations'),
    defineField({name: 'gallery', title: 'Gallery', type: 'array', group: 'media', of: [defineArrayMember({type: 'image', options: {hotspot: true}})]}),
    image('storyImage', 'Story Image'), image('foundersImage', 'Founders Image'), copyEntries, ...seo,
  ],
})

export const contactPage = defineType({
  name: 'contactPage', title: 'Contact Page', type: 'document', groups,
  preview: {prepare() { return {title: 'Contact Page'} }},
  fields: [
    ...common,
    t('formHeadingEn', 'Form Heading (EN)', 'string'), t('formHeadingAr', 'Form Heading (AR)'),
    strings('formLabelsEn', 'Form Labels (EN)'), strings('formLabelsAr', 'Form Labels (AR)'),
    strings('inquiryOptionsEn', 'Inquiry Options (EN)'), strings('inquiryOptionsAr', 'Inquiry Options (AR)'),
    bilingualItems('branchDetails', 'Branch Details'), image('contactImage', 'Contact Page Image'), copyEntries, ...seo,
  ],
})
