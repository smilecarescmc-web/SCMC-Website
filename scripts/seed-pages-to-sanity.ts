import {loadEnvConfig} from '@next/env'
import {createClient} from 'next-sanity'
import ts from 'typescript'
import {readdir, readFile} from 'node:fs/promises'
import path from 'node:path'

loadEnvConfig(process.cwd())

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-11-22'
const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
if (!projectId || !dataset || !token) throw new Error('Set NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, and SANITY_API_WRITE_TOKEN (or SANITY_API_TOKEN).')

const client = createClient({projectId, dataset, apiVersion, token, useCdn: false})
const copyKey = (english: string, arabic: string) => {
  const value = `${english}\u0000${arabic}`
  let first = 0x811c9dc5
  let second = 0x9e3779b9
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    first = Math.imul(first ^ code, 0x01000193)
    second = Math.imul(second ^ code, 0x85ebca6b)
  }
  return `copy-${(first >>> 0).toString(16).padStart(8, '0')}${(second >>> 0).toString(16).padStart(8, '0')}`
}

type SeedCopy = {_key: string; key: string; section: string; source: string; english: string; arabic: string}
const copyByDocument = new Map<string, Map<string, SeedCopy>>()
const homeSources = new Set(['app/page.tsx', 'components/HomeLegacySections.tsx', 'components/ClinicNumbers.tsx', 'components/DoctorsScrollDiscovery.tsx'])
const aboutSources = new Set(['app/about/page.tsx'])
const contactSources = new Set(['app/contact/page.tsx', 'components/AppointmentForm.tsx'])

async function sourceFiles(directory: string): Promise<string[]> {
  const output: string[] = []
  for (const item of await readdir(directory, {withFileTypes: true})) {
    const fullPath = path.join(directory, item.name)
    if (item.isDirectory()) output.push(...await sourceFiles(fullPath))
    else if (fullPath.endsWith('.tsx')) output.push(fullPath)
  }
  return output
}

async function readLiteralArray(filename: string, variableName: string): Promise<Array<Record<string, string | number>>> {
  const source = await readFile(filename, 'utf8')
  const root = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  let result: Array<Record<string, string | number>> = []
  function visit(node: ts.Node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === variableName && node.initializer && ts.isArrayLiteralExpression(node.initializer)) {
      result = node.initializer.elements.flatMap((element) => {
        if (!ts.isObjectLiteralExpression(element)) return []
        const record: Record<string, string | number> = {}
        for (const property of element.properties) {
          if (!ts.isPropertyAssignment(property) || !ts.isIdentifier(property.name)) continue
          const value = property.initializer
          if (ts.isStringLiteralLike(value)) record[property.name.text] = value.text
          else if (ts.isNumericLiteral(value)) record[property.name.text] = Number(value.text)
        }
        return [record]
      })
    }
    ts.forEachChild(node, visit)
  }
  visit(root)
  return result
}

async function pairedItems(enName: string, arName: string, enMap: Record<string, string>, arMap: Record<string, string>, filename = 'components/HomeLegacySections.tsx') {
  const enItems = await readLiteralArray(filename, enName)
  const arItems = await readLiteralArray(filename, arName)
  return enItems.map((en, index) => {
    const ar = arItems[index] || {}
    const item: Record<string, unknown> = {_key: copyKey(JSON.stringify(en), JSON.stringify(ar))}
    for (const [source, target] of Object.entries(enMap)) if (en[source] !== undefined) item[target] = en[source]
    for (const [source, target] of Object.entries(arMap)) if (ar[source] !== undefined) item[target] = ar[source]
    if (typeof en.target === 'number') item.value = String(en.target)
    if (typeof en.suffix === 'string') item.suffix = en.suffix
    return item
  })
}

