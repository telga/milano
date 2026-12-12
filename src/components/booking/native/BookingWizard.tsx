'use client'

import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { useCallback, useEffect, useReducer, useState } from 'react'

import { Button } from '@/components/ui/button'
import { canDoServices, localDateIso } from '@/lib/abc-booking/slots'
import type { AvailabilitySlot } from '@/lib/abc-booking/types'
import {
  canContinue,
  estimateDuration,
  initialNativeBookingState,
  maxGuestCountForStaff,
  nativeBookingReducer,
  nextStep,
  prevStep,
  type CartService,
  type NativeBookingStep,
} from '@/lib/bookingFlow'
import { trackClientEvent } from '@/lib/metrics/client'

import { BookingConfirmStep } from './BookingConfirmStep'
import { BookingDateTimeStep } from './BookingDateTimeStep'
import { BookingDetailsStep } from './BookingDetailsStep'
import { BookingHero } from './BookingHero'
import { BookingOrderSummary } from './BookingOrderSummary'
import { BookingProgress } from './BookingProgress'
import { BookingServiceStep } from './BookingServiceStep'
import { BookingStaffStep } from './BookingStaffStep'

type BookingWizardProps = {
  phone?: string
  fallbackUrl: string
  submitEnabled?: boolean
}

type StaffOption = { id: string; name: string; unable: string }

