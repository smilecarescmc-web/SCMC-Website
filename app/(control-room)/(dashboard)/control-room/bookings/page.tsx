import type {Metadata} from 'next'
import {ShieldCheck} from 'lucide-react'
import {BookingsWorkspace, PageHeading} from '../ControlRoomModules'
import {getControlRoomBookings} from '@/sanity/lib/control-room'
import {hasControlRoomWriteAccess, requireControlRoomPermission} from '@/sanity/lib/control-room-auth'
import styles from '../control-room.module.css'

export const metadata: Metadata = {title: 'Patient Bookings'}

export default async function BookingsPage({searchParams}: {searchParams: Promise<{status?: string}>}) {
  await requireControlRoomPermission('bookings')
  const [{status}, canEdit] = await Promise.all([searchParams, hasControlRoomWriteAccess()])
  const bookings = canEdit ? await getControlRoomBookings() : []
  const validStatus = ['All','New','Contacted','Confirmed','Completed','Cancelled'].includes(status || '') ? status || 'All' : 'All'
  return <><PageHeading eyebrow="PATIENT OPERATIONS" title="Patient Bookings" description="Review appointment requests and move each patient through the booking pipeline." />{canEdit ? <BookingsWorkspace bookings={bookings} canEdit filter={validStatus} /> : <div className={styles.emptyState}><span className={styles.emptyIcon}><ShieldCheck size={22} /></span><h2>Booking records are protected</h2><p>Configure the server write token and Control Room access key, then sign in to view patient booking details.</p></div>}</>
}
