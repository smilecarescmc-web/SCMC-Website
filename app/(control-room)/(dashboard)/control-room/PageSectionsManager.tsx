'use client'

import {Suspense, useEffect, useMemo, useState, useTransition, type ReactNode} from 'react'
import {useFormStatus} from 'react-dom'
import {useSearchParams} from 'next/navigation'
import {AnimatePresence, motion} from 'framer-motion'
import {ArrowRight, ChevronDown, ExternalLink, Plus, RefreshCw, X} from 'lucide-react'
import {deletePageSectionItem, savePageSectionItem} from './actions'
import styles from './control-room.module.css'

export type PageId = 'homePage' | 'aboutPage' | 'contactPage'

export type PageSectionItem = {
  _key: string
  labelEn?: string
  labelAr?: string
  titleEn?: string
  titleAr?: string
  descriptionEn?: string
  descriptionAr?: string
  value?: string
  suffix?: string
  imageAltEn?: string
  imageAltAr?: string
  imageUrl?: string
}

export type LiveCounts = {
  services: number
  doctors: number
  articles: number
}

type EditableSectionSpec = {
  kind: 'editable'
  id: string
  field: string
  label: string
  location: string
  liveHref: string
  hasValue?: boolean
  hasSuffix?: boolean
  hasImage?: boolean
  labelField?: {en: string; ar: string}
  titleField?: {en: string; ar: string}
  descField?: {en: string; ar: string}
}

type AutoSyncedSpec = {
  kind: 'synced'
  id: string
  label: string
  location: string
  liveHref: string
  manageHref: string
  manageLabel: string
  countKey?: keyof LiveCounts
  note: string
}

type HeroSpec = {
  kind: 'hero'
  id: string
  label: string
  location: string
  liveHref: string
}

type RoadmapStep = HeroSpec | EditableSectionSpec | AutoSyncedSpec

