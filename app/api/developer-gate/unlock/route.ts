import {createHmac, randomBytes, timingSafeEqual} from 'node:crypto'
import {NextRequest, NextResponse} from 'next/server'

export const runtime = 'nodejs'

const COOKIE_NAME = 'scmc_dev_gate'
const COOKIE_TTL_SECONDS = 60 * 60 * 24
const MAX_ATTEMPTS = 10
const WINDOW_MS = 15 * 60 * 1000

type AttemptWindow = {count: number; expiresAt: number}
const attempts = new Map<string, AttemptWindow>()

function constantTimeCodeMatch(supplied: string, expected: string) {
  const suppliedDigest = createHmac('sha256', 'scmc-gate-compare').update(supplied, 'utf8').digest()
  const expectedDigest = createHmac('sha256', 'scmc-gate-compare').update(expected, 'utf8').digest()
  return timingSafeEqual(suppliedDigest, expectedDigest) && supplied.length === expected.length
}

function redirectTo(path: string, request: NextRequest) {
  return NextResponse.redirect(new URL(path, request.url), 303)
}

export async function POST(request: NextRequest) {
  const expectedCode = process.env.DEVELOPER_GATE_CODE
  if (!expectedCode) return new NextResponse(null, {status: 404, headers: {'Cache-Control': 'no-store'}})

  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) return new NextResponse(null, {status: 403, headers: {'Cache-Control': 'no-store'}})

  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > 4096) return new NextResponse(null, {status: 413, headers: {'Cache-Control': 'no-store'}})

  let submittedCode = ''
  try {
    const form = await request.formData()
    const value = form.get('code')
    submittedCode = typeof value === 'string' ? value : ''
  } catch {
    return redirectTo('/control-room?gate=invalid', request)
  }

  const now = Date.now()
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const currentWindow = attempts.get(forwardedFor)
  const attemptWindow = currentWindow && currentWindow.expiresAt > now ? currentWindow : {count: 0, expiresAt: now + WINDOW_MS}
  if (attemptWindow.count >= MAX_ATTEMPTS) return redirectTo('/control-room?gate=invalid', request)
  attemptWindow.count += 1
  attempts.set(forwardedFor, attemptWindow)

  const matches = constantTimeCodeMatch(submittedCode.slice(0, 512), expectedCode)
  const isValid = submittedCode.length <= 512 && matches
  if (!isValid) return redirectTo('/control-room?gate=invalid', request)

  const expiresAt = Math.floor(now / 1000) + COOKIE_TTL_SECONDS
  const payload = `v1.${expiresAt}.${randomBytes(16).toString('base64url')}`
  const signingSecret = process.env.CONTROL_ROOM_ACCESS_KEY || expectedCode
  const signature = createHmac('sha256', signingSecret).update(payload).digest('base64url')
  const response = redirectTo('/control-room/login', request)
  response.cookies.set(COOKIE_NAME, `${payload}.${signature}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/control-room',
    maxAge: COOKIE_TTL_SECONDS,
  })
  response.headers.set('Cache-Control', 'no-store')
  return response
}
