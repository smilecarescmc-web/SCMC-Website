import 'server-only'
import {createHmac, timingSafeEqual} from 'node:crypto'
import {cookies} from 'next/headers'

export const CONTROL_ROOM_SESSION_COOKIE = 'scmc_control_room_session'

export function controlRoomCredentialsReady() {
  return Boolean(process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN) && Boolean(process.env.CONTROL_ROOM_ACCESS_KEY)
}

export async function isControlRoomAuthenticated() {
  const accessKey = process.env.CONTROL_ROOM_ACCESS_KEY
  if (!accessKey || !(process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN)) return false
  const value = (await cookies()).get(CONTROL_ROOM_SESSION_COOKIE)?.value || ''
  const expected = createHmac('sha256', accessKey).update('smile-care-control-room').digest('hex')
  if (!value || value.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected))
}