const roadmapByPage: Record<PageId, readonly RoadmapStep[]> = {
  homePage: [
    {
      kind: 'hero',
      id: 'hero',
      label: 'Hero & Main SEO',
      location: 'Very top of the Homepage — main headline, supporting tagline, CTAs, hero image & EN/AR SEO keywords.',
      liveHref: '/en#scmc-main',
    },
    {
      kind: 'editable',
      id: 'statsItems',
      field: 'statsItems',
      label: 'Clinic Numbers (Stats)',
      location: 'Counter band just below “Our Story” (e.g. 53,000+ smiles, 20 years of experience).',
      liveHref: '/en#stats',
      hasValue: true,
      hasSuffix: true,
      labelField: {en: 'Label (EN)', ar: 'التسمية (AR)'},
    },
    {
      kind: 'synced',
      id: 'services-sync',
      label: 'Services Grid',
      location: '“Care under one roof” departments grid + top 3 hero quick links.',
      liveHref: '/en#services',
      manageHref: '/control-room/services',
      manageLabel: 'Open Medical Services',
      countKey: 'services',
      note: 'Auto-synced directly from Medical Services. Any service you add, edit, or delete appears on the Homepage automatically.',
    },
    {
      kind: 'synced',
      id: 'doctors-sync',
      label: 'Doctors Showcase',
      location: 'Horizontal scrolling “Meet the team behind the care” carousel on desktop & mobile.',
      liveHref: '/en#doctors',
      manageHref: '/control-room/doctors',
      manageLabel: 'Open Doctors Directory',
      countKey: 'doctors',
      note: 'Auto-synced directly from Doctors Directory. Adding, editing, or removing a doctor updates the Homepage immediately.',
    },
    {
      kind: 'editable',
      id: 'standOutItems',
      field: 'standOutItems',
      label: 'Why We Stand Out',
      location: 'Three feature cards displayed over the dark clinic backdrop.',
      liveHref: '/en#standout',
      titleField: {en: 'Card Title (EN)', ar: 'عنوان البطاقة (AR)'},
      descField: {en: 'Card Body (EN)', ar: 'وصف البطاقة (AR)'},
    },
    {
      kind: 'editable',
      id: 'carePillars',
      field: 'carePillars',
      label: 'Care Pillars',
      location: 'Four-column care advantages grid below the doctors section.',
      liveHref: '/en#care-pillars',
      titleField: {en: 'Pillar Title (EN)', ar: 'عنوان الميزة (AR)'},
      descField: {en: 'Pillar Body (EN)', ar: 'وصف الميزة (AR)'},
    },
    {
      kind: 'editable',
      id: 'testimonials',
      field: 'testimonials',
      label: 'Patient Reviews (Testimonials)',
      location: 'Horizontal patient reviews strip featuring real patient quotes & avatars.',
      liveHref: '/en#reviews',
      hasImage: true,
      labelField: {en: 'Patient Name (EN)', ar: 'اسم المريض (AR)'},
      descField: {en: 'Quote (EN)', ar: 'نص التقييم (AR)'},
    },
    {
      kind: 'synced',
      id: 'articles-sync',
      label: 'Latest Articles & Offers',
      location: '“Latest insights from our clinicians” strip showing the 3 newest published articles/offers.',
      liveHref: '/en#articles',
      manageHref: '/control-room/articles',
      manageLabel: 'Open Articles & Offers',
      countKey: 'articles',
      note: 'Auto-synced directly from Articles & Offers. Newly published items appear here automatically.',
    },
    {
      kind: 'editable',
      id: 'offers',
      field: 'offers',
      label: 'Promotional Offers (Campaign Cards)',
      location: 'Optional homepage campaign offer entries saved inside the Home Page document.',
      liveHref: '/en#articles',
      hasImage: true,
      titleField: {en: 'Offer Title (EN)', ar: 'عنوان العرض (AR)'},
      descField: {en: 'Offer Details (EN)', ar: 'تفاصيل العرض (AR)'},
    },
    {
      kind: 'editable',
      id: 'faqItems',
      field: 'faqItems',
      label: 'Homepage FAQs',
      location: 'Expandable FAQ accordion near the middle of the Homepage.',
      liveHref: '/en#faqs',
      titleField: {en: 'Question (EN)', ar: 'السؤال (AR)'},
      descField: {en: 'Answer (EN)', ar: 'الإجابة (AR)'},
    },
  ],
  aboutPage: [
    {
      kind: 'hero',
      id: 'hero',
      label: 'Hero, Founding Story & Main SEO',
      location: 'Top of the About page — heading, founding story, mission, vision, founders image & SEO.',
      liveHref: '/en/about',
    },
    {
      kind: 'synced',
      id: 'about-stats-sync',
      label: 'Clinic Numbers (Stats)',
      location: 'Animated clinic numbers band directly under the About hero.',
      liveHref: '/en/about#stats',
      manageHref: '/control-room/pages?page=homePage&section=statsItems',
      manageLabel: 'Edit Stats on Home Page',
      note: 'Shared with the Homepage Statistics block so numbers stay unified across the entire website.',
    },
    {
      kind: 'editable',
      id: 'highlights',
      field: 'highlights',
      label: 'Highlights & Values',
      location: 'Key clinical milestones, values, and founding highlights on About.',
      liveHref: '/en/about',
      titleField: {en: 'Title (EN)', ar: 'العنوان (AR)'},
      descField: {en: 'Description (EN)', ar: 'الوصف (AR)'},
    },
    {
      kind: 'editable',
      id: 'accreditations',
      field: 'accreditations',
      label: 'Accreditations & Recognitions',
      location: 'Licenses, quality marks, and clinical recognitions on About.',
      liveHref: '/en/about',
      hasImage: true,
      labelField: {en: 'Badge / Code (EN)', ar: 'الرمز / الجهة (AR)'},
      titleField: {en: 'Title (EN)', ar: 'العنوان (AR)'},
      descField: {en: 'Description (EN)', ar: 'الوصف (AR)'},
    },
  ],
  contactPage: [
    {
      kind: 'hero',
      id: 'hero',
      label: 'Hero, Form Heading & Main SEO',
      location: 'Top of the Contact page — heading, appointment form heading, clinic photo & SEO.',
      liveHref: '/en/contact',
    },
    {
      kind: 'editable',
      id: 'branchDetails',
      field: 'branchDetails',
      label: 'Branch & Location Blocks',
      location: 'Additional address, directions, hours, and clinic branch cards on Contact.',
      liveHref: '/en/contact',
      labelField: {en: 'Label (EN)', ar: 'التسمية (AR)'},
      titleField: {en: 'Heading (EN)', ar: 'العنوان (AR)'},
      descField: {en: 'Details (EN)', ar: 'التفاصيل (AR)'},
      hasValue: true,
    },
    {
      kind: 'synced',
      id: 'contact-settings-sync',
      label: 'Phone, WhatsApp, Email, Hours & Google Maps',
      location: 'Contact cards, footer details, and Google Maps Directions button.',
      liveHref: '/en/contact',
      manageHref: '/control-room/settings',
      manageLabel: 'Open Site Settings',
      note: 'Managed centrally in Site Settings so phone, WhatsApp, email, working hours, and map URL update site-wide.',
    },
  ],
}

