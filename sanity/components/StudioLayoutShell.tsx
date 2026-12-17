'use client'

import {useEffect, useRef, type ComponentType} from 'react'
import type {LayoutProps} from 'sanity'
import {useRouter} from 'sanity/router'

export const StudioLayoutShell: ComponentType<LayoutProps> = (props) => {
  const router = useRouter()
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    const pathname = window.location.pathname.replace(/\/$/, '')
    if (pathname.endsWith('/studio/structure')) {
      initialized.current = true
      router.navigateUrl({path: '/studio/structure/overview', replace: true})
    }
  }, [router])

  return props.renderDefault(props)
}
