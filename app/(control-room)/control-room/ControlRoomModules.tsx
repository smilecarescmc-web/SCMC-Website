'use client'

import {useMemo, useState, type ReactNode} from 'react'
import {AnimatePresence, motion} from 'framer-motion'
import {Activity, ArrowRight, BadgeCheck, CalendarCheck2, Check, FileText, ImagePlus, Search, ShieldCheck, Stethoscope, X} from 'lucide-react'
import {createCatalogItem, saveCatalogItem, saveSingleton, updateBooking} from './actions'
import type {ControlRoomArticle, ControlRoomBooking, ControlRoomDoctor, ControlRoomService} from '@/sanity/lib/control-room'
import styles from './control-room.module.css'

const formatCount = (value: number) => new Intl.NumberFormat('en').format(value)

export function PageHeading({eyebrow, title, description, action}: {eyebrow: string; title: string; description: string; action?: ReactNode}) {
  return <div className={styles.pageHeading}><div><span className={styles.eyebrow}>{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

export function OverviewDashboard({data, access}: {data: {doctors: number; services: number; articles: number; bookings: number; connected: boolean}; access?: string}) {
  const metrics = [
    {label: 'Total Doctors', value: data.doctors, href: '/control-room/doctors', icon: Stethoscope, tone: 'mint'},
    {label: 'Medical Services', value: data.services, href: '/control-room/services', icon: Activity, tone: 'blue'},
    {label: 'Articles & Offers', value: data.articles, href: '/control-room/articles', icon: FileText, tone: 'gold'},
    {label: 'Patient Bookings', value: data.bookings, href: '/control-room/bookings', icon: CalendarCheck2, tone: 'rose'},
  ]
  return <>
    {access === 'invalid' && <div className={styles.errorNotice} role="alert">That access key was not accepted. Please check it and try again.</div>}
    {access === 'unavailable' && <div className={styles.errorNotice} role="alert">Set both server environment keys before signing in to the Control Room.</div>}
    <section className={styles.welcomeHero}>
      <div><span className={styles.eyebrow}>SMILE CARE MEDICAL CENTER <span className={styles.liveDot} /></span><h1>Your clinic, at a glance.</h1><p>A considered workspace for patient bookings, clinical content, and growth settings.</p></div>
      <div className={styles.heroSignature}><span>CONTROL ROOM</span><strong>SC<span>·</span>MC</strong><small>RAS AL KHAIMAH · UAE</small></div>
    </section>
    <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>LIVE CONTENT</span><h2>Clinic overview</h2></div><span className={`${styles.connectionBadge} ${data.connected ? styles.connected : styles.disconnected}`}><span />{data.connected ? 'Synced with Sanity' : 'Sanity preview unavailable'}</span></div>
    <section className={styles.metricGrid} aria-label="Live Sanity content totals">
      {metrics.map(({label, value, href, icon: Icon, tone}, index) => <motion.a key={label} href={href} className={`${styles.metricCard} ${styles[tone]}`} initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} transition={{duration: .22, delay: index * .045}} whileHover={{y: -3}}>
        <span className={styles.metricIcon}><Icon size={19} /></span><span className={styles.metricLabel}>{label}</span><strong>{formatCount(value)}</strong><span className={styles.metricLink}>Open section <ArrowRight size={14} /></span>
      </motion.a>)}
    </section>
    <section className={styles.actionsPanel}>
      <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>QUICK ACTIONS</span><h2>Move work forward</h2></div></div>
      <div className={styles.actionGrid}>
        <a href="/control-room/doctors#new" className={styles.quickAction}><span>+</span><div><strong>New Doctor</strong><small>Create a directory profile</small></div><ArrowRight size={16} /></a>
        <a href="/control-room/services#new" className={styles.quickAction}><span>+</span><div><strong>New Service</strong><small>Add a treatment or department</small></div><ArrowRight size={16} /></a>
        <a href="/control-room/articles#new" className={styles.quickAction}><span>+</span><div><strong>New Article</strong><small>Start an article or offer</small></div><ArrowRight size={16} /></a>
        <a href="/control-room/settings?tab=marketing" className={styles.quickAction}><span className={styles.quickIcon}><BadgeCheck size={16} /></span><div><strong>Marketing Settings</strong><small>Tracking IDs and inquiries</small></div><ArrowRight size={16} /></a>
        <a href="/control-room/bookings" className={styles.quickAction}><span className={styles.quickIcon}><CalendarCheck2 size={16} /></span><div><strong>Patient Bookings</strong><small>Review the appointment pipeline</small></div><ArrowRight size={16} /></a>
      </div>
    </section>
  </>
}

type CatalogItem = ControlRoomDoctor & ControlRoomService & ControlRoomArticle & {isActive?: boolean}
type CatalogKind = 'doctor' | 'service' | 'post'

const entityText = (value = '') => value.replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
const catalogLabels: Record<CatalogKind, {title: string; titleAr: string; detail: string; detailAr: string; image: string; fallback: string}> = {
  doctor: {title: 'nameEn', titleAr: 'nameAr', detail: 'specialtyEn', detailAr: 'specialtyAr', image: 'image', fallback: 'Doctor portrait'},
  service: {title: 'titleEn', titleAr: 'titleAr', detail: 'descriptionEn', detailAr: 'descriptionAr', image: 'image', fallback: 'Service image'},
  post: {title: 'titleEn', titleAr: 'titleAr', detail: 'excerptEn', detailAr: 'categories', image: 'featuredImage', fallback: 'Article image'},
}

export function CatalogWorkspace({kind, items, canEdit}: {kind: CatalogKind; items: CatalogItem[]; canEdit: boolean}) {
  const [active, setActive] = useState<CatalogItem | null>(null)
  const [search, setSearch] = useState('')
  const labels = catalogLabels[kind]
  const filtered = useMemo(() => items.filter((item) => `${item[labels.title as keyof CatalogItem] || ''} ${item[labels.titleAr as keyof CatalogItem] || ''} ${item[labels.detail as keyof CatalogItem] || ''}`.toLowerCase().includes(search.toLowerCase())), [items, labels, search])
  const names = kind === 'doctor' ? ['nameEn', 'nameAr', 'specialtyEn', 'specialtyAr', 'displayOrder', 'isActive'] : kind === 'service' ? ['titleEn', 'titleAr', 'descriptionEn', 'descriptionAr', 'displayOrder', 'isActive'] : ['titleEn', 'titleAr', 'excerptEn', 'categories', 'categoriesAr', 'date', 'isActive']
  const fieldTitle: Record<string, string> = {nameEn: 'Doctor name · English', nameAr: 'اسم الطبيب · العربية', specialtyEn: 'Specialty · English', specialtyAr: 'التخصص · العربية', titleEn: 'Title · English', titleAr: 'العنوان · العربية', descriptionEn: 'Description · English', descriptionAr: 'الوصف · العربية', displayOrder: 'Display order', excerptEn: 'Excerpt · English', categories: 'Categories · English, comma separated', categoriesAr: 'التصنيفات · العربية، مفصولة بفواصل', date: 'Publish date', isActive: 'Publication status'}
  const valueOf = (item: CatalogItem, name: string) => {
    const value = item[name as keyof CatalogItem]
    if (Array.isArray(value)) return value.join(', ')
    if (name === 'date' && typeof value === 'string') return new Date(value).toISOString().slice(0, 16)
    if (name === 'isActive') return value === false ? 'false' : 'true'
    return value == null ? '' : String(value)
  }
  return <>
    <div className={styles.catalogToolbar}>
      <label className={styles.searchBox}><Search size={17} /><input aria-label={`Search ${kind === 'post' ? 'articles and offers' : kind + 's'}`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or title" /></label>
      <form id="new" action={createCatalogItem}><input type="hidden" name="kind" value={kind} /><button className={styles.primaryButton} type="submit" disabled={!canEdit}>+ New {kind === 'doctor' ? 'Doctor' : kind === 'service' ? 'Service' : 'Article'}</button></form>
    </div>
    {filtered.length === 0 ? <div className={styles.emptyState}><span className={styles.emptyIcon}><Search size={21} /></span><h2>{items.length ? 'No matching content' : 'Nothing here yet'}</h2><p>{items.length ? 'Try another search term.' : `Sanity has no ${kind === 'post' ? 'articles' : kind + 's'} to show. Create the first item when editing is enabled.`}</p></div> :
      <div className={styles.catalogGrid}>{filtered.map((item, index) => {
        const title = String(item[labels.title as keyof CatalogItem] || (kind === 'doctor' ? 'Unnamed doctor' : kind === 'service' ? 'Untitled service' : 'Untitled article'))
        const titleAr = String(item[labels.titleAr as keyof CatalogItem] || '')
        const detailRaw = item[labels.detail as keyof CatalogItem]
        const detail = Array.isArray(detailRaw) ? detailRaw[0] : String(detailRaw || '')
        const image = String(item[labels.image as keyof CatalogItem] || '')
        return <motion.button type="button" key={item._id} className={styles.catalogCard} onClick={() => setActive(item)} initial={{opacity: 0, y: 12}} animate={{opacity: 1, y: 0}} transition={{duration: .2, delay: Math.min(index * .025, .2)}} whileHover={{y: -3}}>
          {image ? <img className={styles.catalogImage} src={image} alt={title} loading="lazy" /> : <div className={styles.imagePlaceholder}><ImagePlus size={24} /><span>{labels.fallback}</span></div>}
          <span className={styles.catalogContent}><span className={styles.catalogTitleRow}><strong>{entityText(title)}</strong><span className={styles.orderBadge}>#{item.displayOrder ?? index + 1}</span></span>{titleAr && <span className={styles.arabicTitle} dir="rtl">{entityText(titleAr)}</span>}<span className={styles.catalogDetail}>{entityText(detail)}</span>{kind === 'post' && item.date && <span className={styles.dateLabel}>{new Date(item.date).toLocaleDateString('en-GB')}</span>}</span>
        </motion.button>
      })}</div>}
    <AnimatePresence>
      {active && <motion.div className={styles.drawerBackdrop} initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} onMouseDown={(event) => {if (event.target === event.currentTarget) setActive(null)}}>
        <motion.aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="catalog-drawer-title" initial={{x: 30, opacity: 0}} animate={{x: 0, opacity: 1}} exit={{x: 30, opacity: 0}} transition={{duration: .2}}>
          <div className={styles.drawerHeader}><div><span className={styles.eyebrow}>{canEdit ? 'CONTENT EDITOR' : 'CONTENT PREVIEW'}</span><h2 id="catalog-drawer-title">{String(active[labels.title as keyof CatalogItem] || 'Content item')}</h2></div><button type="button" className={styles.iconButton} onClick={() => setActive(null)} aria-label="Close editor"><X size={18} /></button></div>
          <form action={saveCatalogItem} className={styles.drawerForm}>
            <input type="hidden" name="kind" value={kind} /><input type="hidden" name="documentId" value={active._id} />
            {names.map((name) => <label key={name} className={styles.field}><span>{fieldTitle[name]}</span>{name === 'isActive' ? <select name={name} defaultValue={valueOf(active, name)} disabled={!canEdit}><option value="true">Published</option><option value="false">Draft</option></select> : name === 'descriptionEn' || name === 'descriptionAr' || name === 'excerptEn' ? <textarea name={name} defaultValue={valueOf(active, name)} rows={4} dir={name.endsWith('Ar') ? 'rtl' : 'ltr'} disabled={!canEdit} /> : <input name={name} type={name === 'date' ? 'datetime-local' : 'text'} inputMode={name === 'displayOrder' ? 'numeric' : undefined} defaultValue={valueOf(active, name)} dir={name.endsWith('Ar') ? 'rtl' : 'ltr'} disabled={!canEdit} />}</label>)}
            <label className={styles.field}><span>{kind === 'post' ? 'Replace featured image' : 'Replace image'}</span><input type="file" name={kind === 'post' ? 'featuredImage' : 'image'} accept="image/jpeg,image/png,image/webp,image/avif" disabled={!canEdit} /></label>
            <p className={styles.helpText}>Images are uploaded securely to Sanity. Existing images remain unchanged when no replacement is selected.</p>
            <div className={styles.drawerFooter}><button type="button" className={styles.secondaryButton} onClick={() => setActive(null)}>Close</button><button className={styles.primaryButton} type="submit" disabled={!canEdit}>Save changes</button></div>
          </form>
        </motion.aside>
      </motion.div>}
    </AnimatePresence>
  </>
}

const bookingStatuses = ['All', 'New', 'Contacted', 'Confirmed', 'Completed'] as const

export function BookingsWorkspace({bookings, canEdit, filter = 'All'}: {bookings: ControlRoomBooking[]; canEdit: boolean; filter?: string}) {
  const filtered = filter === 'All' ? bookings : bookings.filter((booking) => (booking.status || 'New') === filter)
  return <>
    <div className={styles.filterPills}>{bookingStatuses.map((status) => <a className={`${styles.filterPill} ${filter === status ? styles.filterSelected : ''}`} key={status} href={status === 'All' ? '/control-room/bookings' : `/control-room/bookings?status=${status}`} aria-current={filter === status ? 'page' : undefined}>{status}<span>{status === 'All' ? bookings.length : bookings.filter((item) => (item.status || 'New') === status).length}</span></a>)}</div>
    {filtered.length === 0 ? <div className={styles.emptyState}><span className={styles.emptyIcon}><CalendarCheck2 size={22} /></span><h2>{bookings.length ? `No ${filter.toLowerCase()} bookings` : 'Your booking pipeline is clear'}</h2><p>{bookings.length ? 'There are no appointments in this status right now.' : 'New patient appointment requests will appear here as soon as they are received.'}</p></div> :
      <div className={styles.bookingList}>{filtered.map((booking) => <article key={booking._id} className={styles.bookingCard}>
        <div className={styles.patientIdentity}><span className={styles.patientAvatar}>{(booking.patientName || 'P').trim().slice(0, 1).toUpperCase()}</span><div><strong>{booking.patientName || 'Patient'}</strong><span>{booking.referenceId || 'Booking request'}</span></div></div>
        <div className={styles.bookingDetails}><span>{booking.phoneNumber || 'No phone provided'}</span><strong>{booking.departmentOrService || 'Appointment inquiry'}</strong><span>{booking.preferredDoctor ? `Dr. ${booking.preferredDoctor}` : booking.preferredContactMethod || 'Contact preference unavailable'}</span></div>
        <div className={styles.bookingDate}><span>{booking.submittedAt ? new Date(booking.submittedAt).toLocaleString('en-GB', {dateStyle: 'medium', timeStyle: 'short'}) : 'Date unavailable'}</span>{booking.preferredDateTime && <small>Requested {new Date(booking.preferredDateTime).toLocaleDateString('en-GB')}</small>}</div>
        <form action={updateBooking} className={styles.bookingUpdate}><input type="hidden" name="documentId" value={booking._id} /><label className={styles.srOnly} htmlFor={`booking-status-${booking._id}`}>Booking status for {booking.patientName}</label><select id={`booking-status-${booking._id}`} name="status" defaultValue={booking.status || 'New'} disabled={!canEdit}>{['New','Contacted','Confirmed','Completed','Cancelled'].map((value) => <option key={value}>{value}</option>)}</select><label className={styles.srOnly} htmlFor={`booking-notes-${booking._id}`}>Staff notes</label><textarea id={`booking-notes-${booking._id}`} name="staffNotes" defaultValue={booking.staffNotes || ''} placeholder="Staff notes" disabled={!canEdit} /><button type="submit" disabled={!canEdit} aria-label={`Update ${booking.patientName} booking`}><Check size={15} />Update</button></form>
      </article>)}</div>}
  </>
}

type FieldSpec = {name: string; label: string; multiline?: boolean; image?: boolean}
function SingletonField({field, value, disabled}: {field: FieldSpec; value: unknown; disabled: boolean}) {
  const initial = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  return <label className={`${styles.field} ${field.image ? styles.fullField : ''}`}><span>{field.label}</span>{field.image ? <><input type="file" name={field.name} accept="image/jpeg,image/png,image/webp,image/avif" disabled={disabled} /><small>Current image remains in place unless a replacement is selected.</small></> : field.multiline ? <textarea name={field.name} defaultValue={initial} rows={4} dir={field.name.endsWith('Ar') ? 'rtl' : 'ltr'} disabled={disabled} /> : <input name={field.name} defaultValue={initial} dir={field.name.endsWith('Ar') ? 'rtl' : 'ltr'} disabled={disabled} />}</label>
}

export function SingletonEditor({id, document, canEdit, saved = false}: {id: 'homePage' | 'aboutPage' | 'contactPage'; document: Record<string, unknown> | null; canEdit: boolean; saved?: boolean}) {
  const configs: Record<typeof id, {en: FieldSpec[]; ar: FieldSpec[]; extra: FieldSpec[]}> = {
    homePage: {en: [{name: 'eyebrowEn', label: 'Eyebrow · English'}, {name: 'headlineEn', label: 'Headline · English', multiline: true}, {name: 'subheadlineEn', label: 'Subheadline · English', multiline: true}, {name: 'primaryCtaEn', label: 'Primary CTA · English'}, {name: 'secondaryCtaEn', label: 'Secondary CTA · English'}], ar: [{name: 'eyebrowAr', label: 'العنوان التمهيدي · العربية'}, {name: 'headlineAr', label: 'العنوان الرئيسي · العربية', multiline: true}, {name: 'subheadlineAr', label: 'العنوان الفرعي · العربية', multiline: true}, {name: 'primaryCtaAr', label: 'الإجراء الرئيسي · العربية'}, {name: 'secondaryCtaAr', label: 'الإجراء الثانوي · العربية'}], extra: [{name: 'heroImage', label: 'Hero image', image: true}]},
    aboutPage: {en: [{name: 'eyebrowEn', label: 'Eyebrow · English'}, {name: 'headlineEn', label: 'Headline · English', multiline: true}, {name: 'subheadlineEn', label: 'Subheadline · English', multiline: true}, {name: 'storyEn', label: 'Clinic story · English', multiline: true}, {name: 'missionEn', label: 'Mission · English', multiline: true}, {name: 'visionEn', label: 'Vision · English', multiline: true}], ar: [{name: 'eyebrowAr', label: 'العنوان التمهيدي · العربية'}, {name: 'headlineAr', label: 'العنوان الرئيسي · العربية', multiline: true}, {name: 'subheadlineAr', label: 'العنوان الفرعي · العربية', multiline: true}, {name: 'storyAr', label: 'قصة العيادة · العربية', multiline: true}, {name: 'missionAr', label: 'رسالتنا · العربية', multiline: true}, {name: 'visionAr', label: 'رؤيتنا · العربية', multiline: true}], extra: [{name: 'heroImage', label: 'Hero image', image: true}]},
    contactPage: {en: [{name: 'eyebrowEn', label: 'Eyebrow · English'}, {name: 'headlineEn', label: 'Headline · English', multiline: true}, {name: 'subheadlineEn', label: 'Subheadline · English', multiline: true}, {name: 'formHeadingEn', label: 'Form heading · English'}], ar: [{name: 'eyebrowAr', label: 'العنوان التمهيدي · العربية'}, {name: 'headlineAr', label: 'العنوان الرئيسي · العربية', multiline: true}, {name: 'subheadlineAr', label: 'العنوان الفرعي · العربية', multiline: true}, {name: 'formHeadingAr', label: 'عنوان النموذج · العربية'}], extra: [{name: 'contactImage', label: 'Contact page image', image: true}]},
  }
  const fields = configs[id]
  return <>
    {!document && <div className={styles.emptyState}><span className={styles.emptyIcon}><FileText size={22} /></span><h2>Page content is not available</h2><p>The singleton could not be loaded from Sanity. Check dataset access and try refreshing.</p></div>}
    {document && <form action={saveSingleton} className={styles.editorForm}><input type="hidden" name="documentId" value={id} />
      {saved && <div className={styles.successNotice} role="status"><Check size={16} /> Page changes were saved.</div>}
      <div className={styles.languageColumns}>
        <fieldset className={styles.languageFieldset}><legend><span className={styles.languageBadge}>EN</span> English <small>Left to right</small></legend>{fields.en.map((field) => <SingletonField key={field.name} field={field} value={document[field.name]} disabled={!canEdit} />)}</fieldset>
        <fieldset className={`${styles.languageFieldset} ${styles.rtlFieldset}`}><legend><span className={`${styles.languageBadge} ${styles.arBadge}`}>AR</span> العربية <small>Right to left</small></legend>{fields.ar.map((field) => <SingletonField key={field.name} field={field} value={document[field.name]} disabled={!canEdit} />)}</fieldset>
      </div>
      <div className={styles.mediaFields}>{fields.extra.map((field) => <SingletonField key={field.name} field={field} value={document[field.name]} disabled={!canEdit} />)}</div>
      <div className={styles.formActions}><span>{canEdit ? 'Changes publish directly to the Sanity dataset.' : 'Sign in with the configured access key to publish changes.'}</span><button type="submit" className={styles.primaryButton} disabled={!canEdit}>Save &amp; Publish</button></div>
    </form>}
  </>
}

const settingsTabs = [{id: 'clinic', label: 'Clinic Info'}, {id: 'content', label: 'EN / AR Content'}, {id: 'marketing', label: 'Marketing & Tracking'}]
const settingsFields: Record<string, FieldSpec[]> = {
  clinic: [{name: 'phone', label: 'Clinic phone'}, {name: 'whatsapp', label: 'WhatsApp booking number'}, {name: 'email', label: 'Official inquiry email'}, {name: 'addressEn', label: 'Clinic address · English'}, {name: 'addressAr', label: 'عنوان العيادة · العربية'}, {name: 'workingHoursEn', label: 'Working hours · English'}, {name: 'workingHoursAr', label: 'ساعات العمل · العربية'}, {name: 'googleMapsUrl', label: 'Google Maps URL'}],
  content: [{name: 'clinicNameEn', label: 'Clinic name · English'}, {name: 'clinicNameAr', label: 'اسم المركز · العربية'}, {name: 'headerCtaEn', label: 'Header CTA · English'}, {name: 'headerCtaAr', label: 'زر الترويسة · العربية'}, {name: 'footerCtaEn', label: 'Footer CTA · English'}, {name: 'footerCtaAr', label: 'زر التذييل · العربية'}, {name: 'seoTitleEn', label: 'Default SEO title · English'}, {name: 'seoTitleAr', label: 'عنوان SEO · العربية'}, {name: 'seoDescriptionEn', label: 'Default SEO description · English', multiline: true}, {name: 'seoDescriptionAr', label: 'وصف SEO · العربية', multiline: true}],
  marketing: [{name: 'gtmId', label: 'Google Tag Manager ID'}, {name: 'ga4Id', label: 'Google Analytics 4 ID'}, {name: 'googleAdsConversionId', label: 'Google Ads Conversion ID'}, {name: 'googleAdsConversionLabel', label: 'Google Ads Conversion Label'}, {name: 'metaPixelId', label: 'Meta Pixel ID'}, {name: 'email', label: 'Official clinic inquiry email'}, {name: 'whatsapp', label: 'WhatsApp booking number'}],
}

export function SettingsEditor({document, canEdit, tab = 'clinic', saved = false}: {document: Record<string, unknown> | null; canEdit: boolean; tab?: string; saved?: boolean}) {
  const selected = settingsTabs.some((item) => item.id === tab) ? tab : 'clinic'
  return <>
    <div className={styles.tabList} role="tablist" aria-label="Site settings sections">{settingsTabs.map((item) => <a role="tab" aria-selected={selected === item.id} className={`${styles.tab} ${selected === item.id ? styles.tabSelected : ''}`} key={item.id} href={`/control-room/settings?tab=${item.id}`}>{item.label}</a>)}</div>
    {selected === 'marketing' && <div className={styles.infoNote}><ShieldCheck size={17} /><span>Update tracking IDs here when campaign platforms change. Enter IDs only, never tracking script code. Helpers in the Sanity schema include English and Arabic instructions.</span></div>}
    {!document ? <div className={styles.emptyState}><h2>Site settings are not available</h2><p>Check Sanity dataset access and refresh this page.</p></div> : <form action={saveSingleton} className={styles.settingsForm}><input type="hidden" name="documentId" value="siteSettings" />{saved && <div className={styles.successNotice} role="status"><Check size={16} /> Settings were saved.</div>}
      <div className={styles.settingsFieldGrid}>{settingsFields[selected].map((field) => <SingletonField key={field.name} field={field} value={document[field.name]} disabled={!canEdit} />)}</div>
      <div className={styles.formActions}><span>{canEdit ? 'Changes publish directly to the Sanity dataset.' : 'Sign in with the configured access key to publish changes.'}</span><button type="submit" className={styles.primaryButton} disabled={!canEdit}>Save &amp; Publish</button></div>
    </form>}
  </>
}
