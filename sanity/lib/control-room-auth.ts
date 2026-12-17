import 'server-only'
import {createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {cookies} from 'next/headers'
import {client} from './client'

const scrypt = promisify(scryptCallback)
export const CONTROL_ROOM_SESSION_COOKIE = 'scmc_control_room_session'
const SESSION_TTL_SECONDS = 60 * 60 * 8

export type ControlRoomRole = 'owner' | 'editor' | 'marketing'
export type ControlRoomUser = {
  _id: string
  username: string
  displayName: string
  role: ControlRoomRole
  isActive: boolean
  mustChangePassword: boolean
}
type SessionPayload = {userId: string; username: string; displayName: string; role: ControlRoomRole; expiresAt: number}

export function controlRoomSigningSecret() {
  return process.env.CONTROL_ROOM_ACCESS_KEY || ''
}

export function controlRoomWriteReady() {
  return Boolean(process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN)
}

export function controlRoomCredentialsReady() {
  return Boolean(controlRoomSigningSecret()) && Boolean(process.env.SANITY_API_READ_TOKEN || controlRoomWriteReady())
}

export function getControlRoomReadClient() {
  const token = process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
  return token ? client.withConfig({useCdn: false, token, perspective: 'raw'}) : client.withConfig({useCdn: false, perspective: 'raw'})
}

export function getControlRoomWriteClient() {
  const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
  if (!token) throw new Error('SANITY_API_WRITE_TOKEN or SANITY_API_TOKEN is required for Control Room writes.')
  return client.withConfig({useCdn: false, token})
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex')
  const derived = await scrypt(password, salt, 64) as Buffer
  return `${salt}:${derived.toString('hex')}`
}

export async function verifyPassword(password: string, storedHash: string) {
  const [salt, hash, extra] = storedHash.split(':')
  if (!salt || !hash || extra || !/^[a-f0-9]{32}$/i.test(salt) || !/^[a-f0-9]{128}$/i.test(hash)) return false
  try {
    const expected = Buffer.from(hash, 'hex')
    const actual = await scrypt(password, salt, expected.length) as Buffer
    return actual.length === expected.length && timingSafeEqual(actual, expected)
  } catch {
    return false
  }
}

function sign(payload: string) {
  const secret = controlRoomSigningSecret()
  if (!secret) throw new Error('CONTROL_ROOM_ACCESS_KEY is required to sign Control Room sessions.')
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

export async function createControlRoomSession(user: ControlRoomUser) {
  const payload: SessionPayload = {userId: user._id, username: user.username, displayName: user.displayName, role: user.role, expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000}
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = sign(encoded)
  ;(await cookies()).set(CONTROL_ROOM_SESSION_COOKIE, `${encoded}.${signature}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/control-room',
    maxAge: SESSION_TTL_SECONDS,
  })
}

async function readSignedSession(): Promise<SessionPayload | null> {
  const secret = controlRoomSigningSecret()
  if (!secret) return null
  const value = (await cookies()).get(CONTROL_ROOM_SESSION_COOKIE)?.value || ''
  const [encoded, signature, extra] = value.split('.')
  if (!encoded || !signature || extra) return null
  const expected = Buffer.from(createHmac('sha256', secret).update(encoded).digest('base64url'))
  const supplied = Buffer.from(signature)
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload
    if (!payload.userId || !payload.username || !payload.displayName || !['owner', 'editor', 'marketing'].includes(payload.role) || payload.expiresAt <= Date.now()) return null
    return payload
  } catch {
    return null
  }
}

export async function getCurrentControlRoomUser(): Promise<ControlRoomUser | null> {
  const session = await readSignedSession()
  if (!session) return null
  try {
    const user = await getControlRoomReadClient().fetch<ControlRoomUser | null>(
      '*[_type == "controlRoomUser" && _id == $id && !(_id in path("drafts.**"))][0]{_id,username,displayName,role,isActive,mustChangePassword}',
      {id: session.userId},
      {cache: 'no-store'},
    )
    if (!user || user.isActive === false || user.username !== session.username || !['owner', 'editor', 'marketing'].includes(user.role)) return null
    return {...user, isActive: true, mustChangePassword: Boolean(user.mustChangePassword)}
  } catch {
    return null
  }
}

export async function isControlRoomAuthenticated() {
  return Boolean(await getCurrentControlRoomUser())
}

export async function hasControlRoomWriteAccess() {
  return controlRoomWriteReady() && Boolean(await getCurrentControlRoomUser())
}

