import { abcEndpoint } from '@/lib/abc-booking/constants'
import { getAbcBookingUrl } from '@/lib/booking'
import { getSiteSettingsSafe } from '@/lib/data'

export async function abcPostRaw(
  body: Record<string, unknown>,
): Promise<{ status: number; text: string }> {
  // Same link the Book buttons use: Admin → Salon Details & Settings, else ABC_BOOKING_URL.
  const bookingUrl = getAbcBookingUrl(await getSiteSettingsSafe())
  const res = await fetch(abcEndpoint(bookingUrl), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  })

  const text = await res.text()
  return { status: res.status, text }
}

export async function abcPost<T>(body: Record<string, unknown>): Promise<T> {
  const { status, text } = await withRetry(() => abcPostRaw(body))

  if (status < 200 || status >= 300) {
    throw new Error(`ABC request failed (${status})`)
  }

  if (!text) {
    throw new Error('ABC returned empty response')
  }

  return JSON.parse(text) as T
}

const READ_ATTEMPTS = 3

/**
 * abcapp.us intermittently refuses or times out connections (about 1 in 7 from Vercel),
 * and one staff check makes dozens of reads, so reads retry network failures.
 * Only reads go through here: the booking submit (abcPostRaw) is never retried, so a
 * dropped response can't create a second appointment.
 */
export async function withRetry<T>(attempt: () => Promise<T>): Promise<T> {
  for (let i = 1; ; i += 1) {
    try {
      return await attempt()
    } catch (err) {
      if (i >= READ_ATTEMPTS) throw err
      await new Promise((resolve) => setTimeout(resolve, 250 * i))
    }
  }
}
