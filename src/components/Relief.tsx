import { cn } from '@/lib/utils'

/**
 * Blind-embossed relief — the paper embellishments pressed into the page
 * behind content, drawn from the Flower Mound seal.
 *
 * No outlines: every contour is a pair of hairlines — a highlight toward the
 * upper-left key light and a shade down-right — plus faint tonal fills for
 * sunk bands. Colours come from --relief-light / --relief-shade, so light and
 * dark themes follow.
 *
 *   seal      the Flower Mound seal: rings, lozenge beading, the M
 *   lozenge   nested diamonds, the seal's lozenge at large scale
 *   panel     a double stationery border with lozenge bosses at its corners
 *
 * Place it inside a positioned, `isolate` container; `.relief` puts it behind
 * the content and `fade` masks it into the page.
 */

type Variant = 'seal' | 'lozenge' | 'panel'
type Fade = 'radial' | 'left' | 'right' | 'bottom' | 'none'

/** Highlight up-left, shade down-right: one embossed edge. */
function Edge({ d, w = 2.8, dx = 2, shape }: { d: string; w?: number; dx?: number; shape?: string }) {
  return (
    <>
      <g transform={`translate(${-dx} ${-dx})`}>
        <path d={d} transform={shape} style={{ stroke: 'var(--relief-light)' }} strokeWidth={w} />
      </g>
      <g transform={`translate(${dx * 1.1} ${dx * 1.1})`}>
        <path d={d} transform={shape} style={{ stroke: 'var(--relief-shade)' }} strokeWidth={w} />
      </g>
    </>
  )
}

/** A small raised lozenge: a tonal face and an embossed edge. */
function Boss({ x, y, r }: { x: number; y: number; r: number }) {
  const d = `M ${x} ${y - r} L ${x + r} ${y} L ${x} ${y + r} L ${x - r} ${y} Z`
  return (
    <>
      <path d={d} style={{ fill: 'var(--relief-shade)' }} fillOpacity="0.12" stroke="none" />
      <Edge d={d} w={1.6} dx={1.2} />
    </>
  )
}

/* ── seal ─────────────────────────────────────────────── */
const circle = (r: number, cx = 500, cy = 500) =>
  `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Z`

function Seal({ monogram }: { monogram: boolean }) {
  const beads = Array.from({ length: 36 }, (_, i) => {
    const a = (i * 10 * Math.PI) / 180
    return { x: 500 + 461 * Math.cos(a), y: 500 + 461 * Math.sin(a) }
  })
  return (
    <>
      <path d={circle(470)} style={{ stroke: 'var(--relief-shade)' }} strokeWidth="14" strokeOpacity="0.28" />
      <path d={circle(330)} style={{ fill: 'var(--relief-shade)' }} fillOpacity="0.06" stroke="none" />
      {[490, 478, 446].map((r) => (
        <Edge key={r} d={circle(r)} />
      ))}
      {beads.map(({ x, y }, i) => (
        <Boss key={i} x={Number(x.toFixed(1))} y={Number(y.toFixed(1))} r={6} />
      ))}
      <Edge d={circle(330)} w={1.8} />
      <Edge d={circle(318)} w={1.4} />
      {/* The seal's side lozenges. */}
      <Boss x={112} y={500} r={18} />
      <Boss x={888} y={500} r={18} />
      {monogram && (
        <>
          <g style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }} fontSize="340" textAnchor="middle">
            <text x="497" y="607" style={{ fill: 'var(--relief-light)' }}>M</text>
            <text x="503" y="613" style={{ fill: 'var(--relief-shade)' }}>M</text>
            <text x="500" y="610" style={{ fill: 'var(--relief-face, var(--background))' }}>M</text>
          </g>
          <Edge d="M 420 680 H 580" w={1.8} />
        </>
      )}
    </>
  )
}

/* ── lozenge ──────────────────────────────────────────── */
const diamond = (i: number) => `M 500 ${i} L ${1000 - i} 500 L 500 ${1000 - i} L ${i} 500 Z`

function Lozenge() {
  return (
    <>
      <path d={diamond(24)} style={{ stroke: 'var(--relief-shade)' }} strokeWidth="18" strokeOpacity="0.28" />
      <path d={diamond(58)} style={{ fill: 'var(--relief-shade)' }} fillOpacity="0.07" stroke="none" />
      {[0, 14, 40, 54].map((i) => (
        <Edge key={i} d={diamond(i)} />
      ))}
      <Edge d={diamond(250)} w={1.8} />
      <Edge d={diamond(264)} w={1.8} />
      <Boss x={500} y={500} r={22} />
    </>
  )
}

/* ── panel ────────────────────────────────────────────── */
const PW = 1200
const PH = 800
const rectPath = (i: number) => `M ${i} ${i} H ${PW - i} V ${PH - i} H ${i} Z`

function Panel() {
  const inner = 140
  return (
    <>
      <path d={rectPath(24)} style={{ stroke: 'var(--relief-shade)' }} strokeWidth="16" strokeOpacity="0.26" />
      <path d={rectPath(46)} style={{ fill: 'var(--relief-shade)' }} fillOpacity="0.07" stroke="none" />
      {[0, 12, 34, 46].map((i) => (
        <Edge key={i} d={rectPath(i)} />
      ))}
      <Edge d={rectPath(inner)} w={1.8} />
      <Edge d={rectPath(inner + 12)} w={1.4} />
      {[
        [inner, inner],
        [PW - inner, inner],
        [inner, PH - inner],
        [PW - inner, PH - inner],
      ].map(([x, y]) => (
        <Boss key={`${x}-${y}`} x={x} y={y} r={16} />
      ))}
    </>
  )
}

const VIEWBOX: Record<Variant, string> = {
  seal: '0 0 1000 1000',
  lozenge: '-10 -10 1020 1020',
  panel: `-20 -20 ${PW + 40} ${PH + 40}`,
}

type ReliefProps = {
  variant: Variant
  /** Mask the motif into the page. */
  fade?: Fade
  /** Seal only: emboss the Milano M at the centre. */
  monogram?: boolean
  className?: string
}

export function Relief({ variant, fade = 'radial', monogram = false, className }: ReliefProps) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox={VIEWBOX[variant]}
      preserveAspectRatio="xMinYMin meet"
      className={cn('relief', fade !== 'none' && `relief-fade-${fade}`, className)}
      fill="none"
      strokeLinecap="round"
    >
      {variant === 'seal' && <Seal monogram={monogram} />}
      {variant === 'lozenge' && <Lozenge />}
      {variant === 'panel' && <Panel />}
    </svg>
  )
}
