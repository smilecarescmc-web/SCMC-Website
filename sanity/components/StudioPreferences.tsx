'use client'

import {createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode} from 'react'

export type StudioTheme = 'dark' | 'light'

type StudioPreferences = {
  theme: StudioTheme
  setTheme: (theme: StudioTheme) => void
  toggleTheme: () => void
}

const PreferencesContext = createContext<StudioPreferences | null>(null)
const THEME_KEY = 'scmc-studio-theme'

export function StudioPreferencesProvider({children}: {children: ReactNode}) {
  const [theme, setThemeState] = useState<StudioTheme>('dark')

  const setTheme = useCallback((nextTheme: StudioTheme) => {
    window.localStorage.setItem(THEME_KEY, nextTheme)
    setThemeState(nextTheme)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [setTheme, theme])

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_KEY)
    if (savedTheme === 'light' || savedTheme === 'dark') setThemeState(savedTheme)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.setAttribute('lang', 'en')
    document.documentElement.setAttribute('dir', 'ltr')
    document.body.dataset.theme = theme
    document.body.setAttribute('lang', 'en')
    document.body.setAttribute('dir', 'ltr')

    const syncStudioRoot = () => {
      const root = document.getElementById('sanity')
      if (!root) return false
      root.dataset.theme = theme
      root.dataset.scmcTheme = theme
      root.setAttribute('lang', 'en')
      root.setAttribute('dir', 'ltr')
      return true
    }

    if (syncStudioRoot()) return
    const observer = new MutationObserver(() => {
      if (syncStudioRoot()) observer.disconnect()
    })
    observer.observe(document.body, {childList: true, subtree: true})
    return () => observer.disconnect()
  }, [theme])

  const value = useMemo(() => ({theme, setTheme, toggleTheme}), [theme, setTheme, toggleTheme])
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function useStudioPreferences() {
  const preferences = useContext(PreferencesContext)
  if (!preferences) throw new Error('Studio preferences must be used inside StudioPreferencesProvider')
  return preferences
}
