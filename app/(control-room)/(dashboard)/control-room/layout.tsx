import {redirect} from 'next/navigation'
import {ControlRoomFrame} from './ControlRoomFrame'
import {controlRoomWriteReady, getCurrentControlRoomUser} from '@/sanity/lib/control-room-auth'

export const dynamic = 'force-dynamic'

export default async function ControlRoomDashboardLayout({children}: Readonly<{children: React.ReactNode}>) {
  const user = await getCurrentControlRoomUser()
  if (!user) redirect('/control-room/login')
  return <ControlRoomFrame user={user} writeReady={controlRoomWriteReady()}>{children}</ControlRoomFrame>
}
