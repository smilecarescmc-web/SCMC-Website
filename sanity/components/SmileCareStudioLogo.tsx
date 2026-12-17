import type {ComponentType} from 'react'
import type {LogoProps} from 'sanity'
import {useStudioPreferences} from './StudioPreferences'

export const SmileCareStudioLogo: ComponentType<LogoProps> = ({title}) => {
  const {theme, locale} = useStudioPreferences()
  const isArabic = locale === 'ar'
  return <div className="scmc-studio-login-brand" dir={isArabic ? 'rtl' : 'ltr'}>
    <img className={theme === 'dark' ? 'scmc-studio-logo--light' : 'scmc-studio-logo--dark'} src="/assets/smilecare-official/brand/logo.png" alt={title || 'Smile Care Medical Center'} />
    <strong>{isArabic ? 'سمايل كير — غرفة التحكم' : 'Smile Care — Control Room'}</strong>
    <span>{isArabic ? 'سجّل الدخول لإدارة محتوى smilecare.ae وحجوزات المرضى' : 'Sign in to manage smilecare.ae content & patient bookings'}</span>
    <small className="scmc-studio-login-signature">{isArabic ? 'تم التطوير بواسطة 7Z Magic' : 'Engineered by 7Z Magic'}</small>
  </div>
}
