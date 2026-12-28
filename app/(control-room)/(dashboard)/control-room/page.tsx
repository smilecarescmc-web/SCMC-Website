import type {Metadata} from 'next'
import {OverviewDashboard, PageHeading} from './ControlRoomModules'
import {SeoOverviewWidget} from './SeoOverviewWidget'
import {getControlRoomOverview, getControlRoomServices} from '@/sanity/lib/control-room'
import {getCurrentControlRoomUser, hasPermission} from '@/sanity/lib/control-room-auth'
import type {ControlRoomPermissionKey} from '@/sanity/lib/control-room-permissions'
import {redirect} from 'next/navigation'

export const metadata: Metadata = {title: 'Overview'}

export default async function ControlRoomOverviewPage() {
  const [data, user] = await Promise.all([getControlRoomOverview(), getCurrentControlRoomUser()])
  if (!user) redirect('/control-room/login')
  const permissions: ControlRoomPermissionKey[] = user.permissions
  const canViewSeo = hasPermission(user, 'services') || hasPermission(user, 'pages')
  const services = canViewSeo ? await getControlRoomServices() : []
  const visibleData = {
    ...data,
    doctors: hasPermission(user, 'doctors') ? data.doctors : 0,
    services: hasPermission(user, 'services') ? data.services : 0,
    articles: hasPermission(user, 'articles') ? data.articles : 0,
    bookings: hasPermission(user, 'bookings') ? data.bookings : 0,
  }
  return <>
    <PageHeading eyebrow="CONTROL ROOM" title="Overview" description="A live operational snapshot of your clinic content and patient pipeline." />
    <OverviewDashboard data={visibleData} permissions={permissions} />
    {canViewSeo && <SeoOverviewWidget services={services} />}
  </>
}
