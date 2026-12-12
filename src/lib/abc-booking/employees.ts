import { abcPost } from '@/lib/abc-booking/client'
import { decodeAbcPayload } from '@/lib/abc-booking/decode'
import type { AbcDateRange, AbcStaffMember } from '@/lib/abc-booking/types'

type EmployeesResponse = {
  crypt?: string
  employees?: string
}

export async function fetchAbcEmployees(): Promise<{
  crypt: string
  staff: AbcStaffMember[]
}> {
  const data = await abcPost<EmployeesResponse>({ employees_crypt: '' })
  if (!data.crypt || !data.employees) {
    throw new Error('ABC employees unavailable')
  }

  const raw = decodeAbcPayload<Record<string, unknown>>(data.employees)
  const staff: AbcStaffMember[] = Object.entries(raw)
    .filter(([name]) => name.length > 0 && name !== 'Any')
    .map(([name, entry]) => parseStaff(name, entry))
    .sort((a, b) => a.name.localeCompare(b.name))

  return { crypt: data.crypt, staff }
}

type RawStaffDetail = Record<string, unknown> & {
  unable_service?: string
  vacation?: AbcDateRange[]
  extra_work?: AbcDateRange[]
}

/** ABC's entry is [detail, "1", "3", …]: the detail holds hours, ranges and unable codes; the strings are work days. */
export function parseStaff(name: string, entry: unknown): AbcStaffMember {
  const list = Array.isArray(entry) ? entry : []
  const detail = (list[0] && typeof list[0] === 'object' ? list[0] : {}) as RawStaffDetail
  const hours: Record<number, boolean[]> = {}
  for (const [key, value] of Object.entries(detail)) {
    if (/^[1-7]$/.test(key) && Array.isArray(value)) hours[Number(key)] = value.map(Boolean)
  }
  return {
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    unable: typeof detail.unable_service === 'string' ? detail.unable_service : '',
    workDays: list.filter((v): v is string => typeof v === 'string' && /^[1-7]$/.test(v)).map(Number),
    hours,
    vacation: Array.isArray(detail.vacation) ? detail.vacation : [],
    extraWork: Array.isArray(detail.extra_work) ? detail.extra_work : [],
  }
}
