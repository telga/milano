import { BOOKING_URL } from '@/lib/constants'

/** Server-side ABC link for this location. Empty until ABC_BOOKING_URL is set. */
export const ABC_BOOKING_URL = process.env.ABC_BOOKING_URL || BOOKING_URL

export function isAbcConfigured(bookingUrl = ABC_BOOKING_URL): boolean {
  if (!bookingUrl) return false
  try {
    return Boolean(new URL(bookingUrl).searchParams.get('appid'))
  } catch {
    return false
  }
}

/** ABC's appointment API. Share links (`https://abcapp.us?appid=…`) redirect here; the bare root returns HTML. */
const ABC_APPOINTMENT_PATH = '/feedback/appointment'

export function abcEndpoint(bookingUrl = ABC_BOOKING_URL): string {
  if (!isAbcConfigured(bookingUrl)) {
    throw new Error('ABC booking is not configured for this location (set ABC_BOOKING_URL).')
  }
  const url = new URL(bookingUrl)
  return `${url.origin}${ABC_APPOINTMENT_PATH}?appid=${url.searchParams.get('appid')}`
}

export function isAbcSubmitEnabled(bookingUrl = ABC_BOOKING_URL): boolean {
  return process.env.ABC_BOOKING_ENABLED === 'true' && isAbcConfigured(bookingUrl)
}
