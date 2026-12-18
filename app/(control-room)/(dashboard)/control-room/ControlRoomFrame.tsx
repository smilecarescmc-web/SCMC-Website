'use client'

import {useActionState, useEffect, useState, type ReactNode} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {AnimatePresence, motion} from 'framer-motion'
import {Activity, BookOpenText, CalendarCheck2, ChevronLeft, ClipboardList, Command, Eye, EyeOff, FileText, Home, LayoutDashboard, Menu, Moon, Settings2, ShieldCheck, Sun, Stethoscope, X} from 'lucide-react'
import {changeControlRoomPassword, logoutAction} from './actions'
import type {ControlRoomUser} from '@/sanity/lib/control-room-auth'
import type {ControlRoomPermissionKey} from '@/sanity/lib/control-room-permissions'
import styles from './control-room.module.css'

const navigation = [
  {label: 'Overview', href: '/control-room', icon: LayoutDashboard},
  {label: 'Patient Bookings', href: '/control-room/bookings', icon: CalendarCheck2, permission: 'bookings'},
  {label: 'Doctors', href: '/control-room/doctors', icon: Stethoscope, permission: 'doctors'},
  {label: 'Medical Services', href: '/control-room/services', icon: Activity, permission: 'services'},
  {label: 'Articles & Offers', href: '/control-room/articles', icon: FileText, permission: 'articles'},
  {label: 'Pages Manager', href: '/control-room/pages', icon: Home, permission: 'pages'},
  {label: 'Site Settings', href: '/control-room/settings', icon: Settings2, permissions: ['settings_clinic', 'settings_marketing']},
  {label: 'Activity Log', href: '/control-room/audit-log', icon: ClipboardList, ownerOnly: true},
]

export function ControlRoomFrame({children, writeReady, user}: {children: ReactNode; writeReady: boolean; user: ControlRoomUser}) {
  const pathname = usePathname()
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(user.mustChangePassword)
  const [mustChangePassword, setMustChangePassword] = useState(user.mustChangePassword)
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [passwordState, passwordAction, changingPassword] = useActionState(changeControlRoomPassword, {error: ''})

  useEffect(() => {
    const saved = localStorage.getItem('scmc-control-room-theme')
    const next = saved === 'light' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.crTheme = next
  }, [])

  useEffect(() => {
    if (passwordState.success) {
      setMustChangePassword(false)
      setPasswordOpen(false)
    }
  }, [passwordState.success])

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
      {navigation.filter((item) => {
        if (item.ownerOnly) return user.role === 'owner'
        if (item.permission) return user.role === 'owner' || user.permissions.includes(item.permission as ControlRoomPermissionKey)
        if ('permissions' in item && item.permissions) return user.role === 'owner' || item.permissions.some((permission) => user.permissions.includes(permission as ControlRoomPermissionKey))
        return true
      }).map(({label, href, icon: Icon}) => {
        const active = href === '/control-room' ? pathname === href : pathname.startsWith(href)
        return <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={active ? 'page' : undefined} className={`${styles.navLink} ${active ? styles.navActive : ''}`}>
          <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{active && <ChevronLeft className={styles.activeArrow} size={15} />}
        </Link>
      })}
    </nav>
    <div className={styles.sidebarBottom}>
      <div className={styles.protectedNote}><ShieldCheck size={17} /><span>Private clinic workspace</span></div>
      <div className={styles.userBadge}><span className={styles.userAvatar}>{user.displayName.slice(0, 1).toUpperCase()}</span><span><strong>{user.displayName}</strong><small>{user.role}</small></span></div>
      <button className={styles.changePasswordButton} type="button" onClick={() => setPasswordOpen(true)}>Change password</button>
      <form action={logoutAction}><button className={styles.signOut} type="submit">Sign out</button></form>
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
        </div>
      </header>
      <main className={styles.content}>
        {!writeReady && <div className={styles.readonlyBanner} role="status"><ShieldCheck size={18} /><div><strong>Read-only preview</strong><span>Your account is signed in, but Sanity write access is not configured on this server.</span></div></div>}
        {children}
      </main>
      <footer className={styles.pageFooter}><span><BookOpenText size={14} /> Smile Care Medical Center</span><span>Engineered by 7Z Magic</span></footer>
    </div>
    {passwordOpen && <div className={styles.passwordBackdrop} role="presentation"><section className={styles.passwordDialog} role="dialog" aria-modal="true" aria-labelledby="change-password-title"><div className={styles.passwordDialogHeader}><div><span className={styles.eyebrow}>ACCOUNT SECURITY</span><h2 id="change-password-title">{mustChangePassword ? 'Set a new password' : 'Change password'}</h2><p>{mustChangePassword ? 'Change the bootstrap password before continuing.' : 'Choose a private password for your account.'}</p></div>{!mustChangePassword && <button className={styles.iconButton} type="button" aria-label="Close password dialog" onClick={() => setPasswordOpen(false)}><X size={18}/></button>}</div><form action={passwordAction} className={styles.passwordForm}>
      <label>Current password<input name="currentPassword" type={passwordVisible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter current password..." required/></label>
      <label>New password<input name="newPassword" type={passwordVisible ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters..." minLength={8} required/></label>
      <label>Confirm new password<input name="confirmPassword" type={passwordVisible ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter new password..." minLength={8} required/></label>
      <button type="button" className={styles.passwordVisibility} onClick={() => setPasswordVisible((value) => !value)}>{passwordVisible ? <EyeOff size={16}/> : <Eye size={16}/>} {passwordVisible ? 'Hide passwords' : 'Show passwords'}</button>
      {passwordState.error && <p className={styles.passwordFeedback} role={passwordState.success ? 'status' : 'alert'}>{passwordState.success ? 'Password updated.' : passwordState.error}</p>}
      <div className={styles.passwordDialogActions}>{!mustChangePassword && <button type="button" className={styles.secondaryButton} onClick={() => setPasswordOpen(false)}>Cancel</button>}<button className={styles.primaryButton} type="submit" disabled={changingPassword}>{changingPassword ? 'Updating…' : 'Update password'}</button></div>
    </form></section></div>}
  </div>
}
