import { cn } from '@/lib/utils'

type FrameProps = {
  /** arch: the house arched window. rect: a softened rectangle. */
  variant?: 'arch' | 'rect'
  /** A thin keyline inset inside the arch. */
  keyline?: boolean
  /** Rise into place on scroll (see Reveal.tsx). Off for the page opener. */
  reveal?: boolean
  className?: string
  children: React.ReactNode
}

/** A photograph's window. Size it with an aspect ratio or height in className. */
export function Frame({ variant = 'rect', keyline, reveal = true, className, children }: FrameProps) {
  return (
    <div
      data-reveal-frame={reveal ? '' : undefined}
      className={cn(
        'photo',
        variant === 'arch' ? 'arch' : 'rounded-md',
        keyline && variant === 'arch' && 'arch-keyline',
        className,
      )}
    >
      {children}
    </div>
  )
}
