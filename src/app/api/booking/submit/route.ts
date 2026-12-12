import { NextResponse } from 'next/server'

import { isAbcSubmitEnabled } from '@/lib/abc-booking'
import { submitAbcAppointment } from '@/lib/abc-booking/submit'
import { getAbcBookingUrl, isBookingSubmitEnabled } from '@/lib/booking'
import { checkRateLimit } from '@/lib/abc-booking/rate-limit'
import { getSiteSettingsSafe } from '@/lib/data'
import { trackEvent } from '@/lib/metrics/track'

function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

export async function POST(request: Request) {
  const ip = clientIp(request)
  const limit = checkRateLimit(`booking-submit:${ip}`, 10)
  if (!limit.ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const settings = await getSiteSettingsSafe()
  const fallbackUrl = getAbcBookingUrl(settings)

  // Live bookings need both the deploy switch (env) and the Admin booking toggles.
  if (!isAbcSubmitEnabled(fallbackUrl) || !isBookingSubmitEnabled(settings)) {
    void trackEvent({ type: 'booking_submit', ok: false, status: 'disabled' })
    return NextResponse.json(
      {
        error:
          'Native submit is disabled. Set ABC_BOOKING_ENABLED=true and turn on the booking toggles in Admin to send a real booking.',
        fallbackUrl,
        submitEnabled: false,
      },
      { status: 503 },
    )
  }

  try {
    const body = (await request.json()) as {
      serviceIds?: string[]
      staffId?: string | null
      staffName?: string | null
      date?: string
      time?: string
      name?: string
      phone?: string
      comment?: string
      guestCount?: number
    }

    if (!body.serviceIds?.length || !body.name || !body.phone || !body.date || !body.time) {
      void trackEvent({ type: 'booking_submit', ok: false, status: 'validation' })
      return NextResponse.json({ error: 'Missing required booking fields' }, { status: 400 })
    }

    await submitAbcAppointment({
      serviceIds: body.serviceIds,
      dateIso: body.date,
      time: body.time,
      name: body.name,
      phone: body.phone,
      note: body.comment,
      staffName: body.staffName,
      guestCount: body.guestCount,
    })
    void trackEvent({
      type: 'booking_submit',
      ok: true,
      status: 'ok',
      serviceKey: body.serviceIds.join(','),
    })

    return NextResponse.json({
      ok: true,
      message: 'Appointment requested. Milano Nail Spa will confirm by SMS.',
    })
  } catch (err) {
    console.error('[booking/submit]', err)
    void trackEvent({ type: 'booking_submit', ok: false, status: 'abc_error' })
    void trackEvent({ type: 'error', status: 'booking/submit', ok: false, path: '/api/booking/submit' })
    const message = err instanceof Error ? err.message : 'Booking submission failed'
    return NextResponse.json(
      {
        error: message.startsWith('ABC') || message.includes('Phone') || message.includes('service')
          ? message
          : 'Booking submission failed',
        fallbackUrl,
      },
      { status: 502 },
    )
  }
}
