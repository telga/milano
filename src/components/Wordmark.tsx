import Link from 'next/link'

import { cn } from '@/lib/utils'

/** "Milano" over a small-caps locality line, with the founding mark. */
export function Wordmark({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn('group inline-flex min-h-11 items-center gap-3', className)}>
      <span
        aria-hidden
        className={cn(
          'arch flex h-11 w-9 items-end justify-center border pb-1 font-display text-xl leading-none',
          inverted ? 'border-on-green/40 text-on-green' : 'border-gold/60 text-gold-ink',
        )}
      >
        M
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-[1.625rem] font-semibold tracking-[0.01em]',
            inverted ? 'text-on-green' : 'text-foreground',
          )}
        >
          Milano
        </span>
        <span
          className={cn(
            'mt-1 text-xs font-medium uppercase tracking-[0.16em]',
            inverted ? 'text-on-green-muted' : 'text-muted',
          )}
        >
          Nail Spa · Flower Mound
        </span>
      </span>
    </Link>
  )
}
