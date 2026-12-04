import { cn } from '@/lib/utils'

type SectionHeadingProps = {
  eyebrow?: string
  title: string
  accent?: string
  as?: 'h1' | 'h2'
  align?: 'left' | 'center'
  aside?: React.ReactNode
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  as = 'h2',
  align = 'left',
  aside,
  className,
}: SectionHeadingProps) {
  const Tag = as
  const centered = align === 'center'

  return (
    <div
      data-reveal
      className={cn(
        'flex flex-col gap-5',
        centered && 'items-center text-center',
        aside && !centered && 'lg:flex-row lg:items-end lg:justify-between lg:gap-16',
        className,
      )}
    >
      <div className={cn('max-w-3xl', centered && 'flex flex-col items-center')}>
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <Tag className={cn('t-display text-foreground', as === 'h1' ? 't-h1' : 't-h2')}>
          {title}
          {accent && <em> {accent}</em>}
        </Tag>
      </div>
      {aside && <div className={cn('max-w-md lg:pb-2', centered && 'mx-auto')}>{aside}</div>}
    </div>
  )
}
