import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/utils'

/** The salon's logo from the original site (gold seal, transparent background). */
export const LOGO_SRC = '/scraped/Logo-Milano-Nail-Spa-Flower.png'

/** The original Milano logo beside "Milano" over a small-caps locality line. */
export function Wordmark({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn('group inline-flex min-h-11 items-center gap-3', className)}>
      <Image src={LOGO_SRC} alt="" width={48} height={48} priority className="h-12 w-12 shrink-0" />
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
