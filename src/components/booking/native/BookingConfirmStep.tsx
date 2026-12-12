'use client'

import { CircleCheck } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Button } from '@/components/ui/button'
import type { NativeBookingState } from '@/lib/bookingFlow'

import { formatBookingDate } from './BookingCalendar'

type BookingConfirmStepProps = {
  state: NativeBookingState
  fallbackUrl: string
  /** Salon phone, shown on the success box for changes. */
  phone?: string
  onSubmit: () => void
  onFallback?: () => void
  submitting: boolean
  submitted?: boolean
}

export function BookingConfirmStep({
  state,
  fallbackUrl,
  phone,
  onSubmit,
  onFallback,
  submitting,
  submitted,
}: BookingConfirmStepProps) {
  const selected = state.services.filter((s) => state.serviceIds.includes(s.id))
  const successRef = useRef<HTMLDivElement>(null)

  // Bring the success box into view and to screen readers once the request is sent.
  // Jump, not glide: the page's global smooth scroll gets cut short as the step buttons unmount.
  useEffect(() => {
    if (!submitted) return
    successRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    successRef.current?.focus({ preventScroll: true })
  }, [submitted])

  if (submitted) {
    const details: Array<[string, string]> = [
      ['Services', selected.map((s) => s.name).join(', ') || '—'],
      ['When', state.date && state.time ? `${formatBookingDate(state.date)} · ${state.time}` : '—'],
      ['Staff', state.staffName || 'Any available'],
      ['Name', state.name],
      ['Phone', state.phone],
    ]
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="luxury-card mx-auto max-w-xl scroll-mt-24 border-gold/50 p-6 text-center outline-none sm:p-10"
      >
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-bronze text-on-bronze">
          <CircleCheck className="h-7 w-7" aria-hidden />
        </span>
        <p className="eyebrow mt-4">Request received</p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-foreground">Request sent</h2>
        {/* The front desk confirms each booking by hand (ABC auto-confirm is off). */}
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-foreground">
          Your appointment request is in. Milano Nail Spa will confirm by SMS.
        </p>

        <dl className="ledger mt-8 border-y border-border text-left text-base">
          {details.map(([label, value]) => (
            <div key={label} className="flex gap-4 py-3">
              <dt className="w-24 shrink-0 text-[11px] uppercase tracking-[0.14em] text-muted">{label}</dt>
              <dd className="min-w-0 text-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        {phone ? (
          <p className="mt-6 text-base text-muted">
            Need to change it? Call{' '}
            <a href={`tel:${phone.replace(/\D/g, '')}`} className="link-gold">
              {phone}
            </a>
            .
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-2">Step 05</p>
        <h2 className="font-display text-2xl tracking-wide text-foreground">Review & Confirm</h2>
        <p className="mt-2 text-sm text-muted">
          Double-check your selections. Milano Nail Spa will confirm your appointment by text message.
        </p>
      </div>

      <div className="luxury-card space-y-3 p-5 text-sm">
        <p>
          <span className="text-muted">Services: </span>
          {selected.map((s) => s.name).join(', ') || '—'}
        </p>
        <p>
          <span className="text-muted">Clients: </span>
          {state.guestCount}
        </p>
        <p>
          <span className="text-muted">Staff: </span>
          {state.staffName || (state.staffMode === 'any' ? 'Any available' : '—')}
        </p>
        <p>
          <span className="text-muted">When: </span>
          {state.date && state.time ? `${formatBookingDate(state.date)} · ${state.time}` : '—'}
        </p>
        <p>
          <span className="text-muted">Contact: </span>
          {state.name} · {state.phone}
        </p>
        {state.comment ? (
          <p>
            <span className="text-muted">Notes: </span>
            {state.comment}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" onClick={onSubmit} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Request Appointment'}
        </Button>
        <Button asChild variant="outline">
          <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" onClick={onFallback}>
            Complete on ABC Salon instead
          </a>
        </Button>
      </div>
    </div>
  )
}