function SectionQueryWatcher({onMutationQuery}: {onMutationQuery: () => void}) {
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

function SectionModalFooter({
  canEdit,
  isCreating,
  confirmingDelete,
  isDeleting,
  onSetConfirmingDelete,
  onConfirmDelete,
  onClose,
  onPendingChange,
}: {
  canEdit: boolean
  isCreating: boolean
  confirmingDelete: boolean
  isDeleting: boolean
  onSetConfirmingDelete: (v: boolean) => void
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
            <div className={styles.inlineConfirmGroup} role="group" aria-label="Confirm deleting section item">
              <span className={styles.inlineConfirmText}>Delete permanently?</span>
              <button type="button" className={styles.secondaryButton} onClick={() => onSetConfirmingDelete(false)} disabled={isBusy}>
                Cancel
              </button>
              <button type="button" className={styles.deleteButtonConfirm} onClick={onConfirmDelete} disabled={isBusy}>
                {isDeleting ? 'Deleting...' : 'Confirm delete'}
              </button>
            </div>
          ) : (
            <button type="button" className={styles.deleteButton} onClick={() => onSetConfirmingDelete(true)} disabled={isBusy}>
              Delete
            </button>
          )
        )}
        <button className={styles.primaryButton} type="submit" disabled={!canEdit || isBusy}>
          {isSaving ? (isCreating ? 'Creating...' : 'Saving...') : (isCreating ? 'Add item' : 'Save changes')}
        </button>
      </div>
    </div>
  )
}