for (const root of ['app', 'components']) {
  for (const filename of await sourceFiles(root)) {
    const relative = filename.replaceAll('\\', '/')
    const source = await readFile(filename, 'utf8')
    const sourceFile = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    let documentId = 'siteSettings'
    if (homeSources.has(relative)) documentId = 'homePage'
    if (aboutSources.has(relative)) documentId = 'aboutPage'
    if (contactSources.has(relative)) documentId = 'contactPage'
    const section = documentId === 'siteSettings' ? 'Global / Shared' : documentId.replace('Page', ' Page')
    function visit(node: ts.Node) {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'cmsText' && node.arguments.length >= 2 && ts.isStringLiteralLike(node.arguments[0]) && ts.isStringLiteralLike(node.arguments[1])) {
        const english = node.arguments[0].text
        const arabic = node.arguments[1].text
        const key = copyKey(english, arabic)
        const entry = {_key: key, key, section, source: relative, english, arabic}
        const entries = copyByDocument.get(documentId) || new Map<string, SeedCopy>()
        if (!entries.has(key)) entries.set(key, entry)
        copyByDocument.set(documentId, entries)
      }
      ts.forEachChild(node, visit)
    }
    visit(sourceFile)
  }
}

const seedDocuments: Array<Record<string, unknown> & {_id: string; _type: string}> = [
  {
    _id: 'siteSettings', _type: 'siteSettings',
    phone: '+971 7 228 2080', whatsapp: '+971 7 228 2080', email: 'info@smilecare.ae',
    clinicNameEn: 'Smile Care Medical Center', clinicNameAr: 'مركز سمايل كير الطبي',
    licenseLabelEn: 'MOHAP LICENSE NO. 5080', licenseLabelAr: 'ترخيص وزارة الصحة رقم 5080',
    licenseNumber: '5080', foundedYear: 2007,
    footerCopyright: 'SMILE CARE MEDICAL CENTER',
    developerName: '7Z Magic', developerUrl: 'https://7z-magic.com',
    addressEn: 'Hamad Tower, 14B St, Mezzanine Floor, Al Nakheel, Ras Al Khaimah, UAE',
    addressAr: 'برج حمد، شارع 14B، الطابق الميزانين، النخيل، رأس الخيمة، الإمارات',
    workingHoursEn: 'Saturday – Friday · 09:00 AM – 09:00 PM',
    workingHoursAr: 'السبت – الجمعة · 09:00 صباحاً – 09:00 مساءً',
    headerNavEn: ['Home', 'Services', 'Doctors', 'About', 'Journal', 'Contact'],
    headerNavAr: ['الرئيسية', 'الخدمات', 'الأطباء', 'من نحن', 'المدونة', 'تواصل معنا'],
    headerCtaEn: 'Book appointment', headerCtaAr: 'احجز موعداً',
    footerNavEn: ['Explore', 'About', 'Doctors', 'Services', 'Journal', 'FAQs', 'Clinic gallery', 'Events', 'Privacy policy', 'Contact'],
    footerNavAr: ['استكشف', 'من نحن', 'الأطباء', 'الخدمات', 'المدونة', 'الأسئلة الشائعة', 'معرض العيادة', 'الفعاليات', 'سياسة الخصوصية', 'تواصل معنا'],
    footerCtaEn: 'Request appointment', footerCtaAr: 'طلب موعد',
    seoTitleEn: 'Dental & Medical Center in Ras Al Khaimah | Smile Care',
    seoTitleAr: 'مركز سمايل كير الطبي | عيادة أسنان في رأس الخيمة',
    seoDescriptionEn: 'Visit Smile Care Medical Center in Ras Al Khaimah for dental, dermatology, aesthetic, laser and laboratory services. MOHAP facility 5080. Request an appointment.',
    seoDescriptionAr: 'زوروا مركز سمايل كير الطبي في رأس الخيمة لخدمات الأسنان والجلدية والتجميل والليزر والمختبر. رقم ترخيص وزارة الصحة 5080. اطلبوا موعداً.',
  },
  {
    _id: 'homePage', _type: 'homePage',
    eyebrowEn: 'SMILE CARE MEDICAL CENTER · RAS AL KHAIMAH', eyebrowAr: 'مركز سمايل كير الطبي · رأس الخيمة',
    headlineEn: 'Medical care that feels calmer, refined and more personal.', headlineAr: 'رعاية طبية أهدأ، أرقى، وأكثر قرباً من المريض.',
    subheadlineEn: 'Dentistry, dermatology, aesthetics, laser and laboratory care come together in one multidisciplinary experience designed around comfort and trust.',
    subheadlineAr: 'يجمع سمايل كير طب الأسنان والجلدية والتجميل والليزر والمختبر ضمن تجربة طبية متعددة التخصصات صُممت حول الراحة والثقة.',
    primaryCtaEn: 'Book appointment', primaryCtaAr: 'احجز موعداً',
    secondaryCtaEn: 'Meet our doctors', secondaryCtaAr: 'تعرّف على أطبائنا',
    seoTitleEn: 'Dental & Medical Center in Ras Al Khaimah | Smile Care',
    seoTitleAr: 'مركز سمايل كير الطبي | عيادة أسنان في رأس الخيمة',
    seoDescriptionEn: 'Visit Smile Care Medical Center in Ras Al Khaimah for dental, dermatology, aesthetic, laser and laboratory services. MOHAP facility 5080. Request an appointment.',
    seoDescriptionAr: 'زوروا مركز سمايل كير الطبي في رأس الخيمة لخدمات الأسنان والجلدية والتجميل والليزر والمختبر. رقم ترخيص وزارة الصحة 5080. اطلبوا موعداً.',
  },
  {
    _id: 'aboutPage', _type: 'aboutPage',
    eyebrowEn: 'ABOUT SMILE CARE', eyebrowAr: 'من نحن',
    headlineEn: 'From one dental chair to a multidisciplinary medical center.', headlineAr: 'من كرسي أسنان واحد إلى مركز طبي متعدد التخصصات.',
    subheadlineEn: 'Smile Care began on 22 May 2007 and grew while preserving one founding idea: medical care should feel comfortable, clear and personal.',
    subheadlineAr: 'بدأ سمايل كير في 22 مايو 2007 ونما مع الحفاظ على الفكرة الأساسية: الرعاية الطبية يجب أن تكون مريحة، واضحة وشخصية.',
    seoTitleEn: 'About Smile Care Medical Center | Ras Al Khaimah',
    seoTitleAr: 'عن مركز سمايل كير الطبي | رأس الخيمة',
    seoDescriptionEn: 'Learn about Smile Care Medical Center, founded in Ras Al Khaimah in 2007, and its multidisciplinary dental, dermatology and aesthetic care.',
    seoDescriptionAr: 'تعرّفوا إلى مركز سمايل كير الطبي الذي تأسس في رأس الخيمة عام 2007 ويقدم رعاية متعددة التخصصات في الأسنان والجلدية والتجميل.',
  },
  {
    _id: 'contactPage', _type: 'contactPage',
    eyebrowEn: 'CONTACT', eyebrowAr: 'تواصل معنا', headlineEn: 'Start with a conversation.', headlineAr: 'ابدأ بمحادثة.',
    subheadlineEn: 'Call, message the team on WhatsApp, or send an appointment request below.',
    subheadlineAr: 'اتصل بنا أو راسل الفريق عبر واتساب أو أرسل طلب موعد من النموذج أدناه.',
    formHeadingEn: 'Tell us what you need.', formHeadingAr: 'أخبرنا بما تحتاجه.',
    formLabelsEn: ['Name', 'First & last name', 'Phone', '+971', 'Service', 'Preferred follow-up method'],
    formLabelsAr: ['الاسم', 'الاسم الأول واسم العائلة', 'رقم الهاتف', '+971', 'الخدمة', 'وسيلة المتابعة المفضلة'],
    inquiryOptionsEn: ['WhatsApp text', 'Phone call'], inquiryOptionsAr: ['رسالة واتساب', 'مكالمة هاتفية'],
    seoTitleEn: 'Contact Smile Care Medical Center | Ras Al Khaimah',
    seoTitleAr: 'تواصلوا مع مركز سمايل كير الطبي | رأس الخيمة',
    seoDescriptionEn: 'Contact Smile Care Medical Center in Al Nakheel, Ras Al Khaimah. Call, message us on WhatsApp or request an appointment online.',
    seoDescriptionAr: 'تواصلوا مع مركز سمايل كير الطبي في النخيل، رأس الخيمة. اتصلوا بنا أو راسلونا عبر واتساب أو اطلبوا موعداً عبر الموقع.',
  },
]

