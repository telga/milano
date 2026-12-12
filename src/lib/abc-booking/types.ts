export type AbcService = {
  id: string
  category: string
  categoryKey: string
  categoryIndex: number
  name: string
  originalName: string
  init?: string
  noEveryone: boolean
  price: number | null
  durationMinutes: number | null
  showPrice: boolean
  index: number
}

export type AbcDateRange = { from: string; to: string }

/** A technician as ABC defines them: schedule plus the service codes they can't do. */
export type AbcStaffMember = {
  id: string
  name: string
  /** Category codes (ABC `init`, e.g. "GX BG") this technician can't do. */
  unable: string
  /** ABC weekday numbers (1 = Sunday) they work; empty = derive from `hours`. */
  workDays: number[]
  /** Per ABC weekday: working flags from 8:00 AM, 26 half-hours (or 13 hours). */
  hours: Record<number, boolean[]>
  vacation: AbcDateRange[]
  extraWork: AbcDateRange[]
}

export type AbcShopHours = {
  day: number
  from: string
  to: string
  closed?: boolean
}

export type AbcShopInfo = {
  name: string
  phone: string
  address: string
  city: string
  state: string
  zip: string
  hours: AbcShopHours[]
  hoursByDay: Record<number, { from: string; to: string }>
  holidays: Record<string, 'closed' | { from: string; to: string }>
  withinHours: number
  maxAppHour?: number
  weeklyMaxApp: Record<number, number>
  disable15: boolean
  disable30: boolean
  disable45: boolean
}

export type AbcSessionData = {
  id: string
  employeesCrypt: string
  createdAt: number
}

export type TimeBand = 'morning' | 'afternoon' | 'evening'

export type AvailabilitySlot = {
  time: string
  hour: number
  minute: number
  band: TimeBand
}
