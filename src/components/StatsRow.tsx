import { cn } from '@/lib/utils'

/** Figures from the client's own About copy and blog post. */
export const SITE_STATS = [
  { value: '2023', label: 'Serving since' },
  { value: '40', label: 'Spa chairs' },
  { value: '28', label: 'Nail stations' },
  { value: '40+', label: 'Professionals' },
  { value: '2,000+', label: 'Polish colors' },
]

type StatsRowProps = {
  stats?: Array<{ value: string; label: string }>
  className?: string
}

/** A ledger line of the salon's facts. */
export function StatsRow({ stats = SITE_STATS, className }: StatsRowProps) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border shadow-[var(--elev-2)] sm:grid-cols-3 lg:grid-cols-5',
        className,
      )}
    >
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          data-reveal
          className={cn(
            'flex flex-col-reverse gap-1 bg-surface px-5 py-6 sm:px-6',
            // An odd count leaves the last cell alone on two columns: let it span.
            i === stats.length - 1 && stats.length % 2 === 1 && 'col-span-2 sm:col-span-1',
          )}
        >
          <dt className="text-sm text-muted">{stat.label}</dt>
          <dd className="num text-[2.5rem] leading-none text-foreground sm:text-5xl">{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}
