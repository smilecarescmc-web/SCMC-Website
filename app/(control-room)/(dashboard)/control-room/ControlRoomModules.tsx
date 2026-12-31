'use client'

import {Suspense, useActionState, useEffect, useMemo, useState, useTransition, type Dispatch, type ReactNode, type SetStateAction} from 'react'
import {useFormStatus} from 'react-dom'
import {useSearchParams} from 'next/navigation'
import {AnimatePresence, motion} from 'framer-motion'
import {Activity, ArrowRight, BadgeCheck, CalendarCheck2, Check, FileText, ImagePlus, Search, ShieldCheck, Stethoscope, X} from 'lucide-react'
import {createControlRoomUser, deleteCatalogItem, saveCatalogItem, saveSingleton, toggleControlRoomUser, updateBooking, updateControlRoomUserPermissions} from './actions'
import type {ControlRoomArticle, ControlRoomBooking, ControlRoomDoctor, ControlRoomService} from '@/sanity/lib/control-room'
import styles from './control-room.module.css'
import type {ControlRoomRole} from '@/sanity/lib/control-room-auth'
import {ALL_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS, type ControlRoomPermissionKey} from '@/sanity/lib/control-room-permissions'
import {getDepartment} from '@/lib/departments'

const formatCount = (value: number) => new Intl.NumberFormat('en').format(value)

export function PageHeading({eyebrow, title, description, action}: {eyebrow: string; title: string; description: string; action?: ReactNode}) {
  return <div className={styles.pageHeading}><div><span className={styles.eyebrow}>{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

export function OverviewDashboard({data, permissions}: {data: {doctors: number; services: number; articles: number; bookings: number; connected: boolean}; permissions: ControlRoomPermissionKey[]}) {
  const metrics = [
    {label: 'Total Doctors', value: data.doctors, href: '/control-room/doctors', icon: Stethoscope, tone: 'mint', permission: 'doctors'},
    {label: 'Medical Services', value: data.services, href: '/control-room/services', icon: Activity, tone: 'blue', permission: 'services'},
    {label: 'Articles & Offers', value: data.articles, href: '/control-room/articles', icon: FileText, tone: 'gold', permission: 'articles'},
    {label: 'Patient Bookings', value: data.bookings, href: '/control-room/bookings', icon: CalendarCheck2, tone: 'rose', permission: 'bookings'},
  ].filter((item) => permissions.includes(item.permission as ControlRoomPermissionKey))
  const quickActions = [
    {href: '/control-room/doctors#new', title: 'New Doctor', description: 'Create a directory profile', permission: 'doctors'},
    {href: '/control-room/services#new', title: 'New Service', description: 'Add a treatment or department', permission: 'services'},
    {href: '/control-room/articles#new', title: 'New Article', description: 'Start an article or offer', permission: 'articles'},
    {href: '/control-room/settings?tab=marketing', title: 'Marketing Settings', description: 'Tracking IDs and inquiries', permission: 'settings_marketing'},
    {href: '/control-room/bookings', title: 'Patient Bookings', description: 'Review the appointment pipeline', permission: 'bookings'},
    {href: '/control-room/pages', title: 'Pages Manager', description: 'Edit Home, About, and Contact pages', permission: 'pages'},
    {href: '/control-room/settings', title: 'Site Settings', description: 'Manage clinic details', permission: 'settings_clinic'},
  ].filter((action) => permissions.includes(action.permission as ControlRoomPermissionKey))
  return <>
    <section className={styles.welcomeHero}>
      <div><span className={styles.eyebrow}>SMILE CARE MEDICAL CENTER <span className={styles.liveDot} /></span><h1>Your clinic, at a glance.</h1><p>A considered workspace for patient bookings, clinical content, and growth settings.</p></div>
      <div className={styles.heroSignature}><span>CONTROL ROOM</span><strong>SC<span>·</span>MC</strong><small>RAS AL KHAIMAH · UAE</small></div>
    </section>
    <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>LIVE CONTENT</span><h2>Clinic overview</h2></div><span className={`${styles.connectionBadge} ${data.connected ? styles.connected : styles.disconnected}`}><span />{data.connected ? 'Synced with CMS' : 'CMS preview unavailable'}</span></div>
    <section className={styles.metricGrid} aria-label="Live website content totals">
      {metrics.map(({label, value, href, icon: Icon, tone}, index) => <motion.a key={label} href={href} className={`${styles.metricCard} ${styles[tone]}`} initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} transition={{duration: .22, delay: index * .045}} whileHover={{y: -3}}>
        <span className={styles.metricIcon}><Icon size={19} /></span><span className={styles.metricLabel}>{label}</span><strong>{formatCount(value)}</strong><span className={styles.metricLink}>Open section <ArrowRight size={14} /></span>
      </motion.a>)}
    </section>
    <section className={styles.actionsPanel}>
      <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>QUICK ACTIONS</span><h2>Move work forward</h2></div></div>
      <div className={styles.actionGrid}>{quickActions.map((action) => <a key={action.permission} href={action.href} className={styles.quickAction}><span>+</span><div><strong>{action.title}</strong><small>{action.description}</small></div><ArrowRight size={16} /></a>)}</div>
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

function CatalogQueryWatcher({onMutationQuery}: {onMutationQuery: () => void}) {
  const searchParams = useSearchParams()
  const signal = ['created', 'saved', 'updated', 'deleted']
    .map((key) => `${key}=${searchParams.get(key) || ''}`)
    .join('&')
  useEffect(() => {
    if (
      searchParams.get('created') === '1' ||
      searchParams.get('saved') === '1' ||
      searchParams.get('updated') === '1' ||
      searchParams.get('deleted') === '1'
    ) {
      onMutationQuery()
    }
  }, [signal, searchParams, onMutationQuery])
  return null
}

function CatalogEditorFooter({
  canEdit,
  isCreating,
  kindLabel,
  confirmingDelete,
  isDeleting,
  onSetConfirmingDelete,
  onConfirmDelete,
  onClose,
  onPendingChange,
}: {
  canEdit: boolean
  isCreating: boolean
  kindLabel: string
  confirmingDelete: boolean
  isDeleting: boolean
  onSetConfirmingDelete: (value: boolean) => void
  onConfirmDelete: () => void
  onClose: () => void
  onPendingChange: (pending: boolean) => void
}) {
  const {pending: isSaving} = useFormStatus()
  const isBusy = isSaving || isDeleting

  useEffect(() => {
    onPendingChange(isSaving)
  }, [isSaving, onPendingChange])

  return (
    <div className={styles.drawerFooter}>
      <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isBusy}>
        Close
      </button>
      <div className={styles.drawerActions}>
        {canEdit && !isCreating && (
          confirmingDelete ? (
            <div className={styles.inlineConfirmGroup} role="group" aria-label={`Confirm deleting ${kindLabel}`}>
              <span className={styles.inlineConfirmText}>Delete permanently?</span>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => onSetConfirmingDelete(false)}
                disabled={isBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.deleteButtonConfirm}
                onClick={onConfirmDelete}
                disabled={isBusy}
              >
                {isDeleting ? 'Deleting...' : 'Confirm delete'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.deleteButton}
              onClick={() => onSetConfirmingDelete(true)}
              disabled={isBusy}
            >
              Delete
            </button>
          )
        )}
        <button className={styles.primaryButton} type="submit" disabled={!canEdit || isBusy}>
          {isSaving ? (isCreating ? 'Creating...' : 'Saving...') : (isCreating ? `Create ${kindLabel}` : 'Save changes')}
        </button>
      </div>
    </div>
  )
}

