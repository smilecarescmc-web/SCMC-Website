'use client'

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `\app\studio\[[...tool]]\page.tsx` route
 */

import {visionTool} from '@sanity/vision'
import {buildLegacyTheme, defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {presentationTool} from 'sanity/presentation'

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import {apiVersion, dataset, projectId} from './sanity/env'
import {schema} from './sanity/schemaTypes'
import {structure} from './sanity/structure'
import {StudioNavbar} from './sanity/components/StudioNavbar'
import {SmileCareStudioIcon} from './sanity/components/SmileCareStudioIcon'
import {SmileCareStudioLogo} from './sanity/components/SmileCareStudioLogo'
import {StudioLayoutShell} from './sanity/components/StudioLayoutShell'

export default defineConfig({
  basePath: '/studio',
  projectId,
  dataset,
  title: 'Smile Care — Control Room',
  icon: SmileCareStudioIcon,
  theme: buildLegacyTheme({
    '--black': '#0B1412',
    '--white': '#F8FAFC',
    '--gray-base': '#10201C',
    '--gray': '#24443A',
    '--component-bg': '#10201C',
    '--component-text-color': '#F8FAFC',
    '--main-navigation-color': '#0B1412',
    '--main-navigation-color--inverted': '#F8FAFC',
    '--focus-color': '#2DD4BF',
    '--brand-primary': '#34D399',
  }),
  // Add and edit the content schema in the './sanity/schemaTypes' folder
  schema,
  studio: {components: {layout: StudioLayoutShell, navbar: StudioNavbar, logo: SmileCareStudioLogo}},
  plugins: [
    structureTool({structure}),
    presentationTool({previewUrl: {previewMode: {enable: '/api/draft-mode/enable'}, origin: 'https://smilecare.ae'}}),
    // Vision is for querying with GROQ from inside the Studio
    // https://www.sanity.io/docs/the-vision-plugin
    visionTool({defaultApiVersion: apiVersion}),
  ],
})
