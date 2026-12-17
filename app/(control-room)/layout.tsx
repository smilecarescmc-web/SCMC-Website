import type {Metadata, Viewport} from 'next'
import {ControlRoomFrame} from './control-room/ControlRoomFrame'
import {controlRoomCredentialsReady, isControlRoomAuthenticated} from '@/sanity/lib/control-room-auth'

export const metadata: Metadata = {
  title: {default: 'Control Room | Smile Care Medical Center', template: '%s | Smile Care Control Room'},
  description: 'Private content and clinic operations workspace for Smile Care Medical Center.',
  robots: {index: false, follow: false},
}

export const viewport: Viewport = {width: 'device-width', initialScale: 1, viewportFit: 'cover'}

export default async function ControlRoomLayout({children}: Readonly<{children: React.ReactNode}>) {
  const writeReady = controlRoomCredentialsReady()
  const authenticated = writeReady && await isControlRoomAuthenticated()
  return <html lang="en" dir="ltr" suppressHydrationWarning>
    <body style={{margin: 0}}>
      <ControlRoomFrame writeReady={writeReady} authenticated={authenticated}>{children}</ControlRoomFrame>
    </body>
  </html>
}