export function BookingWizard({ phone, fallbackUrl, submitEnabled = false }: BookingWizardProps) {
  const [state, dispatch] = useReducer(nativeBookingReducer, initialNativeBookingState)
  const [staff, setStaff] = useState<StaffOption[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [slots, setSlots] = useState<AvailabilitySlot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [dayOpen, setDayOpen] = useState<boolean | null>(null)
  const [dayHours, setDayHours] = useState<{ from: string; to: string } | undefined>()
  const [openDays, setOpenDays] = useState<string[] | null>(null)
  // Technicians free at the picked date and time, keyed by what they were checked for.
  const [freeStaff, setFreeStaff] = useState<{ key: string; names: string[] } | null>(null)
  const [freeStaffLoading, setFreeStaffLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      dispatch({ type: 'SET_LOADING', loading: true })
      try {
        const [sessionRes, servicesRes] = await Promise.all([
          fetch('/api/booking/session', { method: 'POST' }),
          fetch('/api/booking/services'),
        ])

        if (!sessionRes.ok || !servicesRes.ok) {
          throw new Error('Could not load booking data')
        }

        const sessionJson = (await sessionRes.json()) as {
          sessionId: string
          staff: StaffOption[]
        }
        const servicesJson = (await servicesRes.json()) as {
          services: CartService[]
          categories: string[]
        }

        if (cancelled) return

        dispatch({ type: 'SET_SESSION', sessionId: sessionJson.sessionId })
        dispatch({ type: 'SET_SERVICES', services: servicesJson.services })
        setStaff(sessionJson.staff)
        setCategories(servicesJson.categories)
      } catch {
        if (!cancelled) {
          dispatch({
            type: 'SET_ERROR',
            error: 'Booking is temporarily unavailable. Please use ABC Salon directly.',
          })
          trackClientEvent({ type: 'booking_fallback', status: 'forced', path: '/book' })
        }
      } finally {
        if (!cancelled) dispatch({ type: 'SET_LOADING', loading: false })
      }
    }

    void bootstrap()
    return () => {
      cancelled = true
    }
  }, [])

  const maxGuestCount = maxGuestCountForStaff(staff.length)

  // Like ABC: only technicians who can do every picked service, and (once a time is picked) are free then.
  const pickedInits = state.services.filter((s) => state.serviceIds.includes(s.id)).map((s) => s.init)
  const duration = estimateDuration(state.services, state.serviceIds) || 30
  const freeStaffKey = state.date && state.time ? `${state.date}|${state.time}|${duration}|${state.guestCount}` : null
  const freeNames = freeStaff && freeStaff.key === freeStaffKey ? freeStaff.names : null
  const eligibleStaff = staff.filter(
    (member) => canDoServices(member, pickedInits) && (!freeNames || freeNames.includes(member.name)),
  )
  const staffStillEligible =
    !state.staffId || ((freeNames !== null || !freeStaffKey) && eligibleStaff.some((m) => m.id === state.staffId))

  useEffect(() => {
    if (!staffStillEligible) dispatch({ type: 'SET_STAFF', staffId: null, staffName: null })
  }, [staffStillEligible])

  useEffect(() => {
    if (state.guestCount > maxGuestCount) {
      dispatch({ type: 'SET_GUEST_COUNT', count: maxGuestCount, max: maxGuestCount })
    }
  }, [maxGuestCount, state.guestCount])

  const loadAvailability = useCallback(
    async (
      date: string | null,
      sessionId: string | null,
      serviceIds: string[],
      durationMinutes: number,
      guestCount: number,
      selectedTime: string | null,
    ) => {
      if (!sessionId) return
      setSlotsLoading(true)
      dispatch({ type: 'SET_ERROR', error: null })
      try {
        const res = await fetch('/api/booking/availability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            // No day picked yet: today's request still returns the open days for the calendar.
            date: date ?? localDateIso(),
            serviceIds,
            durationMinutes,
            guestCount,
          }),
        })
        const json = (await res.json()) as {
          error?: string
          open?: boolean
          hours?: { from: string; to: string }
          slots?: AvailabilitySlot[]
          openDays?: string[]
        }
        if (!res.ok) throw new Error(json.error || 'Availability check failed')
        setOpenDays(json.openDays ?? [])
        if (!date) return
        const nextSlots = json.slots ?? []
        setDayOpen(json.open ?? true)
        setDayHours(json.hours)
        setSlots(nextSlots)
        if (selectedTime && !nextSlots.some((slot) => slot.time === selectedTime)) {
          dispatch({ type: 'CLEAR_TIME' })
        }
      } catch {
        setSlots([])
        setDayOpen(null)
        dispatch({
          type: 'SET_ERROR',
          error: 'Could not load available times. Try another day or book on ABC Salon.',
        })
      } finally {
        setSlotsLoading(false)
      }
    },
    [],
  )

  const onDateStep = state.step === 'datetime'
  useEffect(() => {
    if (!onDateStep || !state.sessionId) return
    void loadAvailability(
      state.date,
      state.sessionId,
      state.serviceIds,
      duration,
      state.guestCount,
      state.time,
    )
    // state.time is passed through so a vanished slot can be cleared; changing the pick should not refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- omit state.time
  }, [loadAvailability, onDateStep, state.date, state.guestCount, state.serviceIds, duration, state.sessionId])

  // Drop a picked day once it's no longer open (e.g. the party grew).
  useEffect(() => {
    if (state.date && openDays && !openDays.includes(state.date)) dispatch({ type: 'CLEAR_DATE' })
  }, [openDays, state.date])

  const onStaffStep = state.step === 'staff'
  useEffect(() => {
    if (!onStaffStep || !freeStaffKey || freeNames) return
    let cancelled = false
    setFreeStaffLoading(true)
    fetch('/api/booking/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: state.date,
        time: state.time,
        durationMinutes: duration,
        guestCount: state.guestCount,
      }),
    })
      .then(async (res) => {
        const json = (await res.json()) as { staff?: string[]; error?: string }
        if (!res.ok) throw new Error(json.error || 'Staff check failed')
        if (!cancelled) setFreeStaff({ key: freeStaffKey, names: json.staff ?? [] })
      })
      .catch(() => {
        if (!cancelled) {
          dispatch({
            type: 'SET_ERROR',
            error: 'Could not check which staff are free. You can still choose Any available staff.',
          })
        }
      })
      .finally(() => {
        if (!cancelled) setFreeStaffLoading(false)
      })
    return () => {
      cancelled = true
    }
    // freeNames is derived from freeStaff/freeStaffKey; refetch only when the key changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on what the check was made for
  }, [onStaffStep, freeStaffKey])

  useEffect(() => {
    trackClientEvent({ type: 'booking_step', step: state.step, path: '/book' })
  }, [state.step])

  const goNext = useCallback(async () => {
    if (!canContinue(state)) return
    const following = nextStep(state.step)
    if (!following) return
    dispatch({ type: 'SET_STEP', step: following })
  }, [state])

  const goBack = useCallback(() => {
    const previous = prevStep(state.step)
    if (previous) dispatch({ type: 'SET_STEP', step: previous })
  }, [state.step])

  const handleSubmit = useCallback(async () => {
    if (!state.sessionId) return
    setSubmitting(true)
    dispatch({ type: 'SET_ERROR', error: null })

    if (!submitEnabled) {
      // Demo mode: show success without actually sending to ABC Salon.
      await new Promise((r) => setTimeout(r, 600))
      setSubmitted(true)
      setSubmitting(false)
      return
    }

    try {
      const res = await fetch('/api/booking/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: state.sessionId,
          serviceIds: state.serviceIds,
          staffId: state.staffId,
          date: state.date,
          timeBand: state.timeBand,
          time: state.time,
          name: state.name,
          phone: state.phone,
          comment: state.comment,
          staffName: state.staffName,
          guestCount: state.guestCount,
        }),
      })

      const json = (await res.json()) as {
        error?: string
        fallbackUrl?: string
        ok?: boolean
        message?: string
      }

      if (!res.ok) {
        dispatch({
          type: 'SET_ERROR',
          error: json.error || 'Could not send the appointment. Please try ABC Salon booking.',
        })
        if (res.status !== 429 && json.fallbackUrl) {
          trackClientEvent({ type: 'booking_fallback', status: 'forced', path: '/book' })
          window.open(json.fallbackUrl, '_blank', 'noopener,noreferrer')
        }
        return
      }

      setSubmitted(true)
      dispatch({ type: 'SET_ERROR', error: null })
    } catch {
      dispatch({ type: 'SET_ERROR', error: 'Submission failed. Please try ABC Salon booking.' })
    } finally {
      setSubmitting(false)
    }
  }, [state, submitEnabled])

  const showNav = state.step !== 'confirm' && !submitted
  const continueButton = (className?: string) => (
    <Button
      type="button"
      className={className}
      onClick={() => void goNext()}
      disabled={!canContinue(state) || state.loading}
    >
      Continue
      <ArrowRight className="h-4 w-4" aria-hidden />
    </Button>
  )

  const renderStep = (step: NativeBookingStep) => {
    switch (step) {
      case 'service':
        return (
          <BookingServiceStep
            services={state.services}
            categories={categories}
            selectedIds={state.serviceIds}
            guestCount={state.guestCount}
            maxGuestCount={maxGuestCount}
            onToggle={(service) => {
              dispatch({ type: 'TOGGLE_SERVICE', service })
              if (!state.serviceIds.includes(service.id)) {
                trackClientEvent({
                  type: 'service_select',
                  serviceKey: service.name,
                  category: service.displayCategory || service.category,
                  path: '/book',
                })
              }
            }}
            onGuestCountChange={(count) =>
              dispatch({ type: 'SET_GUEST_COUNT', count, max: maxGuestCount })
            }
          />
        )
      case 'datetime':
        return (
          <BookingDateTimeStep
            date={state.date}
            time={state.time}
            loading={slotsLoading}
            open={dayOpen}
            hours={dayHours}
            slots={slots}
            openDays={openDays}
            onDateChange={(date) => dispatch({ type: 'SET_DATE', date })}
            onTimeChange={(slot) => dispatch({ type: 'SET_TIME', time: slot.time, band: slot.band })}
          />
        )
      case 'staff':
        return (
          <BookingStaffStep
            staff={freeNames ? eligibleStaff : []}
            loading={freeStaffLoading || (Boolean(freeStaffKey) && !freeNames)}
            staffMode={state.staffMode}
            staffId={state.staffId}
            onModeChange={(mode) => dispatch({ type: 'SET_STAFF_MODE', mode })}
            onStaffSelect={(id, name) => dispatch({ type: 'SET_STAFF', staffId: id, staffName: name })}
          />
        )
      case 'details':
        return (
          <BookingDetailsStep
            name={state.name}
            phone={state.phone}
            comment={state.comment}
            onChange={(fields) => dispatch({ type: 'SET_DETAILS', ...fields })}
          />
        )
      case 'confirm':
        return (
          <BookingConfirmStep
            state={state}
            fallbackUrl={fallbackUrl}
            phone={phone}
            onSubmit={() => void handleSubmit()}
            onFallback={() => trackClientEvent({ type: 'booking_fallback', status: 'click', path: '/book' })}
            submitting={submitting}
            submitted={submitted}
          />
        )
      default:
        return null
    }
  }

  return (
    <>
      <BookingHero phone={phone} />
      <BookingProgress current={state.step} />

      <section className="section-pad">
        <div className="container-luxury">
          {!submitted && (
            // Always offer ABC's own booking page, even while ours works.
            <div className="band mb-8 flex flex-col gap-5 rounded-lg p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="eyebrow mb-2">Also available</p>
                <p className="font-display text-2xl tracking-wide text-on-bronze">
                  Book on ABC Salon
                </p>
                <p className="mt-1 max-w-md text-sm text-muted">
                  Prefer the salon&apos;s usual booking page? Book the same appointment directly on ABC
                  Salon.
                </p>
              </div>
              <Button asChild size="lg" className="w-full justify-center sm:w-auto">
                <a
                  href={fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClientEvent({ type: 'booking_fallback', status: 'click', path: '/book' })}
                >
                  Book on ABC Salon
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Button>
            </div>
          )}

          {state.error && (
            <div className="mb-6 border border-gold/40 bg-gold/5 px-4 py-3 text-sm text-foreground" role="alert">
              {state.error}{' '}
              <a
                href={fallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-gold"
                onClick={() => trackClientEvent({ type: 'booking_fallback', status: 'click', path: '/book' })}
              >
                Open ABC Salon booking
              </a>
            </div>
          )}

          {state.loading && !state.services.length ? (
            <p className="text-center text-sm text-muted">Loading booking options…</p>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
              <div className="min-w-0">
                {renderStep(state.step)}

                {showNav && (
                  <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
                    {prevStep(state.step) ? (
                      <Button type="button" variant="outline" onClick={goBack}>
                        <ArrowLeft className="h-4 w-4" aria-hidden />
                        Back
                      </Button>
                    ) : null}
                    {continueButton()}
                  </div>
                )}
              </div>

              <BookingOrderSummary
                state={state}
                className="hidden lg:flex"
                action={showNav ? continueButton('w-full justify-center') : undefined}
              />
            </div>
          )}

          <p className="mt-8 text-center text-sm leading-relaxed text-muted lg:hidden">
            Milano Nail Spa will confirm your appointment by text message.
          </p>
        </div>
      </section>
    </>
  )
}
