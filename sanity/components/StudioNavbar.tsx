"use client";

import {useState, type ComponentType} from 'react'
import {useCurrentUser, type NavbarProps} from 'sanity'
import {Moon, Sun} from 'lucide-react'
import {useStudioPreferences} from './StudioPreferences'

export const StudioNavbar: ComponentType<NavbarProps> = () => {
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);
  const {theme, toggleTheme} = useStudioPreferences()
  return <header className="scmc-studio-navbar" data-theme={theme} dir="ltr">
    <a href="/studio" aria-label="Smile Care Control Room" className="scmc-studio-navbar__brand">
      <img className="scmc-studio-navbar__logo" src="/assets/smilecare-official/brand/logo.png" alt="Smile Care Medical Center" />
      <span className="scmc-studio-navbar__badge">Content &amp; CRM Control Room</span>
    </a>
    <div className="scmc-studio-navbar__actions">
      <a className="scmc-studio-navbar__live" href="https://smilecare.ae" target="_blank" rel="noreferrer">View Live Site ↗</a>
      <div className="scmc-studio-navbar__pills" aria-label="Control Room theme">
        <button type="button" className="scmc-studio-navbar__pill" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
          {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
          <span>{theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
        </button>
      </div>
      <span className="scmc-studio-navbar__signature">Engineered by 7Z Magic</span>
      <div className="scmc-studio-navbar__account">
        <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)} className="scmc-studio-navbar__account-button">{user?.name || 'Account'} ▾</button>
        {open && <div role="menu" className="scmc-studio-navbar__account-menu"><strong>{user?.name || 'Studio account'}</strong>{user?.email && <div>{user.email}</div>}</div>}
      </div>
    </div>
  </header>
}