export function CatalogWorkspace({kind, items, canEdit}: {kind: CatalogKind; items: CatalogItem[]; canEdit: boolean}) {
  const [active, setActive] = useState<CatalogItem | null>(null)
  const [search, setSearch] = useState('')
  const [seoLang, setSeoLang] = useState<'en' | 'ar'>('en')
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, startDeleteTransition] = useTransition()
  const [modalError, setModalError] = useState('')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const isBusy = isSaving || isDeleting

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const closeModal = () => {
    setActive(null)
    setConfirmingDelete(false)
    setIsSaving(false)
    setModalError('')
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
  }

  const handleMutationQuery = useMemo(() => () => {
    setActive(null)
    setConfirmingDelete(false)
    setIsSaving(false)
    setModalError('')
  }, [])

  const itemsSignature = useMemo(
    () =>
      items
        .map((item) =>
          [
            item._id,
            item.displayOrder ?? '',
            item.isActive === false ? '0' : '1',
            item.nameEn || item.titleEn || '',
            item.nameAr || item.titleAr || '',
            item.descriptionEn || '',
            item.descriptionAr || '',
            item.excerptAr || '',
            item.seo?.metaTitleEn || '',
            item.seo?.metaTitleAr || '',
            item.seo?.primaryKeywordEn || '',
            item.seo?.primaryKeywordAr || '',
          ].join(':'),
        )
        .join('|'),
    [items],
  )
  const [lastItemsSignature, setLastItemsSignature] = useState(itemsSignature)

  useEffect(() => {
    if (itemsSignature !== lastItemsSignature) {
      setLastItemsSignature(itemsSignature)
      setActive(null)
      setConfirmingDelete(false)
      setIsSaving(false)
      setModalError('')
    }
  }, [itemsSignature, lastItemsSignature])

  useEffect(() => {
    if (!active) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBusy) {
        if (confirmingDelete) setConfirmingDelete(false)
        else closeModal()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active, isBusy, confirmingDelete])
  const labels = catalogLabels[kind]
  const filtered = useMemo(() => items.filter((item) => `${item[labels.title as keyof CatalogItem] || ''} ${item[labels.titleAr as keyof CatalogItem] || ''} ${item[labels.detail as keyof CatalogItem] || ''}`.toLowerCase().includes(search.toLowerCase())), [items, labels, search])
  const names = kind === 'doctor' ? ['nameEn', 'nameAr', 'specialtyEn', 'specialtyAr', 'displayOrder', 'isActive'] : kind === 'service' ? ['titleEn', 'titleAr', 'kickerEn', 'kickerAr', 'descriptionEn', 'descriptionAr', 'introEn', 'introAr', 'bulletsEn', 'bulletsAr', 'displayOrder', 'isActive'] : ['titleEn', 'titleAr', 'excerptEn', 'excerptAr', 'categories', 'categoriesAr', 'date', 'isActive']
  const fieldTitle: Record<string, string> = {nameEn: 'Doctor name · English *', nameAr: 'اسم الطبيب · العربية', specialtyEn: 'Specialty · English', specialtyAr: 'التخصص · العربية', titleEn: 'Title · English *', titleAr: 'العنوان · العربية', kickerEn: 'Kicker · English', kickerAr: 'العنوان التمهيدي · العربية', descriptionEn: 'Description · English', descriptionAr: 'الوصف · العربية', introEn: 'Care approach intro · English', introAr: 'مقدمة نهج الرعاية · العربية', bulletsEn: 'Sub-services (one per line) · EN', bulletsAr: 'الخدمات الفرعية (سطر لكل خدمة) · AR', displayOrder: 'Display order', excerptEn: 'Excerpt · English', excerptAr: 'ملخص المقال · العربية', categories: 'Categories · English, comma separated', categoriesAr: 'التصنيفات · العربية، مفصولة بفواصل', date: 'Publish date', isActive: 'Publication status'}
  const fieldPlaceholder: Record<string, string> = {
    nameEn: 'Dr. Full Name', nameAr: 'اسم الطبيب بالعربي', specialtyEn: 'e.g. General Dentist', specialtyAr: 'اكتب التخصص بالعربية...',
    titleEn: kind === 'service' ? 'Service title in English' : 'Enter English article title...', titleAr: kind === 'service' ? 'اسم الخدمة بالعربية' : 'اكتب عنوان المقال بالعربية...',
    kickerEn: 'e.g. Dentistry · Restorative · Aesthetic', kickerAr: 'مثال: طب الأسنان · الترميم · التجميل',
    descriptionEn: 'Enter an English service description...', descriptionAr: 'اكتب وصف الخدمة بالعربية...',
    introEn: 'Enter a short care approach introduction...', introAr: 'اكتب مقدمة قصيرة لنهج الرعاية...',
    bulletsEn: 'One treatment per line...', bulletsAr: 'علاج واحد في كل سطر...',
    excerptEn: 'Enter a short English summary...', excerptAr: 'اكتب ملخصاً قصيراً للمقال بالعربية...',
    categories: 'e.g. DENTAL, DERMATOLOGY', categoriesAr: 'مثال: طب الأسنان، الجلدية', displayOrder: 'e.g. 1',
  }
  const isCreating = active?._id === '__new__'
  const kindLabel = kind === 'doctor' ? 'Doctor' : kind === 'service' ? 'Service' : 'Article'
  const openCreateModal = () => {
    setSeoLang('en')
    setConfirmingDelete(false)
    setModalError('')
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
    setActive({
      _id: '__new__',
      isActive: true,
      displayOrder: items.length + 1,
      ...(kind === 'post' ? {date: new Date().toISOString()} : {}),
    } as CatalogItem)
  }
  const openEditModal = (item: CatalogItem) => {
    setSeoLang('en')
    setConfirmingDelete(false)
    setModalError('')
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
    setActive(item)
  }

  useEffect(() => {
    if (!canEdit) return
    if (window.location.hash === '#new') {
      openCreateModal()
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
    }
    // Run once on mount when redirected from Overview #new quick actions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canEdit])
  const handleConfirmDelete = () => {
    if (!active || active._id === '__new__' || isBusy) return
    const fd = new FormData()
    fd.set('kind', kind)
    fd.set('documentId', active._id)
    setModalError('')
    startDeleteTransition(async () => {
      try {
        await deleteCatalogItem(fd)
        closeModal()
      } catch (error) {
        if (error && typeof error === 'object' && 'digest' in error) throw error
        setModalError(error instanceof Error ? error.message : 'Could not delete this item. Please try again.')
      }
    })
  }
  const valueOf = (item: CatalogItem, name: string) => {
    const value = item[name as keyof CatalogItem]
    if (Array.isArray(value)) return value.join(name === 'bulletsEn' || name === 'bulletsAr' ? '\n' : ', ')
    if (name === 'date' && typeof value === 'string') return new Date(value).toISOString().slice(0, 16)
    if (name === 'isActive') return value === false ? 'false' : 'true'
    return value == null ? '' : String(value)
  }
  return <>
    <Suspense fallback={null}><CatalogQueryWatcher onMutationQuery={handleMutationQuery} /></Suspense>
    <div className={styles.catalogToolbar}>
      <label className={styles.searchBox}><Search size={17} /><input aria-label={`Search ${kind === 'post' ? 'articles and offers' : kind + 's'}`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or title" /></label>
      <button id="new" className={styles.primaryButton} type="button" onClick={openCreateModal} disabled={!canEdit}>+ New {kindLabel}</button>
    </div>
    {filtered.length === 0 ? <div className={styles.emptyState}><span className={styles.emptyIcon}><Search size={21} /></span><h2>{items.length ? 'No matching content' : 'Nothing here yet'}</h2><p>{items.length ? 'Try another search term.' : `No ${kind === 'post' ? 'articles' : kind + 's'} found yet. Create the first item when editing is enabled.`}</p></div> :
      <div className={styles.catalogGrid}>{filtered.map((item, index) => {
        const title = String(item[labels.title as keyof CatalogItem] || (kind === 'doctor' ? 'Unnamed doctor' : kind === 'service' ? 'Untitled service' : 'Untitled article'))
        const titleAr = String(item[labels.titleAr as keyof CatalogItem] || '')
        const detailRaw = item[labels.detail as keyof CatalogItem]
        const detail = Array.isArray(detailRaw) ? detailRaw[0] : String(detailRaw || '')
        const image = String(item[labels.image as keyof CatalogItem] || '')
        return <motion.button type="button" key={item._id} className={styles.catalogCard} onClick={() => openEditModal(item)} initial={{opacity: 0, y: 12}} animate={{opacity: 1, y: 0}} transition={{duration: .2, delay: Math.min(index * .025, .2)}} whileHover={{y: -3}}>
          {image ? <img className={styles.catalogImage} src={image} alt={title} loading="lazy" /> : <div className={styles.imagePlaceholder}><ImagePlus size={24} /><span>{labels.fallback}</span></div>}
          <span className={styles.catalogContent}><span className={styles.catalogTitleRow}><strong>{entityText(title)}</strong><span className={styles.orderBadge}>#{item.displayOrder ?? index + 1}</span></span>{titleAr && <span className={styles.arabicTitle} dir="rtl">{entityText(titleAr)}</span>}<span className={styles.catalogDetail}>{entityText(detail)}</span>{kind === 'post' && item.date && <span className={styles.dateLabel}>{new Date(item.date).toLocaleDateString('en-GB')}</span>}</span>
        </motion.button>
      })}</div>}
    <AnimatePresence>
      {active && <motion.div className={styles.drawerBackdrop} initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} onMouseDown={(event) => {if (event.target === event.currentTarget && !isBusy) closeModal()}}>
        <motion.div className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="catalog-drawer-title" initial={{scale: .96, y: 12, opacity: 0}} animate={{scale: 1, y: 0, opacity: 1}} exit={{scale: .96, y: 12, opacity: 0}} transition={{duration: .18}}>
          <div className={styles.drawerHeader}><div><span className={styles.eyebrow}>{isCreating ? `NEW ${kindLabel.toUpperCase()}` : canEdit ? 'CONTENT EDITOR' : 'CONTENT PREVIEW'}</span><h2 id="catalog-drawer-title">{isCreating ? `Add New ${kindLabel}` : String(active[labels.title as keyof CatalogItem] || 'Content item')}</h2></div><button type="button" className={styles.iconButton} onClick={closeModal} disabled={isBusy} aria-label="Close editor"><X size={18} /></button></div>
          <form
            key={active._id}
            action={saveCatalogItem}
            className={styles.drawerForm}
            onSubmit={(event) => {
              const fd = new FormData(event.currentTarget)
              const primaryField = kind === 'doctor' ? 'nameEn' : 'titleEn'
              const primaryVal = String(fd.get(primaryField) || '').trim()
              if (!primaryVal) {
                event.preventDefault()
                setModalError(
                  kind === 'doctor'
                    ? 'Please enter the doctor name (English) before saving.'
                    : kind === 'service'
                      ? 'Please enter the service title (English) before saving.'
                      : 'Please enter the article title (English) before saving.',
                )
                return
              }
              setModalError('')
            }}
          >
            <div className={styles.drawerBody}>
              <input type="hidden" name="kind" value={kind} /><input type="hidden" name="documentId" value={active._id} />
              {names.map((name) => <label key={name} className={styles.field}><span>{fieldTitle[name]}</span>{name === 'isActive' ? <select name={name} defaultValue={valueOf(active, name)} disabled={!canEdit}><option value="true">Published</option><option value="false">Draft</option></select> : name === 'descriptionEn' || name === 'descriptionAr' || name === 'introEn' || name === 'introAr' || name === 'bulletsEn' || name === 'bulletsAr' || name === 'excerptEn' || name === 'excerptAr' ? <textarea name={name} defaultValue={valueOf(active, name)} placeholder={fieldPlaceholder[name]} rows={name.startsWith('bullets') ? 4 : 3} dir={name.endsWith('Ar') ? 'rtl' : 'ltr'} disabled={!canEdit} /> : <input name={name} type={name === 'date' ? 'datetime-local' : 'text'} inputMode={name === 'displayOrder' ? 'numeric' : undefined} defaultValue={valueOf(active, name)} placeholder={fieldPlaceholder[name]} dir={name.endsWith('Ar') ? 'rtl' : 'ltr'} required={name === 'nameEn' || name === 'titleEn'} disabled={!canEdit} />}</label>)}
              {(kind === 'service' || kind === 'post') && (() => {
                const dept = kind === 'service' ? getDepartment(String(active.key || active.slug || '')) : undefined
                const secondaryEnVal = Array.isArray(active.seo?.secondaryKeywordsEn) ? active.seo.secondaryKeywordsEn.join(', ') : String(active.seo?.secondaryKeywordsEn || '')
                const secondaryArVal = Array.isArray(active.seo?.secondaryKeywordsAr) ? active.seo.secondaryKeywordsAr.join(', ') : String(active.seo?.secondaryKeywordsAr || '')
                return <fieldset className={styles.seoFieldset}>
                  <legend><span className={styles.eyebrow}>SEO &amp; BILINGUAL KEYWORDS</span><small>Updates live /en &amp; /ar metadata</small></legend>
                  <p className={styles.seoFieldHint}>Add as many relevant keywords as needed, separated by commas (Latin , or Arabic ،). Leave empty to use built-in defaults.</p>
                  <div className={styles.seoLangTabs} role="tablist" aria-label="SEO language">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={seoLang === 'en'}
                      className={`${styles.seoLangTab} ${seoLang === 'en' ? styles.seoLangTabActive : ''}`}
                      onClick={() => setSeoLang('en')}
                    >
                      <span className={styles.languageBadge}>EN</span> English
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={seoLang === 'ar'}
                      className={`${styles.seoLangTab} ${seoLang === 'ar' ? styles.seoLangTabActive : ''}`}
                      onClick={() => setSeoLang('ar')}
                    >
                      <span className={`${styles.languageBadge} ${styles.arBadge}`}>AR</span> العربية
                    </button>
                  </div>
                  <div className={styles.seoLangPanel} hidden={seoLang !== 'en'} aria-hidden={seoLang !== 'en'}>
                    <label className={styles.field}><span>SEO Title (EN)</span><input name="seo.metaTitleEn" defaultValue={String(active.seo?.metaTitleEn || '')} placeholder="e.g. Dental Clinic in Ras Al Khaimah | Smile Care" maxLength={120} disabled={!canEdit} /></label>
                    <label className={styles.field}><span>Meta Description (EN)</span><textarea name="seo.metaDescriptionEn" defaultValue={String(active.seo?.metaDescriptionEn || '')} placeholder="Summarize this page for Google search results..." rows={3} maxLength={400} disabled={!canEdit} /></label>
                    <label className={styles.field}><span>Primary Keyword (EN)</span><input name="seo.primaryKeywordEn" defaultValue={String(active.seo?.primaryKeywordEn || '')} placeholder={dept ? `Default: ${dept.primaryKeyword.en}` : 'e.g. dental clinic in Ras Al Khaimah'} maxLength={160} disabled={!canEdit} /></label>
                    <label className={styles.field}><span>Secondary Keywords (EN)</span><textarea name="seo.secondaryKeywordsEn" defaultValue={secondaryEnVal} placeholder={dept ? `Default: ${dept.secondaryKeywords.en.slice(0, 4).join(', ')}...` : 'Comma-separated keywords...'} rows={3} maxLength={1000} disabled={!canEdit} /><small className={styles.inlineHint}>Separate with commas, e.g. dentist RAK, teeth whitening RAK</small></label>
                  </div>
                  <div className={`${styles.seoLangPanel} ${styles.seoLangColRtl}`} dir="rtl" hidden={seoLang !== 'ar'} aria-hidden={seoLang !== 'ar'}>
                    <label className={styles.field}><span>عنوان SEO (AR)</span><input name="seo.metaTitleAr" defaultValue={String(active.seo?.metaTitleAr || '')} placeholder="مثال: عيادة أسنان في رأس الخيمة | سمايل كير" dir="rtl" maxLength={120} disabled={!canEdit} /></label>
                    <label className={styles.field}><span>وصف ميتا (AR)</span><textarea name="seo.metaDescriptionAr" defaultValue={String(active.seo?.metaDescriptionAr || '')} placeholder="وصف مختصر يظهر في نتائج البحث..." rows={3} dir="rtl" maxLength={400} disabled={!canEdit} /></label>
                    <label className={styles.field}><span>الكلمة المفتاحية الرئيسية (AR)</span><input name="seo.primaryKeywordAr" defaultValue={String(active.seo?.primaryKeywordAr || '')} placeholder={dept ? `الافتراضي: ${dept.primaryKeyword.ar}` : 'مثال: عيادة أسنان في رأس الخيمة'} dir="rtl" maxLength={160} disabled={!canEdit} /></label>
                    <label className={styles.field}><span>كلمات مفتاحية ثانوية (AR)</span><textarea name="seo.secondaryKeywordsAr" defaultValue={secondaryArVal} placeholder={dept ? `الافتراضي: ${dept.secondaryKeywords.ar.slice(0, 4).join('، ')}...` : 'كلمات مفتاحية مفصولة بفواصل...'} rows={3} dir="rtl" maxLength={1000} disabled={!canEdit} /><small className={styles.inlineHint}>افصل بين الكلمات بفاصلة ( , ) أو ( ، ) مثل: طبيب أسنان رأس الخيمة، تبييض الأسنان</small></label>
                  </div>
                </fieldset>
              })()}
              {(() => {
                const currentImg = String(active[labels.image as keyof CatalogItem] || '')
                const shownImg = previewUrl || currentImg
                return (
                  <label className={`${styles.field} ${styles.fullField}`}>
                    <span>{kind === 'post' ? 'Featured image' : 'Image'}</span>
                    {shownImg && (
                      <div className={styles.uploadPreviewRow}>
                        <img className={styles.uploadPreviewImg} src={shownImg} alt="Selected preview" />
                        <span className={styles.uploadPreviewMeta}>
                          {previewUrl ? 'New image selected (unsaved)' : 'Current live image'}
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      name={kind === 'post' ? 'featuredImage' : 'image'}
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      disabled={!canEdit}
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0]
                        setPreviewUrl((current) => {
                          if (current) URL.revokeObjectURL(current)
                          return file ? URL.createObjectURL(file) : null
                        })
                      }}
                    />
                  </label>
                )
              })()}
              <p className={styles.helpText}>Images are uploaded securely to the Content System. Existing images remain unchanged when no replacement is selected.</p>
              {modalError && <p className={styles.modalError} role="alert">{modalError}</p>}
            </div>
            <CatalogEditorFooter
              canEdit={canEdit}
              isCreating={isCreating}
              kindLabel={kindLabel}
              confirmingDelete={confirmingDelete}
              isDeleting={isDeleting}
              onSetConfirmingDelete={setConfirmingDelete}
              onConfirmDelete={handleConfirmDelete}
              onClose={closeModal}
              onPendingChange={setIsSaving}
            />
          </form>
        </motion.div>
      </motion.div>}
    </AnimatePresence>
  </>
}

