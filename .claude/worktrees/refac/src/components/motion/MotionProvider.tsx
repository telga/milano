'use client'

import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'

/**
 * Wraps the frontend tree so every motion component honours the OS
 * "reduce motion" setting.
 *
 * The `prefers-reduced-motion` block in globals.css only neutralises CSS
 * animations and transitions — it cannot reach transforms that Motion applies
 * imperatively via JS. `reducedMotion="user"` makes Motion drop transform and
 * layout animations itself while leaving opacity changes intact, so content
 * still resolves to its final state instead of vanishing.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {/* LazyMotion + `m` restricts us to the DOM animation feature set.
          Measured on this app it does NOT cut First Load JS (175 kB either
          way) — a dynamic `features` import made it worse, 204 kB, by
          splitting a chunk Next still counts. It stays for `strict`, which
          makes the full `motion` component throw and so stops a later import
          from quietly pulling in layout/drag/3D features we never use. */}
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  )
}
