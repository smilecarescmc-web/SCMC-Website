'use client'

import {useActionState, useEffect, useState} from 'react'
import {Eye, EyeOff, Moon, Sun} from 'lucide-react'
import {loginControlRoom} from '../../(dashboard)/control-room/actions'
import styles from './login.module.css'

export function ControlRoomLoginForm() {
  const [state, action, pending] = useActionState(loginControlRoom, {error: ''})
  const [visible, setVisible] = useState(false)
  const [theme, setTheme] = useState<'dark'|'light'>('dark')
  useEffect(() => {setTheme(localStorage.getItem('scmc-control-room-theme') === 'light' ? 'light' : 'dark')}, [])
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('scmc-control-room-theme', next)
  }
  return <section className={styles.card} data-theme={theme}>
    <button className={styles.themeToggle} type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}<span>{theme === 'dark' ? 'Light' : 'Dark'}</span></button>
    <img className={styles.logo} src="/assets/smilecare-official/brand/logo.png" alt="Smile Care Medical Center" />
    <span className={styles.eyebrow}>SECURE TEAM ACCESS</span>
    <h1>Smile Care <b>Control Room</b></h1>
    <p>Sign in to manage clinic content and operations.</p>
    <form action={action} className={styles.form}>
      <label htmlFor="cr-username">Username</label>
      <input id="cr-username" name="username" type="text" autoComplete="username" placeholder="Enter username..." required />
      <label htmlFor="cr-password">Password</label>
      <div className={styles.passwordField}><input id="cr-password" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter password..." required /><button type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
      {state.error && <p className={styles.error} role="alert">{state.error}</p>}
      <button className={styles.submit} type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in securely'}</button>
    </form>
  </section>
}
