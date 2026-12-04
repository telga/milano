import { cn } from '@/lib/utils'

type FrameProps = {
  /** petal: the house shape, two opposite corners swept round. rect: softened. */
  variant?: 'petal' | 'rect'
  /** An offset colour plate behind the photo that drifts on scroll. */
  plate?: boolean
  /** Rise into place on scroll (see Reveal.tsx). Off for the page opener. */
  reveal?: boolean
  /** Size the frame here (aspect ratio, width). */
  className?: string
  children: React.ReactNode
}

/** A raised photograph. The picture is next/image with `fill`. */
export function Frame({ variant = 'rect', plate, reveal = true, className, children }: FrameProps) {
  return (
    <div
      data-reveal-frame={reveal ? '' : undefined}
      className={cn('frame', variant === 'petal' && 'frame-petal', plate && 'frame-plate', className)}
    >
      <div className="photo">{children}</div>
    </div>
  )
}
