'use client'

import {Suspense, useEffect, useMemo, useState, useTransition} from 'react'
import {useFormStatus} from 'react-dom'
import {useSearchParams} from 'next/navigation'
import {AnimatePresence, motion} from 'framer-motion'
import {Plus, X} from 'lucide-react'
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
  imageAltEn?: string
  imageAltAr?: string
  imageUrl?: string
}

type SectionSpec = {
  field: string
  label: string
  description: string
  hasValue?: boolean
  hasImage?: boolean
  labelField?: {en: string; ar: string}
  titleField?: {en: string; ar: string}
  descField?: {en: string; ar: string}
}

const pageSectionsConfig: Record<PageId, readonly SectionSpec[]> = {
  homePage: [
    {
      field: 'statsItems',
      label: 'Statistics (Numbers)',
      description: 'Counters shown on the homepage & about page (e.g. 45,000+ smiles, 20 years).',
      hasValue: true,
      labelField: {en: 'Label (EN)', ar: 'التسمية (AR)'},
    },
    {
      field: 'standOutItems',
      label: 'Why Smile Care Cards',
      description: 'Feature cards inside the “Why We Stand Out” section.',
      titleField: {en: 'Card Title (EN)', ar: 'عنوان البطاقة (AR)'},
      descField: {en: 'Card Body (EN)', ar: 'وصف البطاقة (AR)'},
    },
    {
      field: 'faqItems',
      label: 'Homepage FAQs',
      description: 'Frequently asked questions displayed on the homepage.',
      titleField: {en: 'Question (EN)', ar: 'السؤال (AR)'},
      descField: {en: 'Answer (EN)', ar: 'الإجابة (AR)'},
    },
    {
      field: 'carePillars',
      label: 'Care Pillars',
      description: 'Four-column care advantages shown below the doctors rail.',
      titleField: {en: 'Pillar Title (EN)', ar: 'عنوان الميزة (AR)'},
      descField: {en: 'Pillar Body (EN)', ar: 'وصف الميزة (AR)'},
    },
    {
      field: 'testimonials',
      label: 'Patient Reviews',
      description: 'Verified patient quotes displayed in the reviews carousel.',
      hasImage: true,
      labelField: {en: 'Patient Name (EN)', ar: 'اسم المريض (AR)'},
      descField: {en: 'Quote (EN)', ar: 'نص التقييم (AR)'},
    },
    {
      field: 'offers',
      label: 'Promotional Offers',
      description: 'Optional bilingual clinic offer items for homepage campaigns.',
      hasImage: true,
      titleField: {en: 'Offer Title (EN)', ar: 'عنوان العرض (AR)'},
      descField: {en: 'Offer Details (EN)', ar: 'تفاصيل العرض (AR)'},
    },
  ],
  aboutPage: [
    {
      field: 'highlights',
      label: 'Highlights & Values',
      description: 'Key clinical milestones, values, and founding highlights.',
      titleField: {en: 'Title (EN)', ar: 'العنوان (AR)'},
      descField: {en: 'Description (EN)', ar: 'الوصف (AR)'},
    },
    {
      field: 'accreditations',
      label: 'Accreditations',
      description: 'MOHAP licenses, quality badges, and clinical recognitions.',
      hasImage: true,
      labelField: {en: 'Badge / Code (EN)', ar: 'الرمز / الجهة (AR)'},
      titleField: {en: 'Title (EN)', ar: 'العنوان (AR)'},
      descField: {en: 'Description (EN)', ar: 'الوصف (AR)'},
    },
  ],
  contactPage: [
    {
      field: 'branchDetails',
      label: 'Branch / Location Blocks',
      description: 'Address, directions, hours, and extra clinic branch info blocks.',
      labelField: {en: 'Label (EN)', ar: 'التسمية (AR)'},
      titleField: {en: 'Heading (EN)', ar: 'العنوان (AR)'},
      descField: {en: 'Details (EN)', ar: 'التفاصيل (AR)'},
      hasValue: true,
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
}: {
  pageId: PageId
  document: Record<string, unknown> | null
  canEdit: boolean
  initialSection?: string
}) {
  const sections = pageSectionsConfig[pageId]
  const defaultSection = sections.some((s) => s.field === initialSection) ? initialSection! : sections[0].field
  const [activeSectionField, setActiveSectionField] = useState(defaultSection)
  const [editing, setEditing] = useState<PageSectionItem | null>(null)
  const [lang, setLang] = useState<'en' | 'ar'>('en')
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, startDeleteTransition] = useTransition()
  const [modalError, setModalError] = useState('')
  const isBusy = isSaving || isDeleting

  useEffect(() => {
    setActiveSectionField(defaultSection)
    setEditing(null)
    setConfirmingDelete(false)
    setModalError('')
  }, [pageId, defaultSection])

  const activeSection = sections.find((s) => s.field === activeSectionField) || sections[0]
  const items = useMemo(() => {
    const raw = document?.[activeSection.field]
    return Array.isArray(raw) ? (raw as PageSectionItem[]) : []
  }, [document, activeSection.field])

  const itemsSig = useMemo(
    () => items.map((i) => `${i._key}:${i.titleEn || ''}:${i.labelEn || ''}:${i.value || ''}`).join('|'),
    [items],
  )
  const [lastSig, setLastSig] = useState(itemsSig)

  useEffect(() => {
    if (itemsSig !== lastSig) {
      setLastSig(itemsSig)
      setEditing(null)
      setConfirmingDelete(false)
      setIsSaving(false)
      setModalError('')
    }
  }, [itemsSig, lastSig])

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

  const openCreate = () => {
    setLang('en')
    setConfirmingDelete(false)
    setModalError('')
    setEditing({_key: '__new__'})
  }

  const openEdit = (item: PageSectionItem) => {
    setLang('en')
    setConfirmingDelete(false)
    setModalError('')
    setEditing(item)
  }

  const handleConfirmDelete = () => {
    if (!editing || editing._key === '__new__' || isBusy) return
    const fd = new FormData()
    fd.set('pageId', pageId)
    fd.set('field', activeSection.field)
    fd.set('itemKey', editing._key)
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

  const isCreating = editing?._key === '__new__'

  return (
    <section className={styles.pageSectionsWrap} aria-labelledby="page-sections-title">
      <Suspense fallback={null}><SectionQueryWatcher onMutationQuery={handleMutationQuery} /></Suspense>
      <div className={styles.sectionHeading}>
        <div>
          <span className={styles.eyebrow}>EDITABLE SECTIONS (CRUD)</span>
          <h2 id="page-sections-title">Manage page blocks &amp; items</h2>
        </div>
        <button type="button" className={styles.primaryButton} onClick={openCreate} disabled={!canEdit}>
          <Plus size={15} /> Add item
        </button>
      </div>

      <div className={styles.filterPills} role="tablist" aria-label="Page sections">
        {sections.map((section) => {
          const count = Array.isArray(document?.[section.field]) ? (document[section.field] as unknown[]).length : 0
          return (
            <button
              key={section.field}
              type="button"
              role="tab"
              aria-selected={section.field === activeSection.field}
              className={`${styles.filterPill} ${section.field === activeSection.field ? styles.filterSelected : ''}`}
              onClick={() => setActiveSectionField(section.field)}
            >
              {section.label}<span>{count}</span>
            </button>
          )
        })}
      </div>

      <p className={styles.pageSectionHint}>{activeSection.description}</p>

      {items.length === 0 ? (
        <div className={styles.emptyState}>
          <h2>No custom Sanity items in “{activeSection.label}” yet</h2>
          <p>The live site currently shows built-in defaults. Add an item to override and manage this section from the Control Room.</p>
        </div>
      ) : (
        <div className={styles.pageSectionGrid}>
          {items.map((item, idx) => {
            const heading = item.titleEn || item.labelEn || item.value || `Item ${idx + 1}`
            const headingAr = item.titleAr || item.labelAr || ''
            const summary = item.descriptionEn || item.value || ''
            return (
              <button
                key={item._key || idx}
                type="button"
                className={styles.pageSectionCard}
                onClick={() => openEdit(item)}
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
      )}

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
                  <span className={styles.eyebrow}>{activeSection.label.toUpperCase()}</span>
                  <h2 id="page-section-modal-title">{isCreating ? `Add ${activeSection.label} Item` : `Edit ${activeSection.label} Item`}</h2>
                </div>
                <button type="button" className={styles.iconButton} onClick={closeModal} disabled={isBusy} aria-label="Close editor">
                  <X size={18} />
                </button>
              </div>
              <form key={`${activeSection.field}-${editing._key}`} action={savePageSectionItem} className={styles.drawerForm}>
                <div className={styles.drawerBody}>
                  <input type="hidden" name="pageId" value={pageId} />
                  <input type="hidden" name="field" value={activeSection.field} />
                  <input type="hidden" name="itemKey" value={editing._key} />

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
                      {activeSection.labelField && (
                        <label className={styles.field}>
                          <span>{activeSection.labelField.en}</span>
                          <input name="labelEn" defaultValue={editing.labelEn || ''} placeholder="Enter English label..." disabled={!canEdit} />
                        </label>
                      )}
                      {activeSection.titleField && (
                        <label className={styles.field}>
                          <span>{activeSection.titleField.en}</span>
                          <input name="titleEn" defaultValue={editing.titleEn || ''} placeholder="Enter English title..." disabled={!canEdit} />
                        </label>
                      )}
                      {activeSection.descField && (
                        <label className={styles.field}>
                          <span>{activeSection.descField.en}</span>
                          <textarea name="descriptionEn" defaultValue={editing.descriptionEn || ''} placeholder="Enter English text..." rows={4} disabled={!canEdit} />
                        </label>
                      )}
                      {activeSection.hasImage && (
                        <label className={styles.field}>
                          <span>Image Alt Text (EN)</span>
                          <input name="imageAltEn" defaultValue={editing.imageAltEn || ''} placeholder="Describe the image in English..." disabled={!canEdit} />
                        </label>
                      )}
                    </div>

                    <div className={`${styles.seoLangPanel} ${styles.seoLangColRtl}`} dir="rtl" hidden={lang !== 'ar'} aria-hidden={lang !== 'ar'}>
                      {activeSection.labelField && (
                        <label className={styles.field}>
                          <span>{activeSection.labelField.ar}</span>
                          <input name="labelAr" defaultValue={editing.labelAr || ''} placeholder="اكتب التسمية بالعربية..." dir="rtl" disabled={!canEdit} />
                        </label>
                      )}
                      {activeSection.titleField && (
                        <label className={styles.field}>
                          <span>{activeSection.titleField.ar}</span>
                          <input name="titleAr" defaultValue={editing.titleAr || ''} placeholder="اكتب العنوان بالعربية..." dir="rtl" disabled={!canEdit} />
                        </label>
                      )}
                      {activeSection.descField && (
                        <label className={styles.field}>
                          <span>{activeSection.descField.ar}</span>
                          <textarea name="descriptionAr" defaultValue={editing.descriptionAr || ''} placeholder="اكتب النص بالعربية..." rows={4} dir="rtl" disabled={!canEdit} />
                        </label>
                      )}
                      {activeSection.hasImage && (
                        <label className={styles.field}>
                          <span>وصف الصورة (AR)</span>
                          <input name="imageAltAr" defaultValue={editing.imageAltAr || ''} placeholder="صف الصورة بالعربية..." dir="rtl" disabled={!canEdit} />
                        </label>
                      )}
                    </div>
                  </div>

                  {activeSection.hasValue && (
                    <label className={`${styles.field} ${styles.fullField}`}>
                      <span>Value / Number / Extra Info</span>
                      <input name="value" defaultValue={editing.value || ''} placeholder="e.g. 45000 or +971 7 228 2080" disabled={!canEdit} />
                    </label>
                  )}

                  {activeSection.hasImage && (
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
