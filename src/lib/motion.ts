import type { CSSProperties } from 'react'

/**
 * Page-opener attributes: the element rises in from the first paint, in order
 * `i` (see `[data-load]` in globals.css). `press` settles in from a slight
 * scale instead, for the seal.
 */
export function load(i: number, kind?: 'press') {
  return {
    'data-load': kind ?? '',
    style: { '--load-i': i } as CSSProperties,
  }
}
