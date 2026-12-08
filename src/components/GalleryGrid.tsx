'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

import { coverSizes, getMediaAlt, getMediaUrl } from '@/lib/media'
import type { GalleryItem } from '@/payload-types'
import { cn } from '@/lib/utils'

type GalleryGridProps = {
  items: GalleryItem[]
  className?: string
  showFilters?: boolean
  limit?: number
}

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Manicure', value: 'manicure' },
  { label: 'Pedicure', value: 'pedicure' },
  { label: 'Nail Art', value: 'nail-art' },
  { label: 'Enhancements', value: 'enhancements' },
] as const

function matchesFilter(item: GalleryItem, filter: string) {
  if (filter === 'all') return true
  const haystack = `${item.category || ''} ${item.caption || ''}`.toLowerCase()
  if (filter === 'nail-art') return haystack.includes('nail') || haystack.includes('art') || item.category === 'nail-art'
  if (filter === 'manicure') return haystack.includes('mani')
  if (filter === 'pedicure') return haystack.includes('pedi')
  if (filter === 'enhancements') {
    return (
      haystack.includes('acrylic') ||
      haystack.includes('enhance') ||
      haystack.includes('extension') ||
      haystack.includes('dip')
    )
  }
  return true
}

export function GalleryGrid({
  items,
  className,
  showFilters = false,
  limit,
}: GalleryGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [filter, setFilter] = useState<string>('all')

  const filtered = useMemo(() => {
    const next = showFilters ? items.filter((item) => matchesFilter(item, filter)) : items
    return typeof limit === 'number' ? next.slice(0, limit) : next
  }, [items, filter, showFilters, limit])

  const count = filtered.length
  const step = (delta: number) =>
    setActiveIndex((i) => (i === null ? i : (i + delta + count) % count))

  useEffect(() => {
    if (activeIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null)
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i === null ? i : (i + 1) % count))
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i === null ? i : (i - 1 + count) % count))
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [activeIndex, count])

  if (!items.length) {
    return <p className="text-center text-muted">Gallery photos coming soon.</p>
  }

  return (
    <>
      {showFilters && (
        <div className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mb-10 sm:flex-wrap sm:px-0">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
              className="chip"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-center text-muted">No gallery photos in this category yet.</p>
      ) : (
        <div className={cn('grid grid-flow-dense grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4', className)}>
          {filtered.map((item, index) => {
            const src = getMediaUrl(item.image)
            const alt = getMediaAlt(item.image, item.caption || 'Gallery image')
            return (
              <button
                key={item.id}
                data-reveal
                type="button"
                aria-label={`Open photo ${index + 1} of ${filtered.length}`}
                className={cn(
                  'photo lift rounded-lg shadow-[var(--elev-1)]',
                  // Every fifth photo takes a tall slot so the wall reads as a mosaic, not a grid.
                  index % 5 === 0 ? 'row-span-2 aspect-[1/2]' : 'aspect-square',
                )}
                onClick={() => setActiveIndex(index)}
              >
                <span className="absolute inset-0">
                  <Image
                    src={src}
                    alt={alt}
                    fill
                    className="object-cover"
                    sizes={coverSizes(
                      '(max-width:768px) 50vw, (max-width:1024px) 33vw, 25vw',
                      item.image,
                      index % 5 === 0 ? 1 / 2 : 1,
                    )}
                  />
                </span>
              </button>
            )
          })}
        </div>
      )}

      {activeIndex !== null && filtered[activeIndex] && (
        <div
          className="animate-fade-in fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-full text-white hover:bg-white/10"
            onClick={() => setActiveIndex(null)}
            aria-label="Close photo"
          >
            <X className="h-7 w-7" />
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                className="absolute bottom-6 left-1/2 flex h-12 w-12 -translate-x-[120%] items-center justify-center rounded-full border border-white/30 text-white hover:bg-white/10 sm:bottom-auto sm:left-4 sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2"
                onClick={(e) => {
                  e.stopPropagation()
                  step(-1)
                }}
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                className="absolute bottom-6 left-1/2 flex h-12 w-12 translate-x-[20%] items-center justify-center rounded-full border border-white/30 text-white hover:bg-white/10 sm:bottom-auto sm:left-auto sm:right-4 sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2"
                onClick={(e) => {
                  e.stopPropagation()
                  step(1)
                }}
                aria-label="Next photo"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <Image
            src={getMediaUrl(filtered[activeIndex].image)}
            alt={getMediaAlt(filtered[activeIndex].image)}
            width={1200}
            height={1600}
            className="max-h-[78vh] w-auto rounded-sm object-contain sm:max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}
