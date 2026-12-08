'use client'

import Link from 'next/link'
import {
  ArrowUpRight,
  Droplet,
  Droplets,
  Flower2,
  Footprints,
  Gem,
  Hand,
  Heart,
  Layers,
  Palette,
  Plus,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

import type { ServiceCategory } from '@/payload-types'
import { cn, slugify } from '@/lib/utils'

type GridItem = {
  title: string
  description: string
  href: string
  icon: LucideIcon
}

const FALLBACK_CATEGORIES: Array<{ name: string; description: string }> = [
  { name: 'Manicure', description: 'Classic to luxury manicures tailored to perfection.' },
  { name: 'Gel Manicure', description: 'Long-lasting shine with premium gel polishes.' },
  { name: 'Pedicure', description: 'Relaxing pedicures for healthy, beautiful feet.' },
  { name: 'Gel Pedicure', description: 'Durable gel finish that keeps your feet flawless.' },
  { name: 'Nail Enhancements', description: 'Acrylic, builder gel & more for stunning results.' },
  { name: 'Nail Art', description: 'Custom nail art designed to express your style.' },
  { name: 'Additionals', description: 'Add-on services to elevate your experience.' },
  { name: 'Kids Services', description: 'Special care for our little guests.' },
]

const FALLBACK_DESCRIPTIONS = new Map(
  FALLBACK_CATEGORIES.map((item) => [item.name.toLowerCase(), item.description]),
)

function iconFor(name: string): LucideIcon {
  const key = name.toLowerCase()
  if (key.includes('pedicure')) return key.includes('gel') ? Droplets : Footprints
  if (key.includes('manicure')) return key.includes('gel') ? Droplet : Hand
  if (key.includes('art') || key.includes('design')) return Palette
  if (key.includes('acrylic') || key.includes('enhance') || key.includes('extension')) return Layers
  if (key.includes('kid') || key.includes('child')) return Heart
  if (key.includes('add') || key.includes('extra')) return Plus
  if (key.includes('wax') || key.includes('lash') || key.includes('brow')) return Flower2
  if (key.includes('special') || key.includes('luxury')) return Sparkles
  return Gem
}

type ServiceIconGridProps = {
  categories?: ServiceCategory[]
  basePath?: string
  hideIcons?: boolean
  /** Show only the first n categories (home page preview). */
  limit?: number
  /** Phones only: show the first n of those, without descriptions, so the preview stays short. */
  mobileLimit?: number
}

function categoryHref(basePath: string, slug: string) {
  if (basePath.includes('#')) return `/#cat-${slug}`
  return `${basePath}#cat-${slug}`
}

/** The treatment index: a numbered ledger of categories, two columns on wide screens. */
export function ServiceIconGrid({
  categories,
  basePath = '/services',
  hideIcons = false,
  limit,
  mobileLimit,
}: ServiceIconGridProps) {
  const all: GridItem[] = categories?.length
    ? categories.map((category) => ({
        title: category.name,
        description:
          category.description || FALLBACK_DESCRIPTIONS.get(category.name.toLowerCase()) || '',
        href: categoryHref(basePath, category.slug || slugify(category.name)),
        icon: iconFor(category.name),
      }))
    : FALLBACK_CATEGORIES.map((item) => ({
        title: item.name,
        description: item.description,
        href: categoryHref(basePath, slugify(item.name)),
        icon: iconFor(item.name),
      }))
  const items = typeof limit === 'number' ? all.slice(0, limit) : all

  return (
    <ol className="grid border-t border-border md:grid-cols-2 md:gap-x-12">
      {items.map((item, index) => {
        const hash = item.href.includes('#') ? item.href.split('#')[1] : null

        return (
          <li
            key={item.title}
            data-reveal
            className={cn('border-b border-border', mobileLimit != null && index >= mobileLimit && 'max-md:hidden')}
          >
            <Link
              href={item.href}
              className="group -mx-3 flex min-h-[4.5rem] items-center gap-4 rounded-lg px-3 py-5 transition-[background-color,box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:bg-surface hover:shadow-[var(--elev-2)] sm:gap-5"
              onClick={() => {
                if (!hash?.startsWith('cat-')) return
                window.dispatchEvent(new CustomEvent('milano:open-service', { detail: { hash } }))
              }}
            >
              <span className="num w-8 shrink-0 text-lg text-gold-ink">
                {String(index + 1).padStart(2, '0')}
              </span>
              {!hideIcons && <item.icon className="h-5 w-5 shrink-0 text-gold" aria-hidden />}
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[1.375rem] font-medium uppercase leading-tight tracking-[0.04em] text-foreground transition-colors group-hover:text-gold-ink sm:text-2xl">
                  {item.title}
                </span>
                {item.description && (
                  <span className={cn('mt-1 block text-[0.9375rem] leading-snug text-muted', mobileLimit != null && 'max-md:hidden')}>
                    {item.description}
                  </span>
                )}
              </span>
              <ArrowUpRight
                className="h-5 w-5 shrink-0 text-muted transition-[color,translate] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-ink"
                aria-hidden
              />
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