export function PageSectionsManager({
  pageId,
  document,
  canEdit,
  initialSection,
  liveCounts,
  heroEditor,
}: {
  pageId: PageId
  document: Record<string, unknown> | null
  canEdit: boolean
  initialSection?: string
  liveCounts: LiveCounts
  heroEditor: ReactNode
}) {
  const steps = roadmapByPage[pageId]
  const defaultOpenId = initialSection && steps.some((s) => s.id === initialSection) ? initialSection : 'hero'
  const [openId, setOpenId] = useState<string>(defaultOpenId)
  const [editing, setEditing] = useState<{section: EditableSectionSpec; item: PageSectionItem} | null>(null)
  const [lang, setLang] = useState<'en' | 'ar'>('en')
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, startDeleteTransition] = useTransition()
  const [modalError, setModalError] = useState('')
  const isBusy = isSaving || isDeleting

  useEffect(() => {
    setOpenId(defaultOpenId)
    setEditing(null)
    setConfirmingDelete(false)
    setModalError('')
  }, [pageId, defaultOpenId])

  const docSig = useMemo(() => {
    return steps
      .filter((s): s is EditableSectionSpec => s.kind === 'editable')
      .map((s) => {
        const arr = Array.isArray(document?.[s.field]) ? (document[s.field] as PageSectionItem[]) : []
        return `${s.field}[${arr.map((i) => `${i._key}:${i.titleEn || ''}:${i.labelEn || ''}:${i.value || ''}:${i.suffix || ''}`).join(',')}]`
      })
      .join('|')
  }, [steps, document])

  const [lastSig, setLastSig] = useState(docSig)
  useEffect(() => {
    if (docSig !== lastSig) {
      setLastSig(docSig)
      setEditing(null)
      setConfirmingDelete(false)
      setIsSaving(false)
      setModalError('')
    }
  }, [docSig, lastSig])

  const closeModal = () => {
    setEditing(null)
    setConfirmingDelete(false)
    setIsSaving(false)
    setModalError('')
  }

  const handleMutationQuery = useMemo(() => () => {
    setEditing(null)
    setConfirmingDelete(false)
    setIsSaving(false)
    setModalError('')
  }, [])

  useEffect(() => {
    if (!editing) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBusy) {
        if (confirmingDelete) setConfirmingDelete(false)
        else closeModal()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editing, isBusy, confirmingDelete])

  const openCreate = (section: EditableSectionSpec) => {
    setLang('en')
    setConfirmingDelete(false)
    setModalError('')
    setEditing({section, item: {_key: '__new__'}})
  }

  const openEdit = (section: EditableSectionSpec, item: PageSectionItem) => {
    setLang('en')
    setConfirmingDelete(false)
    setModalError('')
    setEditing({section, item})
  }

  const handleConfirmDelete = () => {
    if (!editing || editing.item._key === '__new__' || isBusy) return
    const fd = new FormData()
    fd.set('pageId', pageId)
    fd.set('field', editing.section.field)
    fd.set('itemKey', editing.item._key)
    setModalError('')
    startDeleteTransition(async () => {
      try {
        await deletePageSectionItem(fd)
        closeModal()
      } catch (error) {
        if (error && typeof error === 'object' && 'digest' in error) throw error
        setModalError(error instanceof Error ? error.message : 'Could not delete this item.')
      }
    })
  }

  const isCreating = editing?.item._key === '__new__'

  return (
    <section className={styles.roadmapWrap} aria-label="Page section roadmap">
      <Suspense fallback={null}><SectionQueryWatcher onMutationQuery={handleMutationQuery} /></Suspense>
      <div className={styles.roadmapIntro}>
        <span className={styles.eyebrow}>TOP-TO-BOTTOM PAGE ROADMAP</span>
        <p>Sections are ordered exactly as visitors see them on the live website. Click any step to expand and edit.</p>
      </div>

      <ol className={styles.roadmapList}>
        {steps.map((step, index) => {
          const isOpen = openId === step.id
          const stepNum = String(index + 1).padStart(2, '0')
          const editableCount = step.kind === 'editable' && Array.isArray(document?.[step.field])
            ? (document[step.field] as unknown[]).length
            : 0

          return (
            <li key={step.id} className={`${styles.roadmapStep} ${isOpen ? styles.roadmapStepOpen : ''}`}>
              <button
                type="button"
                className={styles.roadmapHeader}
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : step.id)}
              >
                <span className={styles.roadmapNumber}>{stepNum}</span>
                <span className={styles.roadmapTitleGroup}>
                  <span className={styles.roadmapTitleRow}>
                    <strong>{step.label}</strong>
                    {step.kind === 'synced' ? (
                      <span className={styles.roadmapBadgeSynced}>
                        <RefreshCw size={11} aria-hidden="true" /> Auto-synced
                        {step.countKey ? ` · ${liveCounts[step.countKey]}` : ''}
                      </span>
                    ) : step.kind === 'hero' ? (
                      <span className={styles.roadmapBadgeEditable}>Hero &amp; SEO</span>
                    ) : (
                      <span className={styles.roadmapBadgeEditable}>
                        Editable · {editableCount} {editableCount === 1 ? 'item' : 'items'}
                      </span>
                    )}
                  </span>
                  <small>{step.location}</small>
                </span>
                <ChevronDown size={18} className={styles.roadmapChevron} aria-hidden="true" />
              </button>

              {isOpen && (
                <div className={styles.roadmapBody}>
                  <div className={styles.roadmapActionsBar}>
                    <a href={step.liveHref} target="_blank" rel="noreferrer" className={styles.roadmapLiveLink}>
                      View on live page <ExternalLink size={13} aria-hidden="true" />
                    </a>
                    {step.kind === 'editable' && (
                      <button type="button" className={styles.primaryButton} onClick={() => openCreate(step)} disabled={!canEdit}>
                        <Plus size={15} /> Add item
                      </button>
                    )}
                  </div>

                  {step.kind === 'hero' && (
                    <div className={styles.roadmapHeroSlot}>{heroEditor}</div>
                  )}

                  {step.kind === 'synced' && (
                    <div className={styles.syncedCard}>
                      <div>
                        <strong>Managed automatically from {step.label}</strong>
                        <p>{step.note}</p>
                      </div>
                      <a href={step.manageHref} className={styles.primaryButton}>
                        {step.manageLabel} <ArrowRight size={14} aria-hidden="true" />
                      </a>
                    </div>
                  )}

                  {step.kind === 'editable' && (() => {
                    const items = Array.isArray(document?.[step.field])
                      ? (document[step.field] as PageSectionItem[])
                      : []
                    if (items.length === 0) {
                      return (
                        <div className={styles.emptyState}>
                          <h2>No custom Sanity items yet</h2>
                          <p>
                            {step.field === 'statsItems'
                              ? 'The live site currently shows built-in defaults: 53,000+ Smiles Delivered, 14 Doctors, 4 Specialists, and 20 Years of Experience. Click '
                              : `The live site currently shows built-in defaults for “${step.label}”. Click `}
                            <strong>Add item</strong> to override and manage this section here.
                          </p>
                        </div>
                      )
                    }
                    return (
                      <div className={styles.pageSectionGrid}>
                        {items.map((item, idx) => {
                          const heading = item.titleEn || item.labelEn || item.value || `Item ${idx + 1}`
                          const headingAr = item.titleAr || item.labelAr || ''
                          const summary = item.descriptionEn || (item.value ? `${item.value}${item.suffix || ''}` : '')
                          return (
                            <button
                              key={item._key || idx}
                              type="button"
                              className={styles.pageSectionCard}
                              onClick={() => openEdit(step, item)}
                            >
                              <div className={styles.catalogTitleRow}>
                                <strong>{heading}</strong>
                                <span className={styles.orderBadge}>#{idx + 1}</span>
                              </div>
                              {headingAr && <span className={styles.arabicTitle} dir="rtl">{headingAr}</span>}
                              {summary && <span className={styles.catalogDetail}>{summary}</span>}
                            </button>
                          )
                        })}
                      </div>
                    )
                  })()}
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <AnimatePresence>
        {editing && (
          <motion.div
            className={styles.drawerBackdrop}
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !isBusy) closeModal()
            }}
          >
            <motion.div
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-labelledby="page-section-modal-title"
              initial={{scale: .96, y: 12, opacity: 0}}
              animate={{scale: 1, y: 0, opacity: 1}}
              exit={{scale: .96, y: 12, opacity: 0}}
              transition={{duration: .18}}
            >
              <div className={styles.drawerHeader}>
                <div>
                  <span className={styles.eyebrow}>{editing.section.label.toUpperCase()}</span>
                  <h2 id="page-section-modal-title">{isCreating ? `Add ${editing.section.label} Item` : `Edit ${editing.section.label} Item`}</h2>
                </div>
                <button type="button" className={styles.iconButton} onClick={closeModal} disabled={isBusy} aria-label="Close editor">
                  <X size={18} />
                </button>
              </div>
              <form key={`${editing.section.field}-${editing.item._key}`} action={savePageSectionItem} className={styles.drawerForm}>
                <div className={styles.drawerBody}>
                  <input type="hidden" name="pageId" value={pageId} />
                  <input type="hidden" name="field" value={editing.section.field} />
                  <input type="hidden" name="itemKey" value={editing.item._key} />

                  <div className={styles.seoFieldset}>
                    <div className={styles.seoLangTabs} role="tablist" aria-label="Item language">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={lang === 'en'}
                        className={`${styles.seoLangTab} ${lang === 'en' ? styles.seoLangTabActive : ''}`}
                        onClick={() => setLang('en')}
                      >
                        <span className={styles.languageBadge}>EN</span> English
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={lang === 'ar'}
                        className={`${styles.seoLangTab} ${lang === 'ar' ? styles.seoLangTabActive : ''}`}
                        onClick={() => setLang('ar')}
                      >
                        <span className={`${styles.languageBadge} ${styles.arBadge}`}>AR</span> العربية
                      </button>
                    </div>

                    <div className={styles.seoLangPanel} hidden={lang !== 'en'} aria-hidden={lang !== 'en'}>
                      {editing.section.labelField && (
                        <label className={styles.field}>
                          <span>{editing.section.labelField.en}</span>
                          <input name="labelEn" defaultValue={editing.item.labelEn || ''} placeholder="Enter English label..." disabled={!canEdit} />
                        </label>
                      )}
                      {editing.section.titleField && (
                        <label className={styles.field}>
                          <span>{editing.section.titleField.en}</span>
                          <input name="titleEn" defaultValue={editing.item.titleEn || ''} placeholder="Enter English title..." disabled={!canEdit} />
                        </label>
                      )}
                      {editing.section.descField && (
                        <label className={styles.field}>
                          <span>{editing.section.descField.en}</span>
                          <textarea name="descriptionEn" defaultValue={editing.item.descriptionEn || ''} placeholder="Enter English text..." rows={4} disabled={!canEdit} />
                        </label>
                      )}
                      {editing.section.hasImage && (
                        <label className={styles.field}>
                          <span>Image Alt Text (EN)</span>
                          <input name="imageAltEn" defaultValue={editing.item.imageAltEn || ''} placeholder="Describe the image in English..." disabled={!canEdit} />
                        </label>
                      )}
                    </div>

                    <div className={`${styles.seoLangPanel} ${styles.seoLangColRtl}`} dir="rtl" hidden={lang !== 'ar'} aria-hidden={lang !== 'ar'}>
                      {editing.section.labelField && (
                        <label className={styles.field}>
                          <span>{editing.section.labelField.ar}</span>
                          <input name="labelAr" defaultValue={editing.item.labelAr || ''} placeholder="اكتب التسمية بالعربية..." dir="rtl" disabled={!canEdit} />
                        </label>
                      )}
                      {editing.section.titleField && (
                        <label className={styles.field}>
                          <span>{editing.section.titleField.ar}</span>
                          <input name="titleAr" defaultValue={editing.item.titleAr || ''} placeholder="اكتب العنوان بالعربية..." dir="rtl" disabled={!canEdit} />
                        </label>
                      )}
                      {editing.section.descField && (
                        <label className={styles.field}>
                          <span>{editing.section.descField.ar}</span>
                          <textarea name="descriptionAr" defaultValue={editing.item.descriptionAr || ''} placeholder="اكتب النص بالعربية..." rows={4} dir="rtl" disabled={!canEdit} />
                        </label>
                      )}
                      {editing.section.hasImage && (
                        <label className={styles.field}>
                          <span>وصف الصورة (AR)</span>
                          <input name="imageAltAr" defaultValue={editing.item.imageAltAr || ''} placeholder="صف الصورة بالعربية..." dir="rtl" disabled={!canEdit} />
                        </label>
                      )}
                    </div>
                  </div>

                  {editing.section.hasValue && (
                    <label className={`${styles.field} ${styles.fullField}`}>
                      <span>Value / Number / Extra Info</span>
                      <input name="value" defaultValue={editing.item.value || ''} placeholder={editing.section.hasSuffix ? 'e.g. 53000 or 20' : 'e.g. +971 7 228 2080'} disabled={!canEdit} />
                    </label>
                  )}

                  {editing.section.hasSuffix && (
                    <label className={`${styles.field} ${styles.fullField}`}>
                      <span>Suffix (optional)</span>
                      <input name="suffix" defaultValue={editing.item.suffix || ''} placeholder="e.g. + (leave empty for no suffix)" maxLength={8} disabled={!canEdit} />
                    </label>
                  )}

                  {editing.section.hasImage && (
                    <label className={`${styles.field} ${styles.fullField}`}>
                      <span>Replace image (optional)</span>
                      <input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/avif" disabled={!canEdit} />
                    </label>
                  )}

                  {modalError && <p className={styles.modalError} role="alert">{modalError}</p>}
                </div>

                <SectionModalFooter
                  canEdit={canEdit}
                  isCreating={isCreating}
                  confirmingDelete={confirmingDelete}
                  isDeleting={isDeleting}
                  onSetConfirmingDelete={setConfirmingDelete}
                  onConfirmDelete={handleConfirmDelete}
                  onClose={closeModal}
                  onPendingChange={setIsSaving}
                />
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
