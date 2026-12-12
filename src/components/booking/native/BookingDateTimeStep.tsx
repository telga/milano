'use client'

import { localDateIso } from '@/lib/abc-booking/slots'
import type { AvailabilitySlot, TimeBand } from '@/lib/abc-booking/types'
import { cn } from '@/lib/utils'

import { BookingCalendar } from './BookingCalendar'

type BookingDateTimeStepProps = {
  date: string | null
  time: string | null
  loading?: boolean
  open?: boolean | null
  hours?: { from: string; to: string }
  slots: AvailabilitySlot[]
  /** Bookable days (ISO) for the calendar; null while loading. */
  openDays: string[] | null
  onDateChange: (date: string) => void
  onTimeChange: (slot: AvailabilitySlot) => void
}

const BANDS: Array<{ id: TimeBand; label: string }> = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
]

export function BookingDateTimeStep({
  date,
  time,
  loading,
  open,
  hours,
  slots,
  openDays,
  onDateChange,
  onTimeChange,
}: BookingDateTimeStepProps) {
  // ABC's "next available date": the first bookable day after the one picked (or after today).
  const from = date ?? localDateIso()
  const nextOpen = openDays?.find((day) => day > from)

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-2">Step 02</p>
        <h2 className="font-display text-2xl tracking-wide text-foreground">Date & Time</h2>
        <p className="mt-2 text-sm text-muted">Pick a day, then choose an available time.</p>
      </div>

      <div className="space-y-3">
        <label htmlFor="booking-date" className="field-label">
          Appointment date
        </label>
        {openDays ? (
          <>
            <BookingCalendar value={date} openDays={openDays} onChange={onDateChange} />
            {nextOpen ? (
              <button type="button" onClick={() => onDateChange(nextOpen)} className="link-gold">
                Next available date
              </button>
            ) : (
              <p className="text-sm text-muted">No open dates in the next few weeks. Please call the salon.</p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted">Loading open dates…</p>
        )}
      </div>

      {!date && <p className="text-sm text-muted">Select a date to load available times.</p>}

      {date && loading && <p className="text-sm text-muted">Loading available times…</p>}

      {date && !loading && open === false && (
        <p className="text-sm text-muted">
          No openings on this date — the salon is closed or fully booked. Try the next available date.
        </p>
      )}

      {date && !loading && open && hours && (
        <p className="text-xs uppercase tracking-[0.18em] text-muted">
          Open {hours.from} – {hours.to}
        </p>
      )}

      {date && !loading && open && slots.length === 0 && (
        <p className="text-sm text-muted">No remaining times this day. Try another date.</p>
      )}

      {date && !loading && slots.length > 0 && (
        <div className="space-y-6">
          {BANDS.map((band) => {
            const bandSlots = slots.filter((slot) => slot.band === band.id)
            if (!bandSlots.length) return null
            return (
              <div key={band.id}>
                <h3 className="mb-3 text-sm font-medium text-gold-ink">{band.label}</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {bandSlots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      aria-pressed={time === slot.time}
                      onClick={() => onTimeChange(slot)}
                      className={cn(
                        'luxury-card num px-3 py-2.5 text-center text-base transition-colors hover:border-gold/50',
                        time === slot.time && 'border-bronze bg-bronze text-on-bronze hover:border-bronze',
                      )}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
