'use client'

import {useActionState, useEffect, useState, type ReactNode} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {AnimatePresence, motion} from 'framer-motion'
import {Activity, BookOpenText, CalendarCheck2, ChevronLeft, Command, Eye, EyeOff, FileText, Home, LayoutDashboard, Menu, Moon, Settings2, ShieldCheck, Sun, Stethoscope, X} from 'lucide-react'
import {signInToControlRoom, signOutOfControlRoom} from './actions'
import styles from './control-room.module.css'

const navigation = [
  {label: 'Overview', href: '/control-room', icon: LayoutDashboard},
  {label: 'Patient Bookings', href: '/control-room/bookings', icon: CalendarCheck2},
  {label: 'Doctors', href: '/control-room/doctors', icon: Stethoscope},
  {label: 'Medical Services', href: '/control-room/services', icon: Activity},
  {label: 'Articles & Offers', href: '/control-room/articles', icon: FileText},
  {label: 'Pages Manager', href: '/control-room/pages', icon: Home},
  {label: 'Site Settings', href: '/control-room/settings', icon: Settings2},
]

export function ControlRoomFrame({children, writeReady, authenticated}: {children: ReactNode; writeReady: boolean; authenticated: boolean}) {
  const pathname = usePathname()
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accessVisible, setAccessVisible] = useState(false)
  const [signInState, signInAction, signingIn] = useActionState(signInToControlRoom, {error: ''})

  useEffect(() => {
    const saved = localStorage.getItem('scmc-control-room-theme')
    const next = saved === 'light' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.crTheme = next
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('scmc-control-room-theme', next)
    document.documentElement.dataset.crTheme = next
  }

  const sidebar = <>
    <div className={styles.brand}>
      <Link href="/control-room" className={styles.logoLink} aria-label="Smile Care Control Room home">
        <img src="/assets/smilecare-official/brand/logo.png" alt="Smile Care Medical Center" />
      </Link>
      <span className={styles.brandCaption}>CONTENT &amp; CLINIC OPERATIONS</span>
    </div>
    <nav className={styles.navigation} aria-label="Control Room navigation">
      <span className={styles.navLabel}>WORKSPACE</span>
      {navigation.map(({label, href, icon: Icon}) => {
        const active = href === '/control-room' ? pathname === href : pathname.startsWith(href)
        return <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={active ? 'page' : undefined} className={`${styles.navLink} ${active ? styles.navActive : ''}`}>
          <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{active && <ChevronLeft className={styles.activeArrow} size={15} />}
        </Link>
      })}
    </nav>
    <div className={styles.sidebarBottom}>
      <div className={styles.protectedNote}><ShieldCheck size={17} /><span>Private clinic workspace</span></div>
      <span className={styles.sidebarCredit}>Engineered by 7Z Magic</span>
    </div>
  </>

  return <div className={styles.shell} data-theme={theme}>
    <aside className={styles.sidebar}>{sidebar}</aside>
    <AnimatePresence>
      {mobileOpen && <>
        <motion.button className={styles.scrim} aria-label="Close navigation" onClick={() => setMobileOpen(false)} initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} />
        <motion.aside className={styles.mobileSidebar} initial={{x: -24, opacity: 0}} animate={{x: 0, opacity: 1}} exit={{x: -24, opacity: 0}} transition={{duration: .18}}>
          <button className={styles.closeNav} onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={19} /></button>{sidebar}
        </motion.aside>
      </>}
    </AnimatePresence>
    <div className={styles.mainColumn}>
      <header className={styles.topbar}>
        <button className={styles.mobileMenu} onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
        <div className={styles.topbarTitle}><span className={styles.topbarMark}><Command size={17} /></span><span>Smile Care <b>Control Room</b></span></div>
        <div className={styles.topbarActions}>
          <button className={styles.themeButton} onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}<span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <a className={styles.liveLink} href="https://smilecare.ae" target="_blank" rel="noreferrer">View Live Site <span aria-hidden="true">↗</span></a>
          {authenticated && <form action={signOutOfControlRoom}><button className={styles.signOut} type="submit">Sign out</button></form>}
        </div>
      </header>
      <main className={styles.content}>
        {!writeReady && <div className={styles.readonlyBanner} role="status"><ShieldCheck size={18} /><div><strong>Read-only preview</strong><span>Connect a Sanity write token and Control Room access key to enable publishing actions.</span></div></div>}
        {writeReady && !authenticated && <section className={styles.accessPanel}>
          <div><span className={styles.eyebrow}>SECURE EDITING</span><h2>Sign in to manage clinic content</h2><p>Enter the Control Room access key to enable publishing actions for this session.</p></div>
          <form action={signInAction} className={styles.accessForm} onSubmit={(event) => {const returnTo = event.currentTarget.elements.namedItem('returnTo'); if (returnTo instanceof HTMLInputElement) returnTo.value = window.location.pathname + window.location.search}}>
            <input type="hidden" name="returnTo" value="/control-room" /><label htmlFor="control-room-access-key">Access key</label>
            <div className={styles.accessKeyControl}><input id="control-room-access-key" name="accessKey" type={accessVisible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter Control Room access key..." required /><button type="button" className={styles.passwordToggle} onClick={() => setAccessVisible((visible) => !visible)} aria-label={accessVisible ? 'Hide access key' : 'Show access key'} aria-pressed={accessVisible}>{accessVisible ? <EyeOff size={17} /> : <Eye size={17} />}<span>{accessVisible ? 'Hide' : 'Show'}</span></button></div>
            <button className={styles.accessSubmit} type="submit" disabled={signingIn}>{signingIn ? 'Unlocking…' : 'Unlock editing'}</button>
            {signInState.error && <div className={styles.accessFeedback} role="alert">{signInState.error}</div>}
          </form>
        </section>}
        {children}
      </main>
      <footer className={styles.pageFooter}><span><BookOpenText size={14} /> Smile Care Medical Center</span><span>Engineered by 7Z Magic</span></footer>
    </div>
  </div>
}
