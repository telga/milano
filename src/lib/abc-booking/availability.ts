import { abcPost } from '@/lib/abc-booking/client'
import { fetchAbcEmployees } from '@/lib/abc-booking/employees'
import { fetchAbcShopInfo } from '@/lib/abc-booking/shop'
import {
  computeAvailableSlots,
  freeStaffAt,
  isBookingDayOpen,
  isStaffOnDuty,
  localDateIso,
  parseIsoDateLocal,
  toAbcDate,
} from '@/lib/abc-booking/slots'
import type { AvailabilitySlot } from '@/lib/abc-booking/types'

type ShopAppointment = {
  hour?: string
  duration?: number | null
  option?: string | null
}

/** How far ahead the calendar offers dates. */
const BOOKING_WINDOW_DAYS = 60

/**
 * ABC's staff lookup is one request per technician and it drops connections when a whole
 * roster is asked at once, so the list is walked a few at a time.
 */
const STAFF_LOOKUP_CONCURRENCY = 4

async function mapWithLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next
      next += 1
      results[index] = await fn(items[index])
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}

export async function fetchShopAppointments(abcDate: string): Promise<ShopAppointment[]> {
  const data = await abcPost<ShopAppointment[]>({
    command: 'shop_appointment',
    date: abcDate,
  })
  return Array.isArray(data) ? data : []
}

/** One technician's appointments that day (what ABC's page loads for a requested staff). */
async function fetchStaffAppointments(staffName: string, abcDate: string): Promise<ShopAppointment[]> {
  const data = await abcPost<ShopAppointment[]>({ staff_appointment: staffName, date: abcDate })
  return Array.isArray(data) ? data : []
}

export async function getAvailableTimes(input: {
  dateIso: string
  durationMinutes: number
  guestCount?: number
  staffName?: string | null
}): Promise<{
  date: string
  open: boolean
  hours?: { from: string; to: string }
  slots: AvailabilitySlot[]
  /** Bookable days (ISO) from today, for the calendar and "next available date". */
  openDays: string[]
}> {
  const abcDate = toAbcDate(input.dateIso)
  const staffName = input.staffName?.trim() || null
  const [shop, { staff }, booked, staffBooked] = await Promise.all([
    fetchAbcShopInfo(),
    fetchAbcEmployees(),
    fetchShopAppointments(abcDate),
    staffName ? fetchStaffAppointments(staffName, abcDate) : Promise.resolve([]),
  ])
  const result = computeAvailableSlots({
    dateIso: input.dateIso,
    durationMinutes: input.durationMinutes,
    hoursByDay: shop.hoursByDay,
    holidays: shop.holidays,
    withinHours: shop.withinHours,
    maxAppHour: shop.maxAppHour,
    weeklyMaxApp: shop.weeklyMaxApp,
    disable15: shop.disable15,
    disable30: shop.disable30,
    disable45: shop.disable45,
    shopAppointments: booked,
    guestCount: input.guestCount,
    staff,
    staffName,
    staffAppointments: staffBooked,
  })

  const today = parseIsoDateLocal(localDateIso())
  const openDays: string[] = []
  for (let i = 0; i < BOOKING_WINDOW_DAYS; i += 1) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
    const open = isBookingDayOpen(day, {
      hoursByDay: shop.hoursByDay,
      holidays: shop.holidays,
      staff,
      staffName,
      guestCount: input.guestCount,
      weeklyMaxApp: shop.weeklyMaxApp,
    })
    if (open) openDays.push(localDateIso(day))
  }

  return {
    date: input.dateIso,
    open: result.open,
    hours: result.hours,
    slots: result.slots,
    openDays,
  }
}

/**
 * Technicians who can take the chosen start time: on duty that day, inside their working hours,
 * and free on their own ABC book. Uses the same per-technician rules as the times list.
 */
export async function getAvailableStaff(input: {
  dateIso: string
  time: string
  durationMinutes: number
  guestCount?: number
}): Promise<string[]> {
  const abcDate = toAbcDate(input.dateIso)
  const day = parseIsoDateLocal(input.dateIso)
  const [shop, { staff }, booked] = await Promise.all([
    fetchAbcShopInfo(),
    fetchAbcEmployees(),
    fetchShopAppointments(abcDate),
  ])
  const onDuty = staff.filter((member) => isStaffOnDuty(member, day))
  // ponytail: one ABC call per technician on duty, the same call ABC's page makes when one is picked.
  const staffBooked = await mapWithLimit(onDuty, STAFF_LOOKUP_CONCURRENCY, (member) =>
    fetchStaffAppointments(member.name, abcDate),
  )

  return freeStaffAt(
    {
      dateIso: input.dateIso,
      durationMinutes: input.durationMinutes,
      hoursByDay: shop.hoursByDay,
      holidays: shop.holidays,
      withinHours: shop.withinHours,
      maxAppHour: shop.maxAppHour,
      weeklyMaxApp: shop.weeklyMaxApp,
      disable15: shop.disable15,
      disable30: shop.disable30,
      disable45: shop.disable45,
      shopAppointments: booked,
      guestCount: input.guestCount,
      staff: onDuty,
    },
    input.time,
    Object.fromEntries(onDuty.map((member, i) => [member.name, staffBooked[i]])),
  )
}
