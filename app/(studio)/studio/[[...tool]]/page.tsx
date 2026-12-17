'use client'

import { NextStudio } from 'next-sanity/studio'
import config from '../../../../sanity.config'
import {StudioPreferencesProvider} from '../../../../sanity/components/StudioPreferences'
import './studio.css'

export default function StudioPage() {
  return <StudioPreferencesProvider><NextStudio config={config} /></StudioPreferencesProvider>
}
