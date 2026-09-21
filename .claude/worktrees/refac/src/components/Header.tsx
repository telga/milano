'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { BookButton } from '@/components/BookButton'
import { ThemeToggle } from '@/components/ThemeToggle'
import { resolveBookingHref } from '@/lib/booking'
import { CLASSIC_LAYOUT, NAV_LINKS, navHref } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { SiteSetting } from '@/payload-types'

type HeaderProps = {
  bookingHref?: string
  hiddenNavigationItems?: SiteSetting['hiddenNavigationItems']
}

export function Header({ bookingHref, hiddenNavigationItems }: HeaderProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const classic = CLASSIC_LAYOUT
  const visibleLinks = NAV_LINKS.filter(
    (link) => !hiddenNavigationItems?.includes(link.anchor),
  )

  useEffect(() => {
    if (!classic || pathname !== '/') return
    document.documentElement.style.scrollBehavior = 'smooth'
    return () => {
      document.documentElement.style.scrollBehavior = ''
    }
  }, [classic, pathname])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const isActive = (link: (typeof NAV_LINKS)[number]) => {
    if (classic && pathname === '/') {
      if (typeof window === 'undefined') return link.anchor === 'home'
      const hash = window.location.hash.replace('#', '')
      if (link.anchor === 'home') return !hash
      return hash === link.anchor
    }
    return pathname === link.href
  }

  // The active link carries an underline as well as colour: colour alone is not
  // a perceivable state change for everyone (accessibility.md › Vision).
  const linkClass = (link: (typeof NAV_LINKS)[number]) =>
    cn(
      'inline-flex min-h-11 items-center whitespace-nowrap border-b-2 text-[13px] uppercase tracking-[0.08em] transition-colors',
      isActive(link)
        ? 'border-gold-ink text-gold-ink'
        : 'border-transparent text-muted hover:text-gold-ink-hover',
    )

  const bookHref = bookingHref || resolveBookingHref(null)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-[var(--header-bg)] backdrop-blur-md">
      {/* Three columns from lg, matching the breakpoint the nav appears at —
          otherwise the nav lands in a two-column grid between lg and xl. */}
      <div className="container-luxury grid grid-cols-[1fr_auto] items-center gap-3 py-3 sm:py-4 lg:grid-cols-[auto_1fr_auto]">
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold font-display text-base text-gold-ink sm:h-10 sm:w-10 sm:text-lg">
            M
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] font-semibold tracking-[0.18em] text-gold-ink sm:text-[15px] sm:tracking-[0.22em]">
              MILANO NAIL SPA
            </p>
            <p className="hidden text-[12px] tracking-[0.14em] text-muted sm:block">FLOWER MOUND</p>
          </div>
        </Link>

        {/* Tightening tracking freed enough room to show all eight links from
            lg up; they previously collapsed to a hamburger below 1280px, so
            tablets got a menu for a nav that fits. */}
        <nav
          className="hidden flex-nowrap items-center justify-center gap-x-4 lg:flex xl:gap-x-5 2xl:gap-x-6"
          aria-label="Main"
        >
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={navHref(link, classic)}
              className={linkClass(link)}
              aria-current={isActive(link) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <ThemeToggle />
          <div className="hidden sm:block">
            <BookButton bookingHref={bookHref} size="sm" label="Book Now" />
          </div>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center border border-border text-foreground transition-colors hover:border-gold-ink hover:text-gold-ink-hover lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          className="border-t border-border bg-surface px-4 py-4 lg:hidden"
          aria-label="Mobile"
        >
          <ul className="flex flex-col">
            {visibleLinks.map((link) => (
              <li key={link.href} className="border-b border-border/60 last:border-b-0">
                <Link
                  href={navHref(link, classic)}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link) ? 'page' : undefined}
                  className={cn(
                    linkClass(link),
                    // Overrides must come after linkClass so tailwind-merge
                    // resolves in their favour. Full-width row so the whole
                    // strip is tappable, with the active marker moved to the
                    // left edge where a stacked list reads it more naturally.
                    'flex min-h-12 w-full items-center border-b-0 border-l-2 pl-3 text-[15px] tracking-[0.06em]',
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="pt-4 sm:hidden">
              <BookButton bookingHref={bookHref} className="w-full" label="Book Now" />
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