const homeDocument = seedDocuments.find((item) => item._id === 'homePage')!
homeDocument.standOutItems = await pairedItems('standOutEn', 'standOutAr', {title:'titleEn',body:'descriptionEn'}, {title:'titleAr',body:'descriptionAr'})
homeDocument.faqItems = await pairedItems('faqEn', 'faqAr', {q:'titleEn',a:'descriptionEn'}, {q:'titleAr',a:'descriptionAr'})
homeDocument.testimonials = await pairedItems('reviewsEn', 'reviewsAr', {name:'labelEn',quote:'descriptionEn'}, {name:'labelAr',quote:'descriptionAr'})
homeDocument.carePillars = await pairedItems('carePillarsEn', 'carePillarsAr', {title:'titleEn',body:'descriptionEn'}, {title:'titleAr',body:'descriptionAr'})
homeDocument.discountPartners = (await readLiteralArray('components/HomeLegacySections.tsx', 'discountPartners')).map((item) => ({_key:copyKey(String(item.name),String(item.src)),labelEn:item.name,labelAr:item.name}))
homeDocument.statsItems = await readLiteralArray('components/ClinicNumbers.tsx', 'stats').then((items) => items.map((item) => ({_key:copyKey(String(item.labelEn),String(item.labelAr)),value:String(item.target),suffix:item.suffix,labelEn:item.labelEn,labelAr:item.labelAr})))
const aboutDocument = seedDocuments.find((item) => item._id === 'aboutPage')!
aboutDocument.statsItems = homeDocument.statsItems

