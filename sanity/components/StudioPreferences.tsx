'use client'

import {createContext, useContext, useEffect, useMemo, useState, type ReactNode} from 'react'

export type StudioTheme = 'dark' | 'light'
export type StudioLocale = 'en' | 'ar'

type StudioPreferences = {
  theme: StudioTheme
  locale: StudioLocale
  toggleTheme: () => void
  setLocale: (locale: StudioLocale) => void
}

const PreferencesContext = createContext<StudioPreferences | null>(null)
const THEME_KEY = 'scmc-studio-theme'
const LOCALE_KEY = 'scmc-studio-locale'

export function StudioPreferencesProvider({children}: {children: ReactNode}) {
  const [theme, setTheme] = useState<StudioTheme>('dark')
  const [locale, setLocaleState] = useState<StudioLocale>('en')

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_KEY)
    const savedLocale = window.localStorage.getItem(LOCALE_KEY)
    if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme)
    if (savedLocale === 'ar' || savedLocale === 'en') setLocaleState(savedLocale)
  }, [])

  useEffect(() => {
    const applyPreferences = () => {
      const studioRoot = document.getElementById('sanity')
      for (const element of [document.documentElement, document.body, studioRoot]) {
        if (!element) continue
        element.dataset.scmcTheme = theme
        element.dataset.scmcLocale = locale
        element.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr')
        element.setAttribute('lang', locale)
      }
    }

    applyPreferences()
    const observer = new MutationObserver(applyPreferences)
    observer.observe(document.body, {childList: true, subtree: true})
    return () => observer.disconnect()
  }, [theme, locale])

  const value = useMemo<StudioPreferences>(() => ({
    theme,
    locale,
    toggleTheme: () => setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      window.localStorage.setItem(THEME_KEY, next)
      return next
    }),
    setLocale: (nextLocale) => {
      window.localStorage.setItem(LOCALE_KEY, nextLocale)
      setLocaleState(nextLocale)
      // Structure titles are resolved from this preference when Sanity builds the desk tree.
      window.location.reload()
    },
  }), [theme, locale])

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function useStudioPreferences() {
  const preferences = useContext(PreferencesContext)
  if (!preferences) throw new Error('Studio preferences must be used inside StudioPreferencesProvider')
  return preferences
}

export function getStoredStudioLocale(): StudioLocale {
  if (typeof window === 'undefined') return 'en'
  return window.localStorage.getItem(LOCALE_KEY) === 'ar' ? 'ar' : 'en'
}
