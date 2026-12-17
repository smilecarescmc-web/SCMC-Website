"use client";

import {createContext, useContext, useMemo, type ReactNode} from 'react'
import type {CopyEntry, PublicSiteContent} from '@/sanity/lib/fetch'
import {useScmcLocale} from '@/lib/locale-client'
import {copyKey} from '@/lib/copyKey'

const ContentContext = createContext<PublicSiteContent | null>(null)

export function CmsContentProvider({content, children}: {content: PublicSiteContent; children: ReactNode}) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>
}

export function useCmsContent() {
  return useContext(ContentContext)
}

export function useCmsArray(document: 'siteSettings' | 'homePage' | 'aboutPage' | 'contactPage', field: string) {
  const content = useCmsContent()
  const value = content?.[document]?.[field]
  return Array.isArray(value) ? value as Array<Record<string, unknown>> : undefined
}

export function useCmsImage(document: 'siteSettings' | 'homePage' | 'aboutPage' | 'contactPage', field: string, fallback: string) {
  const content = useCmsContent()
  const value = content?.[document]?.[`${field}Url`]
  return typeof value === 'string' && value ? value : fallback
}

export function useCmsCopy() {
  const content = useCmsContent()
  return useMemo(() => {
    const entries = [
      ...(content?.siteSettings?.copyEntries || []),
      ...(content?.homePage?.copyEntries || []),
      ...(content?.aboutPage?.copyEntries || []),
      ...(content?.contactPage?.copyEntries || []),
    ]
    const result = new Map(entries.filter((entry: CopyEntry) => entry?.key).map((entry) => [entry.key, entry]))
    const documents = [content?.siteSettings, content?.homePage, content?.aboutPage, content?.contactPage]
    for (const doc of documents) {
      if (!doc) continue
      for (const [field, value] of Object.entries(doc)) {
        if (!field.endsWith('En') || typeof value !== 'string' || !value) continue
        const arabic = doc[`${field.slice(0, -2)}Ar`]
        if (typeof arabic !== 'string' || !arabic) continue
        result.set(copyKey(value, arabic), {key: copyKey(value, arabic), english: value, arabic})
      }
    }
    return result
  }, [content])
}

export function useCmsText() {
  const entries = useCmsCopy()
  const {ar} = useScmcLocale()
  return (english: string, arabic: string) => {
    const value = entries.get(copyKey(english, arabic))
    return (ar ? value?.arabic : value?.english) || (ar ? arabic : english)
  }
}

export function CmsText({copyKey, children}: {copyKey: string; children: ReactNode}) {
  const entries = useCmsCopy()
  const entry = entries.get(copyKey)
  const {ar} = useScmcLocale()
  const value = ar ? entry?.arabic : entry?.english
  return value ? <>{value}</> : <>{children}</>
}