for (const [documentId, entries] of copyByDocument) {
  const document = seedDocuments.find((item) => item._id === documentId)
  if (document) document.copyEntries = [...entries.values()]
}

async function seedMissingFields(document: (typeof seedDocuments)[number]) {
  const current = await client.getDocument<Record<string, unknown>>(document._id)
  if (!current) {
    await client.createIfNotExists(document as Parameters<typeof client.createIfNotExists>[0])
    return
  }

  const fields: Record<string, unknown> = {}
  const mergeMissing = (existing: unknown, incoming: unknown): unknown => {
    if (existing === undefined || existing === null || existing === '') return incoming
    if (Array.isArray(incoming)) {
      const current = Array.isArray(existing) ? existing : []
      return incoming.map((value, index) => mergeMissing(current[index], value)).concat(current.slice(incoming.length))
    }
    if (incoming && typeof incoming === 'object' && !Array.isArray(incoming)) {
      const current = existing && typeof existing === 'object' && !Array.isArray(existing) ? existing as Record<string, unknown> : {}
      const result = {...current}
      for (const [key, value] of Object.entries(incoming as Record<string, unknown>)) result[key] = mergeMissing(current[key], value)
      return result
    }
    return existing
  }
  for (const [name, value] of Object.entries(document)) {
    if (name === '_id' || name === '_type') continue
    const existing = current[name]
    const mergedValue = mergeMissing(existing, value)
    if (JSON.stringify(mergedValue) !== JSON.stringify(existing)) fields[name] = mergedValue
  }
  const incoming = Array.isArray(document.copyEntries) ? document.copyEntries as SeedCopy[] : []
  const existingEntries = Array.isArray(current.copyEntries) ? current.copyEntries as SeedCopy[] : []
  const existingByKey = new Map(existingEntries.map((entry) => [entry.key, entry]))
  const merged = existingEntries.map((entry) => {
    const fallback = incoming.find((candidate) => candidate.key === entry.key)
    if (!fallback) return entry
    return {...entry, english: entry.english || fallback.english, arabic: entry.arabic || fallback.arabic, source: entry.source || fallback.source, section: entry.section || fallback.section}
  })
  for (const entry of incoming) if (!existingByKey.has(entry.key)) merged.push(entry)
  if (incoming.length) fields.copyEntries = merged
  if (Object.keys(fields).length) await client.patch(document._id).set(fields).commit()
}

await Promise.all(seedDocuments.map(seedMissingFields))
console.log(`Seeded verified singleton values and ${[...copyByDocument.values()].reduce((sum, entries) => sum + entries.size, 0)} bilingual copy pairs. Existing non-empty fields and copy values were preserved.`)
