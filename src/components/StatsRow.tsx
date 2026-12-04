import { cn } from '@/lib/utils'

/** Figures from the client's own About copy and blog post. */
export const SITE_STATS = [
  { value: '2023', label: 'Serving Since' },
  { value: '40', label: 'Spa Chairs' },
  { value: '28', label: 'Nail Stations' },
  { value: '40+', label: 'Professionals' },
  { value: '2,000+', label: 'Polish Colors' },
]

type StatsRowProps = {
  stats?: Array<{ value: string; label: string }>
  className?: string
}

export function StatsRow({ stats = SITE_STATS, className }: StatsRowProps) {
  return (
    <div className={cn('grid grid-cols-2 gap-6 sm:gap-8 sm:grid-cols-3 lg:grid-cols-5', className)}>
      {stats.map((stat) => (
        <div key={stat.label} data-reveal className="stat-cell text-center">
          <p className="letterpress font-display text-3xl font-medium text-gold sm:text-4xl md:text-5xl">
            {stat.value}
          </p>
          <p className="mt-1.5 text-[9px] uppercase tracking-[0.2em] text-muted sm:mt-2 sm:text-[10px] sm:tracking-[0.24em]">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  )
}
