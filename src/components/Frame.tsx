import { cn } from '@/lib/utils'

type FrameProps = {
  /**
   * gilt: the moulded frame — card moulding, channel, gold-foil trim, sunk well.
   * mount: a print on a raised mat with a gold hairline.
   */
  variant?: 'gilt' | 'mount'
  /** The frame stands proud of the page with a soft contact shadow. */
  offset?: boolean
  /**
   * The picture fills the frame's height. Use when the frame is sized by
   * min-height or by its container rather than by an aspect ratio on the inner.
   */
  fill?: boolean
  /** A slimmer mat, for tiles in a grid (mount only). */
  slim?: boolean
  /** Rise into place on scroll (see Reveal.tsx). Off for the page opener. */
  reveal?: boolean
  className?: string
  /** Sizing for the picture well, e.g. an aspect ratio. */
  innerClassName?: string
  children: React.ReactNode
}

/** Photo framing ported from Milano Frisco, on Flower Mound's card and foil. */
export function Frame({
  variant = 'gilt',
  offset,
  fill,
  slim,
  reveal = true,
  className,
  innerClassName,
  children,
}: FrameProps) {
  return (
    <div
      data-reveal-frame={reveal ? '' : undefined}
      className={cn(
        variant,
        'frame-hover',
        slim && 'mount-slim',
        fill && 'frame-fill',
        offset && 'offset-stack',
        className,
      )}
    >
      <div className={cn(variant === 'gilt' ? 'gilt-inner' : 'mount-print', innerClassName)}>
        {children}
      </div>
    </div>
  )
}
