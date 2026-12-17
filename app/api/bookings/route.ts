import {NextRequest, NextResponse} from 'next/server'
import {createClient} from 'next-sanity'
import {apiVersion, dataset, projectId} from '@/sanity/env'

export const runtime = 'nodejs'
export const revalidate = 0

const attempts = new Map<string, {count: number; resetAt: number}>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_ATTEMPTS = 5
const clean = (value: unknown, max: number) => typeof value === 'string' ? value.replace(/[<>\u0000-\u001F]/g, '').trim().slice(0, max) : ''

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > 10_000) return NextResponse.json({ok: false, error: 'Request is too large'}, {status: 413})
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
  const now = Date.now()
  const entry = attempts.get(ip)
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) return NextResponse.json({ok: false, error: 'Too many requests'}, {status: 429})
  attempts.set(ip, entry && entry.resetAt > now ? {...entry, count: entry.count + 1} : {count: 1, resetAt: now + WINDOW_MS})
  if (attempts.size > 5000) for (const [key, value] of attempts) if (value.resetAt <= now) attempts.delete(key)

  let body: Record<string, unknown>
  try { body = await request.json() } catch { return NextResponse.json({ok: false, error: 'Invalid JSON'}, {status: 400}) }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ok: false, error: 'Invalid request body'}, {status: 400})
  const patientName = clean(body.patientName ?? body.name, 120)
  const phoneNumber = clean(body.phoneNumber ?? body.phone, 32)
  const departmentOrService = clean(body.departmentOrService ?? body.service, 120)
  const preferredDoctor = clean(body.preferredDoctor, 120)
  const preferredContactMethod = body.preferredContactMethod === 'Phone Call' || body.preference === 'Phone call' ? 'Phone Call' : 'WhatsApp'
  const locale = body.locale === 'ar' ? 'ar' : body.locale === 'en' ? 'en' : ''
  const preferredDateTime = clean(body.preferredDateTime, 40)
  if (!patientName || !departmentOrService || !/^\+?[\d\s().-]{7,32}$/.test(phoneNumber) || !locale || (preferredDateTime && Number.isNaN(Date.parse(preferredDateTime)))) {
    return NextResponse.json({ok: false, error: 'Please provide valid booking details'}, {status: 400})
  }

  const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
  if (!token) return NextResponse.json({ok: false, error: 'Booking service is not configured'}, {status: 503})
  const referenceId = `SCMC-${new Date().getUTCFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`
  const submittedAt = new Date().toISOString()
  const sanity = createClient({projectId, dataset, apiVersion, token, useCdn: false, perspective: 'published'})
  try {
    await sanity.create({
      _type: 'bookingLead', _id: `bookingLead.${referenceId}`,
      referenceId, patientName, phoneNumber, departmentOrService, preferredDoctor: preferredDoctor || undefined,
      preferredContactMethod, preferredDateTime: preferredDateTime || undefined, locale, status: 'New', submittedAt,
    })
  } catch (error) {
    console.error('[Booking] Sanity persistence failed', error)
    return NextResponse.json({ok: false, error: 'Could not save booking'}, {status: 503})
  }
  if (process.env.BOOKING_WEBHOOK_URL) {
    void fetch(process.env.BOOKING_WEBHOOK_URL, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({referenceId, patientName, phoneNumber, departmentOrService, preferredDoctor, preferredContactMethod, preferredDateTime, locale, submittedAt}), signal: AbortSignal.timeout(5000)}).catch(error => console.warn('[Booking] Webhook forwarding failed', error))
  }
  return NextResponse.json({ok: true, referenceId}, {status: 201})
}
