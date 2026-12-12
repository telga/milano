import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { parseStaff } from '../../src/lib/abc-booking/employees.ts'
import {
  canDoServices,
  computeAvailableSlots,
  freeStaffAt,
  isBookingDayOpen,
  isStaffOnDuty,
  toAbcDate,
} from '../../src/lib/abc-booking/slots.ts'

// ABC grid: 26 half-hours from 8:00 AM. Working 9:30 AM - 7:00 PM = slots 3..21.
const workday = Array.from({ length: 26 }, (_, i) => i >= 3 && i < 22)
const grid = Object.fromEntries(['1', '2', '3', '4', '5', '6', '7'].map((d) => [d, workday]))

// Sat Dec 5 2026 = ABC weekday 7, Sun Dec 6 = 1, Mon Dec 7 = 2.
const paul = parseStaff('Paul', [
  { ...grid, unable_service: 'EE FS', vacation: [{ from: '12/07/2026', to: '12/07/2026' }] },
  '2', '3', '5', '6', '7',
])
const ann = parseStaff('Ann', [{ ...grid, unable_service: 'GX BG' }, '1', '3', '4', '5', '6', '7'])
const hours = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((d) => [d, { from: '09:30 AM', to: '07:00 PM' }]))

describe('ABC staff rules', () => {
  it('parses work days, unable codes and vacations from the ABC entry', () => {
    assert.deepEqual(paul.workDays, [2, 3, 5, 6, 7])
    assert.equal(paul.unable, 'EE FS')
    assert.equal(paul.vacation.length, 1)
  })

  it('hides staff who cannot do a picked service', () => {
    assert.equal(canDoServices(ann, ['MANI']), true)
    assert.equal(canDoServices(ann, ['MANI', 'GX']), false)
  })

  it('follows work days and vacations', () => {
    assert.equal(isStaffOnDuty(paul, new Date(2026, 11, 5)), true) // Saturday
    assert.equal(isStaffOnDuty(paul, new Date(2026, 11, 6)), false) // Sunday off
    assert.equal(isStaffOnDuty(paul, new Date(2026, 11, 7)), false) // vacation
  })

  it('only opens days the requested technician works', () => {
    const input = { hoursByDay: hours, staff: [paul, ann], staffName: 'Paul' }
    assert.equal(isBookingDayOpen(new Date(2026, 11, 5), input), true)
    assert.equal(isBookingDayOpen(new Date(2026, 11, 6), input), false)
    assert.equal(isBookingDayOpen(new Date(2026, 11, 6), { ...input, staffName: null }), true) // Ann works
  })

  it("keeps a technician's times inside their working hours and outside their bookings", () => {
    const result = computeAvailableSlots({
      dateIso: '2026-12-05',
      now: new Date(2026, 11, 1),
      durationMinutes: 30,
      hoursByDay: hours,
      staff: [paul, ann],
      staffName: 'Paul',
      staffAppointments: [{ hour: '11:00 AM', duration: 60 }],
    })
    const times = result.slots.map((s) => s.time)
    assert.equal(times[0], '09:30 AM')
    assert.ok(!times.includes('10:45 AM') && !times.includes('11:30 AM'))
    assert.ok(times.includes('10:30 AM') && times.includes('12:00 PM'))
    assert.equal(times.at(-1), '06:30 PM')
  })

  it('closes a day the requested technician is off', () => {
    const result = computeAvailableSlots({
      dateIso: '2026-12-06',
      now: new Date(2026, 11, 1),
      durationMinutes: 30,
      hoursByDay: hours,
      staff: [paul, ann],
      staffName: 'Paul',
    })
    assert.equal(result.open, false)
  })

  it('lists only technicians free at the picked time', () => {
    const base = { dateIso: '2026-12-05', now: new Date(2026, 11, 1), durationMinutes: 30, hoursByDay: hours, staff: [paul, ann] }
    // Saturday: both work. Paul is booked 11:00-12:00, Ann is free.
    const booked = { Paul: [{ hour: '11:00 AM', duration: 60 }] }
    assert.deepEqual(freeStaffAt(base, '11:30 AM', booked), ['Ann'])
    assert.deepEqual(freeStaffAt(base, '01:00 PM', booked).sort(), ['Ann', 'Paul'])
    // Outside everyone's hours (they start 9:30).
    assert.deepEqual(freeStaffAt(base, '09:00 AM', booked), [])
  })

  it('pads ABC dates', () => {
    assert.equal(toAbcDate('2026-12-06'), '12/06/2026')
  })
})
