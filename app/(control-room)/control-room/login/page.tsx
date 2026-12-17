import {redirect} from 'next/navigation'
import {getCurrentControlRoomUser} from '@/sanity/lib/control-room-auth'
import {ControlRoomLoginForm} from './ControlRoomLoginForm'
import styles from './login.module.css'

export const metadata = {title: 'Sign in | Smile Care Control Room'}
export const dynamic = 'force-dynamic'

export default async function ControlRoomLoginPage() {
  if (await getCurrentControlRoomUser()) redirect('/control-room')
  return <main className={styles.loginPage}>
    <ControlRoomLoginForm />
    <span className={styles.credit}>Engineered by 7Z Magic</span>
  </main>
}
