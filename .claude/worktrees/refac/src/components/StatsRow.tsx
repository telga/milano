import { cn } from '@/lib/utils'

export const SITE_STATS = [
  { value: '200+', label: 'Premium Polishes' },
  { value: '15K+', label: 'Happy Clients' },
  { value: '1.3K+', label: 'Reviews' },
  { value: '4.9★', label: 'Client Rating' },
  { value: '100%', label: 'Satisfaction' },
]

type StatsRowProps = {
  stats?: Array<{ value: string; label: string }>
  className?: string
}

export function StatsRow({ stats = SITE_STATS, className }: StatsRowProps) {
  return (
    <div className={cn('grid grid-cols-2 gap-6 sm:gap-8 sm:grid-cols-3 lg:grid-cols-5', className)}>
      {stats.map((stat) => (
        <div key={stat.label} className="text-center">
          <p className="font-display text-3xl text-gold-ink sm:text-4xl md:text-5xl">{stat.value}</p>
          <p className="mt-1.5 text-[12px] uppercase tracking-[0.2em] text-muted sm:mt-2 sm:text-[12px] sm:tracking-[0.14em]">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  )
}
