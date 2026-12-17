import type {Metadata, Viewport} from 'next'

export const metadata: Metadata = {
  title: {default: 'Control Room | Smile Care Medical Center', template: '%s | Smile Care Control Room'},
  description: 'Private content and clinic operations workspace for Smile Care Medical Center.',
  robots: {index: false, follow: false},
}

export const viewport: Viewport = {width: 'device-width', initialScale: 1, viewportFit: 'cover'}

export default function ControlRoomRootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en" dir="ltr" suppressHydrationWarning><body style={{margin: 0}}>{children}</body></html>
}
