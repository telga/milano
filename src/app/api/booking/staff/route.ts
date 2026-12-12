import { NextResponse } from 'next/server'

import { getAvailableStaff } from '@/lib/abc-booking'
import { checkRateLimit } from '@/lib/abc-booking/rate-limit'
import { trackEvent } from '@/lib/metrics/track'

function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

/** Which technicians are free at the picked date and time (the staff step comes after Date & Time). */
export async function POST(request: Request) {
  const limit = checkRateLimit(`booking-staff:${clientIp(request)}`)
  if (!limit.ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const body = (await request.json()) as {
      date?: string
      time?: string
      durationMinutes?: number
      guestCount?: number
    }

    if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
      return NextResponse.json({ error: 'Date is required' }, { status: 400 })
    }
    if (!body.time || !/^\d{2}:\d{2} (AM|PM)$/.test(body.time)) {
      return NextResponse.json({ error: 'Time is required' }, { status: 400 })
    }

    const guestCount = Number(body.guestCount)
    const staff = await getAvailableStaff({
      dateIso: body.date,
      time: body.time,
      durationMinutes: Math.max(15, Number(body.durationMinutes) || 30),
      guestCount: Number.isFinite(guestCount) ? guestCount : 1,
    })

    return NextResponse.json({ staff })
  } catch (err) {
    console.error('[booking/staff]', err)
    void trackEvent({ type: 'error', status: 'booking/staff', ok: false, path: '/api/booking/staff' })
    return NextResponse.json({ error: 'Could not load available staff' }, { status: 502 })
  }
}
