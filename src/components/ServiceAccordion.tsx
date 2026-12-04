'use client'

import { Phone, Search, X } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { bulletText, highlightRuns, searchTerms, serviceMatches } from '@/lib/serviceSearch'
import type { Service, ServiceCategory } from '@/payload-types'
import { slugify } from '@/lib/utils'

type ServiceAccordionProps = {
  groups: Array<{ category: ServiceCategory; services: Service[] }>
  /** Show the "Find a treatment" search above the menu. */
  searchable?: boolean
  /** Offered in the empty state when nothing matches. */
  phone?: string
}

function categoryAnchor(category: ServiceCategory) {
  return `cat-${category.slug || slugify(category.name)}`
}

function hashCategoryId() {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash.replace(/^#/, '')
  return hash.startsWith('cat-') ? hash : null
}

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

export function ServiceAccordion({ groups, searchable = false, phone }: ServiceAccordionProps) {
  const [open, setOpen] = useState<string[]>([])
  const [query, setQuery] = useState('')
  // While searching every matching category opens; this holds the ones closed by hand.
  const [collapsed, setCollapsed] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const searchId = useId()

  const terms = useMemo(() => searchTerms(query), [query])
  const searching = terms.length > 0

  const matched = useMemo(
    () =>
      groups
        .map(({ category, services }) => ({
          category,
          services: services.filter((s) => serviceMatches(s, category.name, terms)),
        }))
        .filter(({ services }) => !terms.length || services.length > 0),
    [groups, terms],
  )
  const matchedIds = matched.map(({ category }) => String(category.id))
  const shownCount = matched.reduce((n, m) => n + m.services.length, 0)
  const totalAll = groups.reduce((n, g) => n + g.services.length, 0)

  const openFromHash = useCallback(() => {
    const hash = hashCategoryId()
    if (!hash) return

    const match = groups.find(({ category }) => categoryAnchor(category) === hash)
    if (!match) return

    const value = String(match.category.id)
    setOpen((prev) => (prev.includes(value) ? prev : [...prev, value]))

    requestAnimationFrame(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [groups])

  useEffect(() => {
    openFromHash()
    window.addEventListener('hashchange', openFromHash)

    const onOpenService = (event: Event) => {
      const hash = (event as CustomEvent<{ hash?: string }>).detail?.hash
      if (!hash?.startsWith('cat-')) return
      // A category card was chosen: show the whole menu so its section exists.
      setQuery('')
      if (window.location.hash !== `#${hash}`) {
        window.location.hash = hash
      } else {
        openFromHash()
      }
    }

    window.addEventListener('milano:open-service', onOpenService)
    return () => {
      window.removeEventListener('hashchange', openFromHash)
      window.removeEventListener('milano:open-service', onOpenService)
    }
  }, [openFromHash])

  const clear = () => {
    setQuery('')
    setCollapsed([])
    inputRef.current?.focus()
  }

  if (!groups.length) {
    return <p className="text-muted">Services menu coming soon.</p>
  }

  const status = searching
    ? `${shownCount} ${shownCount === 1 ? 'treatment matches' : 'treatments match'} “${query.trim()}”`
    : `${totalAll} treatments in ${groups.length} categories`

  return (
    <div>
      {searchable && (
        <div role="search" className="mb-8 sm:mb-10">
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
                setCollapsed([])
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
      )}

      {matched.length === 0 ? (
        <div className="luxury-card px-6 py-12 text-center sm:px-12">
          <p className="t-display t-h3 relative">
            Nothing on the menu matches <em>“{query.trim()}”</em>.
          </p>
          <p className="relative mx-auto mt-4 max-w-md text-base leading-relaxed text-muted">
            Try a shorter word, or browse the full menu. Not sure what to choose? The team will
            help you decide.
          </p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <button type="button" onClick={clear} className="link-gold">
              Clear search
            </button>
            {phone && (
              <a href={`tel:${phone.replace(/\D/g, '')}`} className="link-gold">
                <Phone className="h-4 w-4" aria-hidden /> Call {phone}
              </a>
            )}
          </div>
        </div>
      ) : (
        <Accordion
          type="multiple"
          value={searching ? matchedIds.filter((id) => !collapsed.includes(id)) : open}
          onValueChange={(value) =>
            searching ? setCollapsed(matchedIds.filter((id) => !value.includes(id))) : setOpen(value)
          }
          className="w-full"
        >
          {matched.map(({ category, services }) => {
            const anchor = categoryAnchor(category)
            return (
              <AccordionItem key={category.id} value={String(category.id)} id={anchor} className="scroll-mt-28">
                <AccordionTrigger>
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <Hl text={category.name} terms={terms} />
                    {searching && (
                      <span className="font-sans text-sm font-normal normal-case tracking-normal text-muted">
                        {services.length} {services.length === 1 ? 'match' : 'matches'}
                      </span>
                    )}
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="ledger">
                    {services.map((service) => (
                      <li key={service.id} className="py-5 first:pt-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                          <h3 className="font-display text-[1.375rem] font-medium leading-snug text-foreground sm:text-2xl">
                            <Hl text={service.name} terms={terms} />
                          </h3>
                          <div className="flex items-center gap-3">
                            {service.durationMinutes ? (
                              <span className="num text-lg text-gold-ink">
                                {service.durationMinutes} min
                              </span>
                            ) : null}
                            {service.showPrice && service.price != null ? (
                              <span className="num text-lg text-gold-ink">${service.price}</span>
                            ) : null}
                          </div>
                        </div>
                        {service.description && (
                          <p className="mt-2 text-base leading-relaxed text-muted">
                            <Hl text={service.description} terms={terms} />
                          </p>
                        )}
                        {service.bullets && service.bullets.length > 0 && (
                          <ul className="mt-3 space-y-2 text-base text-muted">
                            {service.bullets.map((bullet, i) => (
                              <li key={i} className="flex gap-3">
                                <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                                <span>
                                  <Hl text={bulletText(bullet)} terms={terms} />
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      )}
    </div>
  )
}
