import type { AbcStaffMember, TimeBand } from '@/lib/abc-booking/types'

export type ShopHoursByDay = Record<number, { from: string; to: string }>

export type ShopHolidayMap = Record<string, 'closed' | { from?: string; to?: string }>

export type OccupancyAppointment = {
  hour?: string
  duration?: number | null
  option?: string | null
}

export type SlotComputeInput = {
  dateIso: string
  now?: Date
  durationMinutes: number
  hoursByDay: ShopHoursByDay
  holidays?: ShopHolidayMap
  withinHours?: number
  maxAppHour?: number
  weeklyMaxApp?: Record<number, number>
  disable15?: boolean
  disable30?: boolean
  disable45?: boolean
  shopAppointments?: OccupancyAppointment[]
  guestCount?: number
  /** All staff with their ABC schedules. When set, availability follows staff like ABC does. */
  staff?: AbcStaffMember[]
  /** A requested technician (exact ABC name); null/undefined = any staff. */
  staffName?: string | null
  /** The requested technician's own appointments that day. */
  staffAppointments?: OccupancyAppointment[]
}

export type ComputedSlot = {
  time: string
  hour: number
  minute: number
  band: TimeBand
}

const TIME_RE = /(\d+):(\d+)\s*(AM|PM)/i

export function parseIsoDateLocal(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

/** ABC dates are zero-padded MM/DD/YYYY; unpadded dates match no appointments. */
export function toAbcDate(iso: string): string {
  const [year, month, day] = iso.split('-')
  return `${month}/${day}/${year}`
}

function abcRangeDate(text: string): Date | null {
  const [m, d, y] = text.split('/').map(Number)
  return m && d && y ? new Date(y, m - 1, d) : null
}

function inDateRanges(ranges: AbcStaffMember['vacation'], date: Date): boolean {
  const t = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  return ranges.some((range) => {
    const from = abcRangeDate(range.from)
    const to = abcRangeDate(range.to)
    return Boolean(from && to && t >= from.getTime() && t <= to.getTime())
  })
}

/** ABC's isStaffOnDutyOnDate: extra work wins, then vacation, then the weekly work days. */
export function isStaffOnDuty(staff: AbcStaffMember, date: Date): boolean {
  if (inDateRanges(staff.extraWork, date)) return true
  if (inDateRanges(staff.vacation, date)) return false
  const weekday = abcWeekday(date)
  if (staff.workDays.length) return staff.workDays.includes(weekday)
  return (staff.hours[weekday] ?? []).some(Boolean)
}

/** ABC hides a technician when any picked service's category code is in their "unable" list. */
export function canDoServices(staff: Pick<AbcStaffMember, 'unable'>, inits: Array<string | undefined>): boolean {
  return !staff.unable || inits.every((init) => !init || !staff.unable.includes(init))
}

export function isShopOpenOn(date: Date, hoursByDay: ShopHoursByDay, holidays: ShopHolidayMap = {}): boolean {
  const { full, short } = holidayKey(date)
  if ((holidays[full] ?? holidays[short]) === 'closed') return false
  return Boolean(hoursByDay[abcWeekday(date)])
}

/** ABC's isBookingDayOpen: shop open, and the requested technician (or enough staff) working. */
export function isBookingDayOpen(
  date: Date,
  input: {
    hoursByDay: ShopHoursByDay
    holidays?: ShopHolidayMap
    staff: AbcStaffMember[]
    staffName?: string | null
    guestCount?: number
    weeklyMaxApp?: Record<number, number>
  },
): boolean {
  if (!isShopOpenOn(date, input.hoursByDay, input.holidays)) return false
  if (input.staffName) {
    const member = input.staff.find((s) => s.name === input.staffName)
    return Boolean(member && isStaffOnDuty(member, date))
  }
  const party = Math.max(1, input.guestCount ?? 1)
  const weekly = input.weeklyMaxApp?.[abcWeekday(date)]
  if (weekly && weekly > 0) return weekly >= party
  return input.staff.filter((s) => isStaffOnDuty(s, date)).length >= party
}

type MinuteRange = { from: number; to: number }

/** Off-duty blocks from ABC's per-day grid (26 half-hours or 13 hours from 8:00 AM; false = off). */
function staffOffBlocks(staff: AbcStaffMember, date: Date): MinuteRange[] {
  const grid = staff.hours[abcWeekday(date)] ?? []
  const step = grid.length === 13 ? 60 : 30
  const blocks: MinuteRange[] = []
  grid.forEach((working, i) => {
    const from = 8 * 60 + i * step
    const last = blocks.at(-1)
    if (working) return
    if (last && last.to === from) last.to = from + step
    else blocks.push({ from, to: from + step })
  })
  return blocks
}

function numCustOf(app: OccupancyAppointment): number {
  try {
    const n = Number((JSON.parse(app.option || '{}') as { num_cust?: string | number }).num_cust)
    return Number.isFinite(n) && n > 0 ? n : 1
  } catch {
    return 1
  }
}

/** A booking blocks a new start t (minutes) when from - duration < t < end, as in ABC. */
function bookingRange(app: OccupancyAppointment, duration: number, minDuration: number): MinuteRange | null {
  const start = app.hour ? parseHour12(app.hour) : null
  if (!start) return null
  const at = start.hours * 60 + start.minutes
  const length = Number(app.duration) || 0
  return { from: at - duration, to: at + (length >= 15 ? length : minDuration) }
}

const hits = (t: number, ranges: MinuteRange[]) => ranges.some((r) => t > r.from && t < r.to)

export function localDateIso(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function abcWeekday(date: Date): number {
  return date.getDay() + 1
}

export function bandForHour(hour: number): TimeBand {
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

export function formatTimeLabel(hours: number, minutes: number): string {
  const ampm = hours < 12 ? 'AM' : 'PM'
  const h12 = hours % 12 || 12
  return `${String(h12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${ampm}`
}

export function parseHour12(text: string): { hours: number; minutes: number } | null {
  const parts = text.match(TIME_RE)
  if (!parts) return null
  let hours = Number(parts[1])
  const minutes = Number(parts[2])
  const tt = parts[3].toUpperCase()
  if (tt === 'PM' && hours !== 12) hours += 12
  if (tt === 'AM' && hours === 12) hours = 0
  return { hours, minutes }
}

export function buildHourOccupancy(appointments: OccupancyAppointment[]): number[] {
  const occupancy = Array.from({ length: 24 }, () => 0)

  for (const app of appointments) {
    if (!app.hour) continue
    const parsed = parseHour12(app.hour)
    if (!parsed) continue

    let increase = 1
    if (app.option) {
      try {
        const option = JSON.parse(app.option) as { num_cust?: string | number }
        const n = Number(option.num_cust)
        if (Number.isFinite(n) && n > 0) increase = n
      } catch {
        /* ignore malformed option */
      }
    }

    let duration = app.duration ?? parsed.minutes
    if (app.duration != null) duration = app.duration + parsed.minutes - 1
    if (duration < 0) duration = 0

    const extra = duration / 60
    for (let i = 0; i <= extra && parsed.hours + i < 24; i += 1) {
      occupancy[parsed.hours + i] += increase
    }
  }

  return occupancy
}

function holidayKey(date: Date): { full: string; short: string } {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return { full: `${m}/${d}/${date.getFullYear()}`, short: `${m}/${d}` }
}

/**
 * Technicians who could take this start time if requested by name: on duty, inside their own working
 * hours and free on their own book. Same per-technician rules as the times list.
 */
export function freeStaffAt(
  input: Omit<SlotComputeInput, 'staffName' | 'staffAppointments'> & { staff: AbcStaffMember[] },
  time: string,
  staffAppointments: Record<string, OccupancyAppointment[]>,
): string[] {
  return input.staff
    .filter((member) =>
      computeAvailableSlots({
        ...input,
        staffName: member.name,
        staffAppointments: staffAppointments[member.name] ?? [],
      }).slots.some((slot) => slot.time === time),
    )
    .map((member) => member.name)
}

export function computeAvailableSlots(input: SlotComputeInput): {
  open: boolean
  hours?: { from: string; to: string }
  slots: ComputedSlot[]
} {
  const pick = parseIsoDateLocal(input.dateIso)
  pick.setHours(0, 0, 0, 0)
  const weekday = abcWeekday(pick)
  const holidays = input.holidays || {}
  const { full, short } = holidayKey(pick)
  const holiday = holidays[full] ?? holidays[short]

  if (holiday === 'closed') {
    return { open: false, slots: [] }
  }

  const dayHours =
    holiday && typeof holiday === 'object'
      ? { from: holiday.from, to: holiday.to }
      : input.hoursByDay[weekday]

  if (!dayHours?.from || !dayHours?.to) {
    return { open: false, slots: [] }
  }

  const openAt = parseHour12(dayHours.from)
  const closeAt = parseHour12(dayHours.to)
  if (!openAt || !closeAt) {
    return { open: false, hours: { from: dayHours.from, to: dayHours.to }, slots: [] }
  }

  const duration = Math.max(input.durationMinutes || 15, 15)
  const occupancy = buildHourOccupancy(input.shopAppointments || [])
  const party = Math.max(1, input.guestCount ?? 1)
  const extraGuests = party - 1
  const weekly = input.weeklyMaxApp?.[weekday]
  const maxApp = weekly && weekly > 0 ? weekly : input.maxAppHour || 0

  // Staff rules, mirroring ABC's booking page.
  const named = input.staff && input.staffName
    ? input.staff.find((s) => s.name === input.staffName)
    : undefined
  if (input.staff && input.staffName && (!named || !isStaffOnDuty(named, pick))) {
    return { open: false, hours: { from: dayHours.from, to: dayHours.to }, slots: [] }
  }
  const namedOff = named && !inDateRanges(named.extraWork, pick) ? staffOffBlocks(named, pick) : []
  const namedBusy = named
    ? (input.staffAppointments || []).flatMap((app) => bookingRange(app, duration, 0) ?? [])
    : []
  // "Any staff" without a weekly cap: count free technicians on duty, as ABC does.
  const countStaff = Boolean(input.staff && !input.staffName && !(weekly && weekly > 0))
  const onDuty = countStaff
    ? input.staff!.filter((s) => isStaffOnDuty(s, pick)).map((s) => ({
        off: inDateRanges(s.extraWork, pick) ? [] : staffOffBlocks(s, pick),
      }))
    : []
  const shopBusy = countStaff
    ? (input.shopAppointments || []).flatMap((app) => {
        const range = bookingRange(app, duration, 15)
        return range ? [{ ...range, numCust: numCustOf(app) }] : []
      })
    : []

  const now = input.now ?? new Date()
  const earliest = new Date(now.getTime() + (input.withinHours || 0) * 60 * 60 * 1000)

  const slots: ComputedSlot[] = []
  const cursor = new Date(pick)
  cursor.setHours(openAt.hours, openAt.minutes, 0, 0)

  const lastStart = new Date(pick)
  lastStart.setHours(closeAt.hours, closeAt.minutes, 0, 0)
  lastStart.setMinutes(lastStart.getMinutes() - duration)

  while (cursor.getTime() <= lastStart.getTime()) {
    const hour = cursor.getHours()
    const minute = cursor.getMinutes()
    const extend = (duration + minute) / 60
    let blocked = false

    if (input.disable15 && minute === 15) blocked = true
    if (input.disable30 && minute === 30) blocked = true
    if (input.disable45 && minute === 45) blocked = true
    if (cursor.getTime() < earliest.getTime()) blocked = true

    const t = hour * 60 + minute

    if (!blocked && maxApp && !countStaff) {
      for (let i = 0; i < extend && hour + i < 24; i += 1) {
        if (occupancy[hour + i] + extraGuests >= maxApp) {
          blocked = true
          break
        }
      }
    }

    if (!blocked && named && (hits(t, namedOff) || hits(t, namedBusy))) blocked = true

    if (!blocked && countStaff) {
      // ponytail: ABC's booking list carries no technician names, so every booking counts as unassigned demand.
      const free = onDuty.filter((s) => !hits(t, s.off)).length
      const demand = shopBusy.filter((b) => t > b.from && t < b.to).reduce((n, b) => n + b.numCust, 0)
      if (free - demand < party) blocked = true
    }

    if (!blocked) {
      slots.push({
        time: formatTimeLabel(hour, minute),
        hour,
        minute,
        band: bandForHour(hour),
      })
    }

    cursor.setMinutes(cursor.getMinutes() + 15)
  }

  return {
    open: true,
    hours: { from: dayHours.from, to: dayHours.to },
    slots,
  }
}
