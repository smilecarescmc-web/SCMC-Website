"use client";

import {useState, type ComponentType} from 'react'
import {useCurrentUser, type NavbarProps} from 'sanity'
import {useStudioPreferences} from './StudioPreferences'

export const StudioNavbar: ComponentType<NavbarProps> = () => {
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);
  const {theme, locale, toggleTheme, setLocale} = useStudioPreferences()
  const isArabic = locale === 'ar'
  return <header className="scmc-studio-navbar" data-scmc-theme={theme} dir={isArabic ? 'rtl' : 'ltr'}>
    <a href="/studio" aria-label="Smile Care Control Room" className="scmc-studio-navbar__brand">
      <img className="scmc-studio-navbar__logo" src="/assets/smilecare-official/brand/logo.png" alt="Smile Care Medical Center" />
      <span className="scmc-studio-navbar__badge">{isArabic ? 'غرفة التحكم بالمحتوى والحجوزات' : 'Content & CRM Control Room'}</span>
    </a>
    <div className="scmc-studio-navbar__actions">
      <a className="scmc-studio-navbar__live" href="https://smilecare.ae" target="_blank" rel="noreferrer">{isArabic ? 'عرض الموقع ↗' : 'View Live Site ↗'}</a>
      <div className="scmc-studio-navbar__pills" aria-label={isArabic ? 'تفضيلات غرفة التحكم' : 'Control Room preferences'}>
        <button type="button" className="scmc-studio-navbar__pill" onClick={toggleTheme} aria-label={theme === 'dark' ? (isArabic ? 'التبديل إلى الوضع الفاتح' : 'Switch to light mode') : (isArabic ? 'التبديل إلى الوضع الداكن' : 'Switch to dark mode')}>
          {theme === 'dark' ? (isArabic ? 'داكن' : 'Dark') : (isArabic ? 'فاتح' : 'Light')}
        </button>
        <button type="button" className="scmc-studio-navbar__pill" onClick={() => setLocale(isArabic ? 'en' : 'ar')} aria-label={isArabic ? 'Switch interface to English' : 'تغيير الواجهة إلى العربية'}>
          EN <span aria-hidden="true">|</span> عربي
        </button>
      </div>
      <span className="scmc-studio-navbar__signature">{isArabic ? 'تم التطوير بواسطة 7Z Magic' : 'Engineered by 7Z Magic'}</span>
      <div className="scmc-studio-navbar__account">
        <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)} className="scmc-studio-navbar__account-button">{user?.name || (isArabic ? 'الحساب' : 'Account')} ▾</button>
        {open && <div role="menu" className="scmc-studio-navbar__account-menu"><strong>{user?.name || (isArabic ? 'حساب غرفة التحكم' : 'Studio account')}</strong>{user?.email && <div>{user.email}</div>}</div>}
      </div>
    </div>
  </header>
}
