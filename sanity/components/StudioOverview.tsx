'use client'

import {ArrowUpRight, BriefcaseMedical, CalendarDays, FileText, Home, SlidersHorizontal, Stethoscope} from 'lucide-react'

const cards = [
  {title: 'Patient Bookings', description: 'Review new inquiries and follow every booking status.', href: '/studio/structure/bookings', icon: CalendarDays},
  {title: 'Marketing & Tracking Settings', description: 'Update campaign IDs, clinic email, and WhatsApp booking details.', href: '/studio/structure/siteSettings', icon: SlidersHorizontal},
  {title: 'Doctors Directory', description: 'Manage doctor profiles and directory order.', href: '/studio/structure/doctor', icon: Stethoscope},
  {title: 'Medical Services', description: 'Maintain departments, treatments, and service details.', href: '/studio/structure/service', icon: BriefcaseMedical},
  {title: 'Articles & Offers', description: 'Publish medical articles and current clinic offers.', href: '/studio/structure/post', icon: FileText},
  {title: 'Home, About & Contact', description: 'Edit the pages patients use to find and contact the clinic.', href: '/studio/structure/homePage', icon: Home},
]

export function StudioOverview() {
  return (
    <main className="scmc-studio-overview" dir="ltr">
      <section className="scmc-studio-overview__hero">
        <span className="scmc-studio-overview__eyebrow">SMILE CARE MEDICAL CENTER</span>
        <h1>Welcome to your Control Room</h1>
        <p>One place to manage clinic content, patient bookings, and marketing settings.</p>
      </section>
      <section className="scmc-studio-overview__grid" aria-label="Quick access">
        {cards.map(({title, description, href, icon: Icon}) => (
          <a className="scmc-studio-overview__card" href={href} key={title}>
            <span className="scmc-studio-overview__icon"><Icon size={20} strokeWidth={1.7} /></span>
            <span className="scmc-studio-overview__card-copy"><strong>{title}</strong><span>{description}</span></span>
            <ArrowUpRight className="scmc-studio-overview__arrow" size={18} />
          </a>
        ))}
      </section>
      <footer className="scmc-studio-overview__footer">Engineered by 7Z Magic</footer>
    </main>
  )
}