const bookingStatuses = ['All', 'New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'] as const

export function BookingsWorkspace({bookings, canEdit, filter = 'All'}: {bookings: ControlRoomBooking[]; canEdit: boolean; filter?: string}) {
  const [search, setSearch] = useState('')
  const [localeFilter, setLocaleFilter] = useState<'all' | 'en' | 'ar'>('all')
  const byStatus = useMemo(() => filter === 'All' ? bookings : bookings.filter((booking) => (booking.status || 'New') === filter), [bookings, filter])
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return byStatus.filter((booking) => {
      const bookingLocale = (booking.locale || '').toLowerCase()
      if (localeFilter !== 'all' && bookingLocale !== localeFilter) return false
      if (!query) return true
      const haystack = [
        booking.patientName,
        booking.phoneNumber,
        booking.departmentOrService,
        booking.preferredDoctor,
        booking.referenceId,
        booking.locale,
      ].filter(Boolean).join(' ').toLowerCase()
      return haystack.includes(query)
    })
  }, [byStatus, search, localeFilter])
  const hasActiveFilter = Boolean(search.trim()) || localeFilter !== 'all'
  return <>
    <div className={styles.filterPills}>{bookingStatuses.map((status) => <a className={`${styles.filterPill} ${filter === status ? styles.filterSelected : ''}`} key={status} href={status === 'All' ? '/control-room/bookings' : `/control-room/bookings?status=${status}`} aria-current={filter === status ? 'page' : undefined}>{status}<span>{status === 'All' ? bookings.length : bookings.filter((item) => (item.status || 'New') === status).length}</span></a>)}</div>
    <div className={styles.bookingToolbar}>
      <label className={styles.searchBox}>
        <Search size={17} />
        <input
          aria-label="Search bookings by patient name, phone, service, or locale"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, phone, service, reference, or EN/AR..."
        />
      </label>
      <div className={styles.seoToggle} role="group" aria-label="Filter bookings by language">
        {([
          ['all', 'All'],
          ['en', 'EN'],
          ['ar', 'AR'],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`${styles.seoToggleBtn} ${localeFilter === value ? styles.seoToggleActive : ''}`}
            aria-pressed={localeFilter === value}
            onClick={() => setLocaleFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
    {filtered.length === 0 ? <div className={styles.emptyState}><span className={styles.emptyIcon}><CalendarCheck2 size={22} /></span><h2>{hasActiveFilter ? 'No matching bookings' : bookings.length ? `No ${filter.toLowerCase()} bookings` : 'Your booking pipeline is clear'}</h2><p>{hasActiveFilter ? 'Try clearing the search query or switching the language filter.' : bookings.length ? 'There are no appointments in this status right now.' : 'New patient appointment requests will appear here as soon as they are received.'}</p></div> :
      <div className={styles.bookingList}>{filtered.map((booking) => {
        const localeLabel = booking.locale === 'ar' ? 'AR' : booking.locale === 'en' ? 'EN' : ''
        return <article key={booking._id} className={styles.bookingCard}>
          <div className={styles.patientIdentity}><span className={styles.patientAvatar}>{(booking.patientName || 'P').trim().slice(0, 1).toUpperCase()}</span><div><strong>{booking.patientName || 'Patient'}</strong><span className={styles.bookingMetaLine}>{booking.referenceId || 'Booking request'}{localeLabel && <em className={`${styles.bookingLocaleBadge} ${localeLabel === 'AR' ? styles.bookingLocaleAr : ''}`}>{localeLabel}</em>}</span></div></div>
          <div className={styles.bookingDetails}><span>{booking.phoneNumber || 'No phone provided'}</span><strong>{booking.departmentOrService || 'Appointment inquiry'}</strong><span>{booking.preferredDoctor ? `Dr. ${booking.preferredDoctor}` : booking.preferredContactMethod || 'Contact preference unavailable'}</span></div>
          <div className={styles.bookingDate}><span>{booking.submittedAt ? new Date(booking.submittedAt).toLocaleString('en-GB', {dateStyle: 'medium', timeStyle: 'short'}) : 'Date unavailable'}</span>{booking.preferredDateTime && <small>Requested {new Date(booking.preferredDateTime).toLocaleDateString('en-GB')}</small>}</div>
          <form action={updateBooking} className={styles.bookingUpdate}><input type="hidden" name="documentId" value={booking._id} /><label className={styles.srOnly} htmlFor={`booking-status-${booking._id}`}>Booking status for {booking.patientName}</label><select id={`booking-status-${booking._id}`} name="status" defaultValue={booking.status || 'New'} disabled={!canEdit}>{['New','Contacted','Confirmed','Completed','Cancelled'].map((value) => <option key={value}>{value}</option>)}</select><label className={styles.srOnly} htmlFor={`booking-notes-${booking._id}`}>Staff notes</label><textarea id={`booking-notes-${booking._id}`} name="staffNotes" defaultValue={booking.staffNotes || ''} placeholder="Staff notes" disabled={!canEdit} /><button type="submit" disabled={!canEdit} aria-label={`Update ${booking.patientName} booking`}><Check size={15} />Update</button></form>
        </article>
      })}</div>}
  </>
}

type FieldSpec = {name: string; label: string; multiline?: boolean; image?: boolean; placeholder?: string}
function SingletonField({field, value, disabled}: {field: FieldSpec; value: unknown; disabled: boolean}) {
  const initial = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  const placeholder = field.placeholder || (field.name.endsWith('Ar') ? 'اكتب النص بالعربية...' : `Enter ${field.label.replace(/ · English/i, '').toLowerCase()}...`)
  return <label className={`${styles.field} ${field.image ? styles.fullField : ''}`}><span>{field.label}</span>{field.image ? <><input type="file" name={field.name} accept="image/jpeg,image/png,image/webp,image/avif" disabled={disabled} /><small>Current image remains in place unless a replacement is selected.</small></> : field.multiline ? <textarea name={field.name} defaultValue={initial} placeholder={placeholder} rows={4} dir={field.name.endsWith('Ar') ? 'rtl' : 'ltr'} disabled={disabled} /> : <input name={field.name} defaultValue={initial} placeholder={placeholder} dir={field.name.endsWith('Ar') ? 'rtl' : 'ltr'} disabled={disabled} />}</label>
}

function SingletonSubmitButton({disabled}: {disabled: boolean}) {
  const {pending} = useFormStatus()
  return (
    <button type="submit" className={styles.primaryButton} disabled={disabled || pending}>
      {pending ? 'Saving...' : 'Save & Publish'}
    </button>
  )
}

export function SingletonEditor({id, document, canEdit, saved = false}: {id: 'homePage' | 'aboutPage' | 'contactPage'; document: Record<string, unknown> | null; canEdit: boolean; saved?: boolean}) {
  const values = document || {_id: id, _type: id}
  const seoEnFields: FieldSpec[] = [
    {name: 'seoTitleEn', label: 'SEO Title · English', placeholder: 'Page title for search results (50–60 chars)...'},
    {name: 'seoDescriptionEn', label: 'Meta Description · English', placeholder: 'Search snippet summary (130–160 chars)...', multiline: true},
    {name: 'primaryKeywordEn', label: 'Primary Keyword · English', placeholder: 'e.g. dental clinic in Ras Al Khaimah'},
    {name: 'secondaryKeywordsEn', label: 'Secondary Keywords · English (comma-separated)', placeholder: 'e.g. dentist RAK, teeth whitening RAK, implants Al Nakheel', multiline: true},
  ]
  const seoArFields: FieldSpec[] = [
    {name: 'seoTitleAr', label: 'عنوان SEO · العربية', placeholder: 'عنوان الصفحة في نتائج البحث (50–60 حرفاً)...'},
    {name: 'seoDescriptionAr', label: 'وصف ميتا · العربية', placeholder: 'وصف مختصر لنتائج البحث (130–160 حرفاً)...', multiline: true},
    {name: 'primaryKeywordAr', label: 'الكلمة المفتاحية الرئيسية · العربية', placeholder: 'مثال: عيادة أسنان في رأس الخيمة'},
    {name: 'secondaryKeywordsAr', label: 'كلمات مفتاحية ثانوية · العربية (مفصولة بفواصل)', placeholder: 'مثال: طبيب أسنان رأس الخيمة, تبييض الأسنان, زراعة الأسنان', multiline: true},
  ]
  const configs: Record<typeof id, {en: FieldSpec[]; ar: FieldSpec[]; extra: FieldSpec[]}> = {
    homePage: {en: [{name: 'eyebrowEn', label: 'Eyebrow · English', placeholder: 'Enter English eyebrow...'}, {name: 'headlineEn', label: 'Headline · English', placeholder: 'Enter English headline...', multiline: true}, {name: 'subheadlineEn', label: 'Subheadline · English', placeholder: 'Enter English subheadline...', multiline: true}, {name: 'primaryCtaEn', label: 'Primary CTA · English', placeholder: 'e.g. Book an appointment'}, {name: 'secondaryCtaEn', label: 'Secondary CTA · English', placeholder: 'e.g. Explore our services'}, ...seoEnFields], ar: [{name: 'eyebrowAr', label: 'العنوان التمهيدي · العربية', placeholder: 'اكتب العنوان التمهيدي بالعربية...'}, {name: 'headlineAr', label: 'العنوان الرئيسي · العربية', placeholder: 'اكتب العنوان بالعربية...', multiline: true}, {name: 'subheadlineAr', label: 'العنوان الفرعي · العربية', placeholder: 'اكتب العنوان الفرعي بالعربية...', multiline: true}, {name: 'primaryCtaAr', label: 'الإجراء الرئيسي · العربية', placeholder: 'مثال: احجز موعداً'}, {name: 'secondaryCtaAr', label: 'الإجراء الثانوي · العربية', placeholder: 'مثال: اكتشف خدماتنا'}, ...seoArFields], extra: [{name: 'heroImage', label: 'Hero image', image: true}]},
    aboutPage: {en: [{name: 'eyebrowEn', label: 'Eyebrow · English', placeholder: 'Enter English eyebrow...'}, {name: 'headlineEn', label: 'Headline · English', placeholder: 'Enter English headline...', multiline: true}, {name: 'subheadlineEn', label: 'Subheadline · English', placeholder: 'Enter English subheadline...', multiline: true}, {name: 'storyEn', label: 'Clinic story · English', placeholder: 'Enter the clinic story in English...', multiline: true}, {name: 'missionEn', label: 'Mission · English', placeholder: 'Enter the clinic mission in English...', multiline: true}, {name: 'visionEn', label: 'Vision · English', placeholder: 'Enter the clinic vision in English...', multiline: true}, ...seoEnFields], ar: [{name: 'eyebrowAr', label: 'العنوان التمهيدي · العربية', placeholder: 'اكتب العنوان التمهيدي بالعربية...'}, {name: 'headlineAr', label: 'العنوان الرئيسي · العربية', placeholder: 'اكتب العنوان بالعربية...', multiline: true}, {name: 'subheadlineAr', label: 'العنوان الفرعي · العربية', placeholder: 'اكتب العنوان الفرعي بالعربية...', multiline: true}, {name: 'storyAr', label: 'قصة العيادة · العربية', placeholder: 'اكتب قصة العيادة بالعربية...', multiline: true}, {name: 'missionAr', label: 'رسالتنا · العربية', placeholder: 'اكتب رسالة العيادة بالعربية...', multiline: true}, {name: 'visionAr', label: 'رؤيتنا · العربية', placeholder: 'اكتب رؤية العيادة بالعربية...', multiline: true}, ...seoArFields], extra: [{name: 'heroImage', label: 'Hero image', image: true}]},
    contactPage: {en: [{name: 'eyebrowEn', label: 'Eyebrow · English', placeholder: 'Enter English eyebrow...'}, {name: 'headlineEn', label: 'Headline · English', placeholder: 'Enter English headline...', multiline: true}, {name: 'subheadlineEn', label: 'Subheadline · English', placeholder: 'Enter English subheadline...', multiline: true}, {name: 'formHeadingEn', label: 'Form heading · English', placeholder: 'Enter an English form heading...'}, ...seoEnFields], ar: [{name: 'eyebrowAr', label: 'العنوان التمهيدي · العربية', placeholder: 'اكتب العنوان التمهيدي بالعربية...'}, {name: 'headlineAr', label: 'العنوان الرئيسي · العربية', placeholder: 'اكتب العنوان بالعربية...', multiline: true}, {name: 'subheadlineAr', label: 'العنوان الفرعي · العربية', placeholder: 'اكتب العنوان الفرعي بالعربية...', multiline: true}, {name: 'formHeadingAr', label: 'عنوان النموذج · العربية', placeholder: 'اكتب عنوان النموذج بالعربية...'}, ...seoArFields], extra: [{name: 'contactImage', label: 'Contact page image', image: true}]},
  }
  const fields = configs[id]
  return <>
    <form action={saveSingleton} className={styles.editorForm}><input type="hidden" name="documentId" value={id} />
      {saved && <div className={styles.successNotice} role="status"><Check size={16} /> Page changes were saved.</div>}
      <div className={styles.languageColumns}>
        <fieldset className={styles.languageFieldset}><legend><span className={styles.languageBadge}>EN</span> English <small>Left to right</small></legend>{fields.en.map((field) => <SingletonField key={field.name} field={field} value={values[field.name]} disabled={!canEdit} />)}</fieldset>
        <fieldset className={`${styles.languageFieldset} ${styles.rtlFieldset}`}><legend><span className={`${styles.languageBadge} ${styles.arBadge}`}>AR</span> العربية <small>Right to left</small></legend>{fields.ar.map((field) => <SingletonField key={field.name} field={field} value={values[field.name]} disabled={!canEdit} />)}</fieldset>
      </div>
      <div className={styles.mediaFields}>{fields.extra.map((field) => <SingletonField key={field.name} field={field} value={values[field.name]} disabled={!canEdit} />)}</div>
      <div className={styles.formActions}><span>{canEdit ? 'Changes publish directly to the live website.' : 'Sign in with an authorized editing account to publish changes.'}</span><SingletonSubmitButton disabled={!canEdit} /></div>
    </form>
  </>
}

const settingsTabs = [{id: 'clinic', label: 'Clinic Info'}, {id: 'content', label: 'EN / AR Content'}, {id: 'marketing', label: 'Marketing & Tracking'}]
const settingsFields: Record<string, FieldSpec[]> = {
  clinic: [{name: 'phone', label: 'Clinic phone', placeholder: '+971 7 228 2080'}, {name: 'whatsapp', label: 'WhatsApp booking number', placeholder: '+971 50 000 0000'}, {name: 'email', label: 'Official inquiry email', placeholder: 'info@smilecaremc.ae'}, {name: 'addressEn', label: 'Clinic address · English', placeholder: 'Enter the clinic address in English...'}, {name: 'addressAr', label: 'عنوان العيادة · العربية', placeholder: 'اكتب عنوان العيادة بالعربية...'}, {name: 'workingHoursEn', label: 'Working hours · English', placeholder: 'Saturday - Friday · 09:00 AM - 09:00 PM'}, {name: 'workingHoursAr', label: 'ساعات العمل · العربية', placeholder: 'السبت - الجمعة · 09:00 صباحاً - 09:00 مساءً'}, {name: 'googleMapsUrl', label: 'Google Maps URL', placeholder: 'https://maps.google.com/...'}],
  content: [{name: 'clinicNameEn', label: 'Clinic name · English', placeholder: 'Smile Care Medical Center'}, {name: 'clinicNameAr', label: 'اسم المركز · العربية', placeholder: 'مركز سمايل كير الطبي'}, {name: 'headerCtaEn', label: 'Header CTA · English', placeholder: 'Book an appointment'}, {name: 'headerCtaAr', label: 'زر الترويسة · العربية', placeholder: 'احجز موعداً'}, {name: 'footerCtaEn', label: 'Footer CTA · English', placeholder: 'Contact our clinic'}, {name: 'footerCtaAr', label: 'زر التذييل · العربية', placeholder: 'تواصل مع العيادة'}, {name: 'seoTitleEn', label: 'Default SEO title · English', placeholder: 'Smile Care Medical Center | Ras Al Khaimah'}, {name: 'seoTitleAr', label: 'عنوان SEO · العربية', placeholder: 'مركز سمايل كير الطبي | رأس الخيمة'}, {name: 'seoDescriptionEn', label: 'Default SEO description · English', placeholder: 'Enter an English search description...', multiline: true}, {name: 'seoDescriptionAr', label: 'وصف SEO · العربية', placeholder: 'اكتب وصف نتائج البحث بالعربية...', multiline: true}],
}

type MarketingFieldSpec = {name: string; label: string; placeholder: string; hint: string; pattern?: string; type?: string; validate: (value: string) => boolean}
type MarketingChannelSpec = {id: string; title: string; description?: string; fields: MarketingFieldSpec[]}

const marketingSpecs: MarketingChannelSpec[] = [
  {id: 'gtm', title: 'Google Tag Manager', fields: [{name: 'gtmId', label: 'GTM Container ID', placeholder: 'GTM-XXXXXXX', hint: 'Use the container ID only. Format GTM- followed by letters and numbers.', pattern: 'GTM-[A-Z0-9]+', validate: (value: string) => /^GTM-[A-Z0-9]+$/i.test(value)}]},
  {id: 'ga4', title: 'Google Analytics 4', fields: [{name: 'ga4Id', label: 'Measurement ID', placeholder: 'G-XXXXXXXXXX', hint: 'Use the GA4 measurement ID. Format G- followed by letters and numbers.', pattern: 'G-[A-Z0-9]+', validate: (value: string) => /^G-[A-Z0-9]+$/i.test(value)}]},
  {id: 'ads', title: 'Google Ads', fields: [{name: 'googleAdsConversionId', label: 'Conversion ID', placeholder: 'AW-123456789', hint: 'Enter the AW- conversion ID for the active conversion action.', pattern: 'AW-[A-Z0-9]+', validate: (value: string) => /^AW-[A-Z0-9]+$/i.test(value)}, {name: 'googleAdsConversionLabel', label: 'Conversion Label', placeholder: 'AbCdEfGhIjKlMnOp', hint: 'Use the label paired with this conversion ID.', pattern: '[A-Za-z0-9_-]+', validate: (value: string) => /^[A-Za-z0-9_-]+$/.test(value)}]},
  {id: 'meta', title: 'Meta Pixel', description: 'Facebook and Instagram', fields: [{name: 'metaPixelId', label: 'Pixel ID', placeholder: '123456789012345', hint: 'Enter the numeric Pixel ID only. Do not paste a script.', pattern: '[0-9]{8,20}', validate: (value: string) => /^[0-9]{8,20}$/.test(value)}]},
  {id: 'email', title: 'Official Clinic Inquiry Email', fields: [{name: 'email', label: 'Inquiry email', placeholder: 'info@smilecaremc.ae', hint: 'Use the inbox that should receive direct website inquiries.', type: 'email', validate: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)}]},
  {id: 'whatsapp', title: 'WhatsApp Booking Number', fields: [{name: 'whatsapp', label: 'WhatsApp number', placeholder: '+971 50 000 0000', hint: 'Include the country code. Use digits, spaces, parentheses, or +.', pattern: '\\+?[0-9() -]{8,20}', validate: (value: string) => /^\+?[0-9][0-9() -]{7,19}$/.test(value)}]},
]

function MarketingTrackingForm({document, canEdit, saved}: {document: Record<string, unknown>; canEdit: boolean; saved: boolean}) {
  const readValues = () => Object.fromEntries(marketingSpecs.flatMap((spec) => spec.fields).map((field) => [field.name, String(document[field.name] || '')]))
  const [values, setValues] = useState<Record<string, string>>(readValues)
  useEffect(() => {setValues(readValues())}, [document])
  const updateValue = (name: string, value: string) => setValues((current) => ({...current, [name]: value}))
  const channelConnected = (spec: MarketingChannelSpec) => spec.fields.every((field) => Boolean(values[field.name]?.trim()) && field.validate(values[field.name].trim()))

  return <form action={saveSingleton} className={styles.marketingForm}>
    <input type="hidden" name="documentId" value="siteSettings" /><input type="hidden" name="settingsTab" value="marketing" />
    <div className={styles.marketingIntro}><div><span className={styles.eyebrow}>MEASUREMENT &amp; INQUIRIES</span><h2>Marketing &amp; Tracking</h2><p>Update each connected channel when your campaign IDs or clinic contact destinations change.</p></div><span className={styles.privateMark}><ShieldCheck size={15} /> Server-managed</span></div>
    {saved && <div className={styles.successNotice} role="status"><Check size={16} /> Marketing settings were saved and published.</div>}
    <div className={styles.integrationGrid}>
      {marketingSpecs.map((spec) => {
        const connected = channelConnected(spec)
        return <section key={spec.id} className={styles.integrationCard}>
          <div className={styles.integrationHeader}><div><h3>{spec.title}</h3>{spec.description && <span>{spec.description}</span>}</div><span className={`${styles.statusBadge} ${connected ? styles.statusConnected : styles.statusMissing}`}><span />{connected ? 'Connected' : 'Not configured'}</span></div>
          <div className={styles.integrationFields}>{spec.fields.map((field) => {
            const value = values[field.name] || ''
            const valid = !value || field.validate(value.trim())
            return <label className={styles.field} key={field.name}><span>{field.label}</span><input name={field.name} type={('type' in field && field.type) || 'text'} value={value} onChange={(event) => updateValue(field.name, event.currentTarget.value)} placeholder={field.placeholder} pattern={field.pattern} autoCapitalize="off" spellCheck={false} disabled={!canEdit} aria-invalid={!valid} />{!valid ? <small className={styles.inlineError}>Check the format for this field.</small> : <small className={styles.inlineHint}>{field.hint}</small>}</label>
          })}</div>
        </section>
      })}
    </div>
    <div className={styles.formActions}><span>{canEdit ? 'Tracking IDs remain server-side and update when you save.' : 'Sign in with an authorized editing account to publish these settings.'}</span><button type="submit" className={styles.primaryButton} disabled={!canEdit}>Save Marketing Settings</button></div>
  </form>
}

type ManagedUser = {_id: string; username: string; displayName: string; role: ControlRoomRole; isActive: boolean; permissions: ControlRoomPermissionKey[]}

function PermissionChoices({selected, onChange, disabled = false}: {selected: ControlRoomPermissionKey[]; onChange: (permission: ControlRoomPermissionKey, checked: boolean) => void; disabled?: boolean}) {
  return <div className={styles.permissionGrid}>{ALL_PERMISSIONS.map(({key, label}) => <label className={styles.permissionOption} key={key}><input type="checkbox" name="permissions" value={key} checked={selected.includes(key)} disabled={disabled} onChange={(event) => onChange(key, event.currentTarget.checked)} /><span>{label}</span></label>)}</div>
}

function TeamUsersPanel({users, currentUserId, canEdit, permissionsSaved}: {users: ManagedUser[]; currentUserId: string; canEdit: boolean; permissionsSaved: boolean}) {
  const [state, action, pending] = useActionState(createControlRoomUser, {error: ''})
  const [role, setRole] = useState<ControlRoomRole>('editor')
  const [newPermissions, setNewPermissions] = useState<ControlRoomPermissionKey[]>(DEFAULT_ROLE_PERMISSIONS.editor)
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null)
  const [editingPermissions, setEditingPermissions] = useState<ControlRoomPermissionKey[]>([])
  const updateSelection = (setter: Dispatch<SetStateAction<ControlRoomPermissionKey[]>>) => (permission: ControlRoomPermissionKey, checked: boolean) => setter((current) => checked ? [...new Set([...current, permission])] : current.filter((item) => item !== permission))
  return <div className={styles.teamPanel}>
    <section className={styles.userCreateCard}><div><span className={styles.eyebrow}>TEAM ACCESS</span><h2>Create an account</h2><p>Passwords are encrypted securely before they are stored.</p></div>
      <form action={action} className={styles.userCreateForm}>
        <label className={styles.field}><span>Username</span><input name="username" placeholder="Enter username..." autoCapitalize="none" minLength={3} maxLength={32} required disabled={!canEdit} /></label>
        <label className={styles.field}><span>Display name</span><input name="displayName" placeholder="Team member name" maxLength={80} required disabled={!canEdit} /></label>
        <label className={styles.field}><span>Role</span><select name="role" value={role} disabled={!canEdit} onChange={(event) => {const next = event.currentTarget.value as ControlRoomRole; setRole(next); setNewPermissions(DEFAULT_ROLE_PERMISSIONS[next])}}><option value="owner">Owner</option><option value="editor">Editor</option><option value="marketing">Marketing</option></select></label>
        <label className={styles.field}><span>Temporary password</span><input name="password" type="password" placeholder="At least 8 characters..." minLength={8} autoComplete="new-password" required disabled={!canEdit} /></label>
        <div className={styles.permissionPicker}><div className={styles.permissionPickerHeader}><strong>Module permissions</strong>{role !== 'owner' && <span><button type="button" onClick={() => setNewPermissions(ALL_PERMISSIONS.map(({key}) => key))} disabled={!canEdit}>Select all</button><button type="button" onClick={() => setNewPermissions([])} disabled={!canEdit}>Clear</button></span>}</div>
          {role === 'owner' ? <p className={styles.inlineHint}>Owners always have full permissions, including Users and Activity Log.</p> : <PermissionChoices selected={newPermissions} onChange={updateSelection(setNewPermissions)} disabled={!canEdit} />}
        </div>
        {!canEdit && <p className={styles.inlineHint}>Editing access is required to manage team accounts.</p>}
        <button className={styles.primaryButton} type="submit" disabled={!canEdit || pending}>{pending ? 'Creating…' : 'Create user'}</button>
        {state.error && <p className={state.success ? styles.userSuccess : styles.inlineError} role={state.success ? 'status' : 'alert'}>{state.success ? 'Account created.' : state.error}</p>}
      </form>
    </section>
    <section className={styles.userList}><h2>Team accounts <span>{users.length}</span></h2>{permissionsSaved && <div className={styles.successNotice} role="status"><Check size={16}/> Permissions saved.</div>}{users.map((user) => <article className={styles.userRow} key={user._id}><div className={styles.userRowTop}><div className={styles.userIdentity}><strong>{user.displayName}</strong><span>@{user.username} · {user.role}</span></div><span className={`${styles.statusBadge} ${user.isActive ? styles.statusConnected : styles.statusMissing}`}><span />{user.isActive ? 'Active' : 'Inactive'}</span></div><div className={styles.userRowActions}>{user.role !== 'owner' && <button className={`${styles.secondaryButton} ${styles.userAction}`} type="button" disabled={!canEdit} onClick={() => {setEditingUser(user);setEditingPermissions(user.permissions)}}>Edit Permissions</button>}<form action={toggleControlRoomUser}><input type="hidden" name="userId" value={user._id}/><input type="hidden" name="isActive" value={String(!user.isActive)}/><button className={`${styles.secondaryButton} ${styles.userAction} ${!user.isActive ? '' : styles.dangerAction}`} type="submit" disabled={!canEdit || user._id === currentUserId}>{user.isActive ? 'Deactivate' : 'Activate'}</button></form></div></article>)}</section>
    {editingUser && <div className={styles.passwordBackdrop} role="presentation" onMouseDown={(event) => {if (event.target === event.currentTarget) setEditingUser(null)}}><section className={styles.permissionDialog} role="dialog" aria-modal="true" aria-labelledby="permission-dialog-title"><header className={styles.permissionDialogHeader}><div><span className={styles.eyebrow}>TEAM ACCESS</span><h2 id="permission-dialog-title">Permissions for {editingUser.displayName}</h2><p>Changes take effect on the user’s next protected request.</p></div><button type="button" className={styles.iconButton} aria-label="Close permissions" onClick={() => setEditingUser(null)}><X size={18}/></button></header><form action={updateControlRoomUserPermissions} className={styles.permissionEditForm}><input type="hidden" name="userId" value={editingUser._id}/><div className={styles.permissionPickerHeader}><strong>Module permissions</strong><span><button type="button" onClick={() => setEditingPermissions(ALL_PERMISSIONS.map(({key}) => key))}>Select all</button><button type="button" onClick={() => setEditingPermissions([])}>Clear</button></span></div><PermissionChoices selected={editingPermissions} onChange={updateSelection(setEditingPermissions)} /><footer className={styles.permissionDialogActions}><button type="button" className={styles.secondaryButton} onClick={() => setEditingUser(null)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={!canEdit}>Save permissions</button></footer></form></section></div>}
  </div>
}

export function SettingsEditor({document, canEdit, tab = 'clinic', saved = false, permissionsSaved = false, isOwner = false, permissions = [], users = [], currentUserId = ''}: {document: Record<string, unknown> | null; canEdit: boolean; tab?: string; saved?: boolean; permissionsSaved?: boolean; isOwner?: boolean; permissions?: ControlRoomPermissionKey[]; users?: ManagedUser[]; currentUserId?: string}) {
  const allowedSettingsTabs = settingsTabs.filter((item) => isOwner || permissions.includes(item.id === 'marketing' ? 'settings_marketing' : 'settings_clinic'))
  const tabs = isOwner ? [...allowedSettingsTabs, {id: 'users', label: 'Users'}] : allowedSettingsTabs
  const selected = tabs.some((item) => item.id === tab) ? tab : 'clinic'
  const values = document || {_id: 'siteSettings', _type: 'siteSettings'}
  return <>
    <div className={styles.tabList} role="tablist" aria-label="Site settings sections">{tabs.map((item) => <a role="tab" aria-selected={selected === item.id} className={`${styles.tab} ${selected === item.id ? styles.tabSelected : ''}`} key={item.id} href={`/control-room/settings?tab=${item.id}`}>{item.label}</a>)}</div>
    {selected === 'users' && isOwner ? <TeamUsersPanel users={users} currentUserId={currentUserId} canEdit={canEdit} permissionsSaved={permissionsSaved} /> : selected === 'marketing' ? <MarketingTrackingForm document={values} canEdit={canEdit} saved={saved} /> : <form action={saveSingleton} className={styles.settingsForm}><input type="hidden" name="documentId" value="siteSettings" /><input type="hidden" name="settingsTab" value={selected} />{saved && <div className={styles.successNotice} role="status"><Check size={16} /> Settings were saved.</div>}
      <div className={styles.settingsFieldGrid}>{settingsFields[selected].map((field) => <SingletonField key={field.name} field={field} value={values[field.name]} disabled={!canEdit} />)}</div>
      <div className={styles.formActions}><span>{canEdit ? 'Changes publish directly to the live website.' : 'Sign in with an authorized editing account to publish changes.'}</span><SingletonSubmitButton disabled={!canEdit} /></div>
    </form>}
  </>
}
