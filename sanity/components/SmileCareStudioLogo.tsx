import type {ComponentType} from 'react'
import type {LogoProps} from 'sanity'
import {useStudioPreferences} from './StudioPreferences'

export const SmileCareStudioLogo: ComponentType<LogoProps> = ({title}) => {
  const {theme} = useStudioPreferences()
  return <div className="scmc-studio-login-brand" dir="ltr">
    <img className={theme === 'dark' ? 'scmc-studio-logo--light' : 'scmc-studio-logo--dark'} src="/assets/smilecare-official/brand/logo.png" alt={title || 'Smile Care Medical Center'} />
    <strong>Smile Care — Control Room</strong>
    <span>Sign in to manage smilecare.ae content &amp; patient bookings</span>
    <small className="scmc-studio-login-signature">Engineered by 7Z Magic</small>
  </div>
}
