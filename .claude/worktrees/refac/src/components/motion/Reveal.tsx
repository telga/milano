'use client'

import { m, type Variants } from 'motion/react'

import { cn } from '@/lib/utils'

/** Ease-out: quick start, long settle. Never a bounce — this is a salon, not
 *  a game. motion.md: motion should be purposeful and brief. */
const EASE = [0.22, 1, 0.36, 1] as const

const riseVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0 },
}

type RevealProps = {
  children: React.ReactNode
  className?: string
  /** Seconds to wait before starting. Ignored when nested inside a Stagger. */
  delay?: number
}

/**
 * Fades and lifts its children the first time they scroll into view.
 *
 * `once: true` matters: re-animating on every scroll past is the quickest way
 * for marketing motion to turn from hook into irritation.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <m.div
      className={cn(className)}
      variants={riseVariants}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '-72px' }}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      {children}
    </m.div>
  )
}

type StaggerProps = {
  children: React.ReactNode
  className?: string
  /** Gap between each child's start, in seconds. */
  step?: number
}

/**
 * Reveals direct {@link StaggerItem} children in sequence rather than all at once.
 *
 * Keep `step` small — past roughly 0.09s a six-card grid reads as slow rather
 * than considered, and the last card lands after the eye has moved on.
 */
export function Stagger({ children, className, step = 0.07 }: StaggerProps) {
  return (
    <m.div
      className={cn(className)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '-72px' }}
      variants={{
        hidden: {},
        shown: { transition: { staggerChildren: step } },
      }}
    >
      {children}
    </m.div>
  )
}

/**
 * One row of a {@link Stagger}. Must be a real named export rather than a
 * property hung off `Stagger`: a server component importing across the
 * 'use client' boundary receives a client-reference proxy that carries named
 * exports only, so `Stagger.Item` resolves to undefined at render time.
 */
export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <m.div
      className={cn(className)}
      variants={riseVariants}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {children}
    </m.div>
  )
}
