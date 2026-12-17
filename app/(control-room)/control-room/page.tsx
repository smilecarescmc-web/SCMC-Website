import type {Metadata} from 'next'
import {OverviewDashboard, PageHeading} from './ControlRoomModules'
import {getControlRoomOverview} from '@/sanity/lib/control-room'

export const metadata: Metadata = {title: 'Overview'}

export default async function ControlRoomOverviewPage({searchParams}: {searchParams: Promise<{access?: string}>}) {
  const [{access}, data] = await Promise.all([searchParams, getControlRoomOverview()])
  return <>
    <PageHeading eyebrow="CONTROL ROOM" title="Overview" description="A live operational snapshot of your clinic content and patient pipeline." />
    <OverviewDashboard data={data} access={access} />
  </>
}
