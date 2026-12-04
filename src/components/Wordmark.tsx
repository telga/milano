import Link from 'next/link'

import { cn } from '@/lib/utils'

/** "Milano" over a small-caps locality line, with the founding mark. */
export function Wordmark({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn('group inline-flex min-h-11 items-center gap-3', className)}>
      <span
        aria-hidden
        className={cn(
          'petal flex h-10 w-10 items-center justify-center border font-display text-xl leading-none [--petal:1rem_0.15rem]',
          inverted ? 'border-on-bronze/40 text-on-bronze' : 'border-gold/60 text-gold-ink',
        )}
      >
        M
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-[1.625rem] font-semibold tracking-[0.01em]',
            inverted ? 'text-on-bronze' : 'text-foreground',
          )}
        >
          Milano
        </span>
        <span
          className={cn(
            'mt-1 text-xs font-medium uppercase tracking-[0.16em]',
            inverted ? 'text-on-bronze-muted' : 'text-muted',
          )}
        >
          Nail Spa · Flower Mound
        </span>
      </span>
    </Link>
  )
}
