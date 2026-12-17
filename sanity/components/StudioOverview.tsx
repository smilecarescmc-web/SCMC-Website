'use client'

import {ArrowUpRight, BriefcaseMedical, CalendarDays, FileText, Home, Settings2, SlidersHorizontal, Stethoscope} from 'lucide-react'
import {useStudioPreferences} from './StudioPreferences'

export function StudioOverview() {
  const {locale} = useStudioPreferences()
  const isArabic = locale === 'ar'
  const cards = isArabic ? [
    {title: 'حجوزات المرضى', description: 'راجع الطلبات الجديدة وتابع حالة كل حجز.', href: '/studio/structure/bookings', icon: CalendarDays},
    {title: 'إعدادات التسويق والتتبع', description: 'حدّث معرّفات الحملات والبريد الرسمي ورقم واتساب.', href: '/studio/structure/siteSettings', icon: SlidersHorizontal},
    {title: 'الأطباء', description: 'أدر ملفات الأطباء وترتيب ظهورهم.', href: '/studio/structure/doctor', icon: Stethoscope},
    {title: 'الخدمات الطبية', description: 'حدّث الأقسام والعلاجات المتاحة.', href: '/studio/structure/service', icon: BriefcaseMedical},
    {title: 'المقالات والعروض', description: 'انشر المقالات الطبية والعروض الخاصة.', href: '/studio/structure/post', icon: FileText},
    {title: 'الصفحات الرئيسية', description: 'حرّر محتوى الصفحة الرئيسية ومن نحن واتصل بنا.', href: '/studio/structure/homePage', icon: Home},
    {title: 'إعدادات الموقع', description: 'تحكّم ببيانات العيادة ومعلومات الموقع العامة.', href: '/studio/structure/siteSettings', icon: Settings2},
  ] : [
    {title: 'Patient Bookings', description: 'Review new inquiries and follow every booking status.', href: '/studio/structure/bookings', icon: CalendarDays},
    {title: 'Marketing & Tracking Settings', description: 'Update campaign IDs, clinic email, and WhatsApp booking details.', href: '/studio/structure/siteSettings', icon: SlidersHorizontal},
    {title: 'Doctors', description: 'Manage doctor profiles and display order.', href: '/studio/structure/doctor', icon: Stethoscope},
    {title: 'Medical Services', description: 'Maintain clinic departments and treatments.', href: '/studio/structure/service', icon: BriefcaseMedical},
    {title: 'Articles & Offers', description: 'Publish medical articles and special offers.', href: '/studio/structure/post', icon: FileText},
    {title: 'Home, About & Contact', description: 'Edit the key pages patients use to learn and reach the clinic.', href: '/studio/structure/homePage', icon: Home},
    {title: 'Site Settings', description: 'Manage clinic details and global website information.', href: '/studio/structure/siteSettings', icon: Settings2},
  ]

  return (
    <main className="scmc-studio-overview" dir={isArabic ? 'rtl' : 'ltr'}>
      <section className="scmc-studio-overview__hero">
        <span className="scmc-studio-overview__eyebrow">{isArabic ? 'مركز سمايل كير الطبي' : 'SMILE CARE MEDICAL CENTER'}</span>
        <h1>{isArabic ? 'مرحباً بك في غرفة التحكم' : 'Welcome to your Control Room'}</h1>
        <p>{isArabic ? 'مساحة واحدة لإدارة محتوى العيادة وحجوزات المرضى وإعدادات التسويق.' : 'One place to manage clinic content, patient bookings, and marketing settings.'}</p>
      </section>
      <section className="scmc-studio-overview__grid" aria-label={isArabic ? 'روابط سريعة' : 'Quick access'}>
        {cards.map(({title, description, href, icon: Icon}) => (
          <a className="scmc-studio-overview__card" href={href} key={title}>
            <span className="scmc-studio-overview__icon"><Icon size={20} strokeWidth={1.7} /></span>
            <span className="scmc-studio-overview__card-copy"><strong>{title}</strong><span>{description}</span></span>
            <ArrowUpRight className="scmc-studio-overview__arrow" size={18} />
          </a>
        ))}
      </section>
      <footer className="scmc-studio-overview__footer">{isArabic ? 'تم التطوير بواسطة 7Z Magic' : 'Engineered by 7Z Magic'}</footer>
    </main>
  )
}
