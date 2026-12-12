'use client'

import { Check } from 'lucide-react'

import { cn } from '@/lib/utils'

type StaffOption = { id: string; name: string }

type BookingStaffStepProps = {
  /** Technicians who can do the services and are free at the picked date and time. */
  staff: StaffOption[]
  loading?: boolean
  staffMode: 'choose' | 'any'
  staffId: string | null
  onModeChange: (mode: 'choose' | 'any') => void
  onStaffSelect: (id: string, name: string) => void
}

export function BookingStaffStep({
  staff,
  loading = false,
  staffMode,
  staffId,
  onModeChange,
  onStaffSelect,
}: BookingStaffStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-2">Step 03</p>
        <h2 className="font-display text-2xl tracking-wide text-foreground">Choose Your Preference</h2>
        <p className="mt-2 text-sm text-muted">Only technicians free at your chosen time are listed.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          aria-pressed={staffMode === 'choose'}
          onClick={() => onModeChange('choose')}
          className={cn(
            'luxury-card flex items-start gap-3 p-5 text-left',
            staffMode === 'choose' && 'border-bronze ring-1 ring-bronze/25',
          )}
        >
          <span
            className={cn(
              'mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border',
              staffMode === 'choose' ? 'border-bronze bg-bronze text-on-bronze' : 'border-border-strong',
            )}
          >
            {staffMode === 'choose' ? <Check className="h-3 w-3" aria-hidden /> : null}
          </span>
          <span>
            <span className="block text-sm font-medium text-foreground">I&apos;ll choose my staff</span>
            <span className="mt-1 block text-sm text-muted">Pick your preferred technician</span>
          </span>
        </button>

        <button
          type="button"
          aria-pressed={staffMode === 'any'}
          onClick={() => onModeChange('any')}
          className={cn(
            'luxury-card flex items-start gap-3 p-5 text-left',
            staffMode === 'any' && 'border-bronze ring-1 ring-bronze/25',
          )}
        >
          <span
            className={cn(
              'mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border',
              staffMode === 'any' ? 'border-bronze bg-bronze text-on-bronze' : 'border-border-strong',
            )}
          >
            {staffMode === 'any' ? <Check className="h-3 w-3" aria-hidden /> : null}
          </span>
          <span>
            <span className="block text-sm font-medium text-foreground">Any available staff</span>
            <span className="mt-1 block text-sm text-muted">First opening that fits your time</span>
          </span>
        </button>
      </div>

      {staffMode === 'choose' && loading && (
        <p className="text-sm text-muted" role="status">
          Checking who is free at that time…
        </p>
      )}

      {staffMode === 'choose' && !loading && staff.length === 0 && (
        <p className="text-sm text-muted" role="status">
          No technician you can request is free at that time. Choose Any available staff, or go back and pick
          another time.
        </p>
      )}

      {staffMode === 'choose' && !loading && staff.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {staff.map((member) => (
            <button
              key={member.id}
              type="button"
              aria-pressed={staffId === member.id}
              onClick={() => onStaffSelect(member.id, member.name)}
              className={cn(
                'luxury-card p-4 text-left text-base transition-colors hover:border-gold/50',
                staffId === member.id && 'border-bronze bg-bronze text-on-bronze hover:border-bronze',
              )}
            >
              {member.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
