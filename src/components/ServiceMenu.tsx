'use client'

import Link from 'next/link'
import { ArrowUpRight, Phone, Search, X } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

import { BookArrow } from '@/components/BookButton'
import { buttonVariants } from '@/components/ui/button'
import { isInternalBookingHref } from '@/lib/booking'
import { bulletText, highlightRuns, matchIsVisible, searchTerms, serviceMatches } from '@/lib/serviceSearch'
import type { Service, ServiceCategory } from '@/payload-types'
import { cn, slugify } from '@/lib/utils'

/**
 * The service menu, laid out as on Milano Frisco: a search well, a category
 * index (sticky chips on phones, a sticky numbered column on desktop), and
 * each category as a ruled list of treatments that open for what's included.
 */

type Group = { category: ServiceCategory; services: Service[] }

type ServiceMenuProps = {
  groups: Group[]
  bookingHref: string
  /** Offered in the empty state when nothing matches. */
  phone?: string
}

const ALL = 'all'

function categoryAnchor(category: ServiceCategory) {
  return `cat-${category.slug || slugify(category.name)}`
}

/** "Royal Manicure - Vanilla Cappuccino" → ["Royal Manicure", "Vanilla Cappuccino"]. */
function splitName(name: string): [string, string | null] {
  const parts = name.split(/\s+[-–—]\s+/)
  return parts.length > 1 ? [parts[0], parts.slice(1).join(' — ')] : [name, null]
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Text with search hits marked. */
function Hl({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>
  return (
    <>
      {highlightRuns(text, terms).map((run, i) =>
        run.hit ? (
          <mark key={i} className="hit">
            {run.text}
          </mark>
        ) : (
          run.text
        ),
      )}
    </>
  )
}

/* ── One treatment ────────────────────────────────────── */

type EntryProps = {
  service: Service
  categoryName: string
  terms: string[]
  open: boolean
  onToggle: () => void
  bookingHref: string
}

function Entry({ service, categoryName, terms, open, onToggle, bookingHref }: EntryProps) {
  const panelId = `${useId()}-panel`
  const [title, variant] = splitName(service.name)
  const bullets = (service.bullets ?? []).map(bulletText).filter(Boolean)
  const hasDetail = Boolean(service.description || bullets.length)
  const hiddenHit = terms.length > 0 && !matchIsVisible(service, categoryName, terms)
  const duration = service.durationMinutes ? `${service.durationMinutes} min` : null
  const price = service.showPrice && service.price != null ? `$${service.price}` : null
  const external = !isInternalBookingHref(bookingHref)
  const row = 'grid w-full grid-cols-[minmax(0,1fr)_auto_2.5rem] items-start gap-x-4 py-5 text-left md:gap-x-6'

  const name = (
    <span className="min-w-0 font-display text-[1.375rem] font-medium leading-snug text-foreground sm:text-2xl">
      <Hl text={title} terms={terms} />
      {variant && (
        <em className="block text-lg text-gold-ink sm:text-xl">
          <Hl text={variant} terms={terms} />
        </em>
      )}
    </span>
  )

  const meta = (
    <span className="flex flex-col items-end pt-1 text-right">
      {price && <span className="num text-xl leading-none text-gold-ink">{price}</span>}
      {duration && <span className={cn('num text-lg leading-none', price ? 'mt-1.5 text-muted' : 'text-gold-ink')}>{duration}</span>}
    </span>
  )

  return (
    <li>
      <h3>
        {hasDetail ? (
          <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle} className={cn('group', row)}>
            {name}
            {meta}
            <span
              aria-hidden
              className={cn(
                'relative mt-0.5 h-10 w-10 rounded-full border border-border-strong transition-[transform,border-color,color] duration-300 group-hover:border-gold',
                'before:absolute before:left-1/2 before:top-1/2 before:h-px before:w-3.5 before:-translate-x-1/2 before:bg-current',
                'after:absolute after:left-1/2 after:top-1/2 after:h-3.5 after:w-px after:-translate-y-1/2 after:bg-current',
                open && 'rotate-45 border-gold text-gold-ink',
              )}
            />
          </button>
        ) : (
          <span className={row}>
            {name}
            {meta}
            <span aria-hidden />
          </span>
        )}
      </h3>

      {service.description && (
        <p className={cn('-mt-2 mb-5 max-w-2xl pr-14 text-base leading-relaxed text-muted', !open && 'line-clamp-2')}>
          <Hl text={service.description} terms={terms} />
        </p>
      )}
      {hiddenHit && !open && (
        <p className="-mt-3 pb-5 text-sm font-medium text-gold-ink">Matches inside what’s included — open for details.</p>
      )}

      <div id={panelId} hidden={!open} className="animate-fade-in pb-8">
        {bullets.length > 0 && (
          <div className="max-w-2xl">
            <p className="eyebrow">What’s included</p>
            <ul className="mt-4 grid gap-x-8 gap-y-2 text-base text-muted sm:grid-cols-2">
              {bullets.map((text, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                  <span>
                    <Hl text={text} terms={terms} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href={bookingHref}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            aria-label={`Book ${service.name}${external ? ' (opens booking in a new tab)' : ''}`}
            className={buttonVariants({ size: 'sm' })}
          >
            Book this service
            <BookArrow />
          </Link>
          {duration && <span className="text-sm text-muted">Allow {duration}</span>}
        </div>
      </div>
    </li>
  )
}

/* ── Category index ───────────────────────────────────── */

type NavItem = { id: string; label: string; count: number }

function CategoryNav({
  items,
  active,
  onSelect,
}: {
  items: NavItem[]
  active: string
  onSelect: (id: string) => void
}) {
  const stripRef = useRef<HTMLUListElement>(null)

  // Keep the selected chip in view on the phone strip.
  useEffect(() => {
    const strip = stripRef.current
    const chip = strip?.querySelector<HTMLElement>(`[data-id="${active}"]`)
    if (!strip || !chip || strip.scrollWidth <= strip.clientWidth) return
    strip.scrollTo({ left: chip.offsetLeft - 20 })
  }, [active])

  return (
    <nav aria-label="Service categories" className="sticky top-[var(--header-h)] z-30 min-w-0 lg:static lg:col-span-4 xl:col-span-3">
      {/* Phones and tablets: a sticky strip of chips. */}
      <div className="-mx-5 border-y border-border bg-background sm:-mx-8 lg:hidden">
        <ul ref={stripRef} className="flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none] sm:px-8">
          {items.map((item) => (
            <li key={item.id} data-id={item.id} className="shrink-0">
              <button
                type="button"
                aria-pressed={active === item.id}
                onClick={() => onSelect(item.id)}
                disabled={item.count === 0 && active !== item.id}
                className="chip gap-2 disabled:opacity-40"
              >
                {item.label}
                <span className="text-xs opacity-70">{item.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Desktop: a sticky numbered index. */}
      <div className="sticky top-[calc(var(--header-h)+2rem)] hidden max-h-[calc(100vh-var(--header-h)-4rem)] overflow-y-auto lg:block">
        <p className="eyebrow mb-5">Browse the menu</p>
        <ol className="ledger border-y border-border">
          {items.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={active === item.id}
                onClick={() => onSelect(item.id)}
                disabled={item.count === 0 && active !== item.id}
                className={cn(
                  'flex w-full items-baseline gap-3 py-3 text-left text-[0.9375rem] transition-colors hover:text-gold-ink disabled:cursor-default disabled:opacity-40 disabled:hover:text-foreground',
                  active === item.id ? 'text-gold-ink' : 'text-foreground',
                )}
              >
                <span className="num w-6 text-base text-gold-ink">{index === 0 ? '—' : pad(index)}</span>
                <span className={cn('flex-1 font-medium', active === item.id && 'italic')}>{item.label}</span>
                <span className="text-xs text-muted">{item.count}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}

/* ── The menu ─────────────────────────────────────────── */

export function ServiceMenu({ groups, bookingHref, phone }: ServiceMenuProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<string>(ALL)
  const [toggled, setToggled] = useState<Record<number, boolean>>({})
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const searchId = useId()

  const terms = useMemo(() => searchTerms(query), [query])
  const searching = terms.length > 0

  const matched = useMemo(
    () =>
      groups
        .filter((g) => g.services.length > 0)
        .map(({ category, services }) => ({
          category,
          anchor: categoryAnchor(category),
          services: services.filter((s) => serviceMatches(s, category.name, terms)),
        })),
    [groups, terms],
  )

  const total = matched.reduce((n, m) => n + m.services.length, 0)
  const totalAll = groups.reduce((n, g) => n + g.services.length, 0)
  const navItems = [
    { id: ALL, label: searching ? 'All results' : 'All treatments', count: total },
    ...matched.map((m) => ({ id: m.anchor, label: m.category.name, count: m.services.length })),
  ]
  const shown = matched.filter((m) => (active === ALL || m.anchor === active) && m.services.length > 0)
  const shownCount = shown.reduce((n, m) => n + m.services.length, 0)
  const activeName = matched.find((m) => m.anchor === active)?.category.name

  const bringResultsIntoView = useCallback(() => {
    const el = resultsRef.current
    if (!el || el.getBoundingClientRect().top >= 0) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
  }, [])

  const select = useCallback(
    (id: string) => {
      setActive(id)
      const url = id === ALL ? window.location.pathname + window.location.search : `#${id}`
      window.history.replaceState(null, '', url)
      bringResultsIntoView()
    },
    [bringResultsIntoView],
  )

  // Deep links (/services#cat-pedicure-services) and the home category index open that category.
  useEffect(() => {
    const anchors = groups.map((g) => categoryAnchor(g.category))
    const open = (hash: string) => {
      if (!anchors.includes(hash)) return
      setQuery('')
      setActive(hash)
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
    }
    const fromHash = () => open(decodeURIComponent(window.location.hash.slice(1)))
    const fromEvent = (event: Event) => open((event as CustomEvent<{ hash?: string }>).detail?.hash ?? '')
    fromHash()
    window.addEventListener('hashchange', fromHash)
    window.addEventListener('milano:open-service', fromEvent)
    return () => {
      window.removeEventListener('hashchange', fromHash)
      window.removeEventListener('milano:open-service', fromEvent)
    }
  }, [groups])

  const clear = () => {
    setQuery('')
    setToggled({})
    inputRef.current?.focus()
  }

  const isOpen = (service: Service, categoryName: string) =>
    toggled[service.id] ?? (searching && !matchIsVisible(service, categoryName, terms))

  if (!totalAll) {
    return <p className="lede">The service menu is coming soon. Call the salon and the team will help you choose.</p>
  }

  const status = searching
    ? `${shownCount} ${shownCount === 1 ? 'treatment matches' : 'treatments match'} “${query.trim()}”${activeName ? ` in ${activeName.toLowerCase()}` : ''}`
    : activeName
      ? `${shownCount} ${shownCount === 1 ? 'treatment' : 'treatments'} in ${activeName.toLowerCase()}`
      : `${totalAll} treatments in ${matched.length} categories`

  return (
    <div>
      <div role="search" className="mb-8 lg:mb-12 lg:grid lg:grid-cols-12 lg:gap-x-12">
        <div className="lg:col-span-8 lg:col-start-5 xl:col-span-9 xl:col-start-4">
          <label htmlFor={searchId} className="field-label">
            Find a treatment
          </label>
          <div className="search-well">
            <Search className="h-5 w-5 shrink-0 text-gold" aria-hidden />
            <input
              ref={inputRef}
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setToggled({})
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && query) {
                  e.preventDefault()
                  clear()
                }
              }}
              placeholder="Try “gel”, “dip”, “kids” or “paraffin”"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              aria-describedby={`${searchId}-status`}
            />
            {query && (
              <button
                type="button"
                onClick={clear}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden />
                Clear<span className="sr-only"> search</span>
              </button>
            )}
          </div>
          <p id={`${searchId}-status`} aria-live="polite" className="mt-3 text-sm text-muted">
            {status}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-12">
        <CategoryNav items={navItems} active={active} onSelect={select} />

        <div
          ref={resultsRef}
          className="min-w-0 scroll-mt-[calc(var(--header-h)+4.5rem)] pt-8 lg:col-span-8 lg:scroll-mt-[calc(var(--header-h)+2rem)] lg:pt-0 xl:col-span-9"
        >
          {shown.length === 0 ? (
            <div className="luxury-card px-6 py-12 text-center sm:px-12">
              <p className="t-display t-h3">
                {searching ? (
                  <>
                    Nothing on the menu matches <em>“{query.trim()}”</em>
                    {activeName ? ` in ${activeName.toLowerCase()}.` : '.'}
                  </>
                ) : (
                  'No treatments in this category yet.'
                )}
              </p>
              <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted">
                {searching && activeName && total > 0
                  ? `There ${total === 1 ? 'is 1 match' : `are ${total} matches`} in other categories.`
                  : 'Try a shorter word, or browse by category. Not sure what to choose? The team will help you decide.'}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                {searching && activeName && total > 0 ? (
                  <button type="button" onClick={() => select(ALL)} className="link-gold">
                    Show matches in all categories
                  </button>
                ) : (
                  searching && (
                    <button type="button" onClick={clear} className="link-gold">
                      Clear search
                    </button>
                  )
                )}
                {phone && (
                  <a href={`tel:${phone.replace(/\D/g, '')}`} className="link-gold">
                    <Phone className="h-4 w-4" aria-hidden /> Call {phone}
                  </a>
                )}
              </div>
            </div>
          ) : (
            shown.map(({ category, anchor, services }) => {
              const index = matched.findIndex((m) => m.anchor === anchor)
              const titleId = `${anchor}-title`
              return (
                <section
                  key={category.id}
                  id={anchor}
                  aria-labelledby={titleId}
                  className="scroll-mt-[calc(var(--header-h)+4.5rem)] pb-14 lg:scroll-mt-[calc(var(--header-h)+2rem)]"
                >
                  <header>
                    <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="num text-2xl leading-none text-gold-ink">{pad(index + 1)}</span>
                      <span className="text-sm text-muted">
                        {services.length} {searching ? (services.length === 1 ? 'match' : 'matches') : services.length === 1 ? 'treatment' : 'treatments'}
                      </span>
                    </p>
                    <h2
                      id={titleId}
                      className="mt-3 font-display text-[1.75rem] font-medium uppercase leading-tight tracking-[0.04em] text-foreground sm:text-[2rem]"
                    >
                      <Hl text={category.name} terms={terms} />
                    </h2>
                    {category.description && !searching && (
                      <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">{category.description}</p>
                    )}
                  </header>

                  <ul className="ledger mt-6 border-y border-border">
                    {services.map((service) => (
                      <Entry
                        key={service.id}
                        service={service}
                        categoryName={category.name}
                        terms={terms}
                        open={isOpen(service, category.name)}
                        onToggle={() => setToggled((t) => ({ ...t, [service.id]: !isOpen(service, category.name) }))}
                        bookingHref={bookingHref}
                      />
                    ))}
                  </ul>

                  {!searching && (
                    <Link
                      href={bookingHref}
                      {...(isInternalBookingHref(bookingHref) ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                      className="link-gold mt-6"
                    >
                      Book {category.name.toLowerCase()} <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </Link>
                  )}
                </section>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
