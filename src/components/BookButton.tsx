import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { isInternalBookingHref } from '@/lib/booking'
import { cn } from '@/lib/utils'

type BookButtonProps = {
  className?: string
  variant?: 'default' | 'outline' | 'slate'
  size?: 'default' | 'sm' | 'lg'
  label?: string
  /** Resolved destination from resolveBookingHref(settings). */
  bookingHref: string
}

/** A fine hairline arrow, drawn to sit with the tracked caps. */
function BookArrow() {
  return (
    <svg viewBox="0 0 18 10" className="btn-arrow" fill="none" aria-hidden focusable="false">
      <path
        d="M0.5 5H16.5M12.75 1.25L16.5 5L12.75 8.75"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function BookButton({
  className,
  variant = 'default',
  size = 'default',
  label = 'Book Now',
  bookingHref,
}: BookButtonProps) {
  const internal = isInternalBookingHref(bookingHref)

  return (
    <Button asChild variant={variant} size={size} className={cn(className)}>
      {internal ? (
        <Link href={bookingHref}>
          {label}
          <BookArrow />
        </Link>
      ) : (
        <Link href={bookingHref} target="_blank" rel="noopener noreferrer">
          {label}
          <BookArrow />
        </Link>
      )}
    </Button>
  )
}
