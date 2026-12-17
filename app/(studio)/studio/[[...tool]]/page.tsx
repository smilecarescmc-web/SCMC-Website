'use client'

import { NextStudio } from 'next-sanity/studio'
import config from '../../../../sanity.config'
import {useCallback} from 'react'
import {StudioPreferencesProvider, useStudioPreferences} from '../../../../sanity/components/StudioPreferences'
import type {StudioThemeColorSchemeKey} from 'sanity'
import './studio.css'

function StudioApplication() {
  const {theme, setTheme} = useStudioPreferences()
  const handleSchemeChange = useCallback((scheme: StudioThemeColorSchemeKey) => {
    if (scheme === 'light' || scheme === 'dark') setTheme(scheme)
  }, [setTheme])

  return <NextStudio config={config} scheme={theme} onSchemeChange={handleSchemeChange} />
}

export default function StudioPage() {
  return <StudioPreferencesProvider><StudioApplication /></StudioPreferencesProvider>
}
