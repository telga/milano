'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'

/**
 * Scroll and route load-ins (the Milano Frisco motion system, on the browser's
 * own Web Animations API and IntersectionObserver, so no animation library).
 * Every reveal is opacity and transform only, on the compositor.
 *
 * Server components opt in with plain attributes:
 *   data-reveal        a block that rises into place
 *   data-reveal-frame  a picture frame: it rises a little further while its
 *                      photograph settles from a slight enlargement
 *
 * The page opener (`data-load`, `.load-frame`) is animated by CSS from the very
 * first paint instead, so the hero never waits on JavaScript.
 *
 * Content is visible in the server HTML. On the first load anything already on
 * screen stays as painted; after a client navigation the new page's on-screen
 * blocks are animated in before the first paint. Whatever enters later is
 * batched per frame and staggered in reading order. Without JS, or with
 * reduced motion, nothing is ever hidden.
 */
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const STEP = 80
/** A long batch (a grid scrolled into view at once) stops staggering here. */
const MAX_STEPS = 8

function play(nodes: HTMLElement[], start = 0) {
  if (!nodes.length) return
  nodes.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
  const compact = window.matchMedia('(max-width: 1023px)').matches

  nodes.forEach((node, i) => {
    const delay = start + Math.min(i, MAX_STEPS) * STEP
    const frame = node.hasAttribute('data-reveal-frame')
    const rise = frame ? (compact ? 16 : 28) : compact ? 12 : 18
    node.classList.add('is-in')

    // `backwards` fill: the start state holds through the delay; once done, nothing holds.
    node.animate(
      [
        { opacity: 0, transform: `translateY(${rise}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: ((compact ? 0.65 : 0.9) + (frame ? 0.2 : 0)) * 1000, delay, easing: EASE, fill: 'backwards' },
    )

    const photo = frame ? node.querySelector<HTMLElement>('.gilt-inner img, .mount-print img') : null
    photo?.animate([{ transform: `scale(${compact ? 1.04 : 1.08})` }, { transform: 'scale(1)' }], {
      duration: compact ? 1100 : 1600,
      delay,
      easing: EASE,
      fill: 'backwards',
    })
  })
}

export function RevealRoot() {
  const pathname = usePathname()
  const firstLoad = useRef(true)

  useLayoutEffect(() => {
    const initial = firstLoad.current
    firstLoad.current = false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in), [data-reveal-frame]:not(.is-in)'),
    )
    const fold = window.innerHeight * 0.92
    const onScreen = nodes.filter((node) => node.getBoundingClientRect().top < fold)

    if (initial) {
      // Already painted from the server HTML: leave it exactly as it is.
      for (const node of onScreen) node.classList.add('is-in')
    }
    document.documentElement.classList.add('reveal-on')
    // After a client navigation this runs before paint, so nothing flashes.
    if (!initial) play(onScreen, 100)

    // Entries that arrive together (one scroll frame) are staggered as a group.
    let batch: HTMLElement[] = []
    let frame = 0
    const flush = () => {
      frame = 0
      play(batch)
      batch = []
    }
    const later = nodes.filter((node) => !onScreen.includes(node))
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          observer.unobserve(entry.target)
          batch.push(entry.target as HTMLElement)
          frame ||= requestAnimationFrame(flush)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    for (const node of later) observer.observe(node)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [pathname])

  return null
}
