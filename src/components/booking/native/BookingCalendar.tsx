'use client'

import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'

import { localDateIso, parseIsoDateLocal } from '@/lib/abc-booking/slots'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function formatBookingDate(iso: string): string {
  return parseIsoDateLocal(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

type BookingCalendarProps = {
  value: string | null
  /** Bookable days (ISO). Everything else is disabled. */
  openDays: string[]
  onChange: (iso: string) => void
}

/** Tap-friendly month calendar that opens from a date button; only bookable days can be picked. */
export function BookingCalendar({ value, openDays, onChange }: BookingCalendarProps) {
  const [open, setOpen] = useState(false)
  const first = parseIsoDateLocal(value ?? openDays[0] ?? localDateIso())
  const [month, setMonth] = useState(new Date(first.getFullYear(), first.getMonth(), 1))
  const bookable = new Set(openDays)
  const today = parseIsoDateLocal(localDateIso())
  const lastOpen = openDays.at(-1)
  const lastMonth = lastOpen ? parseIsoDateLocal(lastOpen) : today

  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1)
  const canNext = month < new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1)
  const lead = month.getDay()
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = Array.from({ length: lead + daysInMonth }, (_, i) =>
    i < lead ? null : new Date(month.getFullYear(), month.getMonth(), i - lead + 1),
  )

  return (
    <div>
      <button
        type="button"
        id="booking-date"
        aria-expanded={open}
        aria-controls="booking-calendar"
        onClick={() => setOpen((v) => !v)}
        className="luxury-card flex min-h-12 w-full max-w-xs items-center gap-3 px-4 text-left text-base"
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-gold-ink" aria-hidden />
        <span className={value ? 'text-foreground' : 'text-muted'}>
          {value ? formatBookingDate(value) : 'Choose a date'}
        </span>
      </button>

      {open && (
        <div id="booking-calendar" className="luxury-card mt-2 w-full max-w-sm p-4">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              disabled={!canPrev}
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
              className="grid h-11 w-11 place-items-center text-muted transition-colors hover:text-foreground disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <p className="num text-lg text-foreground" aria-live="polite">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
            <button
              type="button"
              aria-label="Next month"
              disabled={!canNext}
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
              className="grid h-11 w-11 place-items-center text-muted transition-colors hover:text-foreground disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => (
              <span key={day} className="pb-1 text-[10px] uppercase tracking-[0.14em] text-muted">
                {day}
              </span>
            ))}
            {cells.map((day, i) => {
              if (!day) return <span key={`blank-${i}`} />
              const iso = localDateIso(day)
              const enabled = bookable.has(iso)
              const selected = iso === value
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={!enabled}
                  aria-pressed={selected}
                  aria-label={formatBookingDate(iso)}
                  onClick={() => {
                    onChange(iso)
                    setOpen(false)
                  }}
                  className={cn(
                    'num h-11 text-base transition-colors',
                    enabled && !selected && 'text-foreground hover:bg-gold/10',
                    !enabled && 'text-muted/40 line-through',
                    selected && 'bg-bronze text-on-bronze',
                  )}
                >
                  {day.getDate()}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
