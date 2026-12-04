import { cn } from '@/lib/utils'

/**
 * Hallmark corner ornaments for a framed card: an outer gold hairline bracket,
 * an inner blind-embossed bracket, and the seal's lozenge in the angle. Each
 * corner is the same shape mirrored into place, while the light offset stays
 * upper-left so every corner reads as raised.
 *
 * Drop inside any positioned container; it sits behind content and ignores
 * the pointer. Size with `--corner-size`, inset with `--corner-inset`.
 */
const S = 48
const OUTER = 'M 2 30 V 2 H 30'
const INNER = 'M 7 20 V 7 H 20'
const LOZENGE = 'M 13 9.5 L 16.5 13 L 13 16.5 L 9.5 13 Z'

const MIRROR = {
  tl: undefined,
  tr: `matrix(-1 0 0 1 ${S} 0)`,
  bl: `matrix(1 0 0 -1 0 ${S})`,
  br: `matrix(-1 0 0 -1 ${S} ${S})`,
} as const

type Corner = keyof typeof MIRROR

function Piece({ corner }: { corner: Corner }) {
  const shape = MIRROR[corner]
  return (
    <svg
      viewBox={`0 0 ${S} ${S}`}
      className={cn('corner', `corner-${corner}`)}
      fill="none"
      strokeLinecap="round"
      focusable="false"
    >
      {/* Embossed inner bracket: highlight up-left, shade down-right. */}
      <g transform="translate(-0.7 -0.7)">
        <path d={INNER} transform={shape} style={{ stroke: 'var(--highlight)' }} strokeWidth={1.2} />
      </g>
      <g transform="translate(0.8 0.8)">
        <path d={INNER} transform={shape} style={{ stroke: 'var(--edge-shade)' }} strokeWidth={1.2} />
      </g>
      <path
        d={OUTER}
        transform={shape}
        style={{ stroke: 'var(--gold)' }}
        strokeOpacity="0.75"
        strokeWidth={1}
      />
      <path d={LOZENGE} transform={shape} style={{ fill: 'var(--gold)' }} fillOpacity="0.8" />
    </svg>
  )
}

export function Corners({ className, only }: { className?: string; only?: Corner[] }) {
  const corners: Corner[] = only ?? ['tl', 'tr', 'bl', 'br']
  return (
    <span aria-hidden className={cn('corners', className)}>
      {corners.map((c) => (
        <Piece key={c} corner={c} />
      ))}
    </span>
  )
}
