'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { BookButton } from '@/components/BookButton'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { resolveBookingHref } from '@/lib/booking'
import { CLASSIC_LAYOUT, NAV_LINKS, navHref } from '@/lib/constants'
import { load } from '@/lib/motion'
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

  const bookHref = bookingHref || resolveBookingHref(null)

  return (
    <header className="header-paper sticky top-0 z-50 backdrop-blur-md">
      <div className="container-luxury grid grid-cols-[1fr_auto] items-center gap-3 py-3 sm:py-4 xl:grid-cols-[auto_1fr_auto]">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="paper-boss flex h-9 w-9 shrink-0 items-center justify-center rounded-full pt-px font-display text-base font-medium text-gold sm:h-10 sm:w-10 sm:text-lg">
            M
          </span>
          <div className="min-w-0">
            <p className="letterpress truncate font-display text-[13px] font-semibold tracking-[0.18em] text-gold sm:text-[15px] sm:tracking-[0.22em]">
              MILANO NAIL SPA
            </p>
            <p className="hidden text-[9px] tracking-[0.3em] text-muted sm:block">
              FLOWER MOUND
            </p>
          </div>
        </Link>

        <nav
          className="hidden flex-nowrap items-center justify-center gap-x-4 xl:flex 2xl:gap-x-6"
          aria-label="Main"
        >
          {visibleLinks.map((link, index) => (
            <Link
              key={link.href}
              href={navHref(link, classic)}
              className="nav-link"
              aria-current={isActive(link) ? 'page' : undefined}
              {...load(index)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <ThemeToggle />
          <div className="hidden sm:block">
            <BookButton bookingHref={bookHref} variant="outline" size="sm" label="Book Now" />
          </div>
          <Button
            type="button"
            variant="utility"
            size="icon"
            className="xl:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav className="pressed-in animate-drop-in px-4 py-5 xl:hidden" aria-label="Mobile">
          <ul className="container-luxury flex flex-col px-0 sm:px-2">
            {visibleLinks.map((link) => (
              <li key={link.href} className="engraved-b">
                <Link
                  href={navHref(link, classic)}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link) ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 py-3.5 text-[13px] uppercase tracking-[0.22em] transition-colors hover:text-gold-ink',
                    isActive(link) ? 'text-gold-ink' : 'text-foreground/75',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'h-[5px] w-[5px] rotate-45 border border-gold transition-colors',
                      isActive(link) ? 'bg-gold' : 'bg-transparent opacity-60',
                    )}
                  />
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="pt-5 sm:hidden">
              <BookButton bookingHref={bookHref} variant="outline" className="w-full" label="Book Now" />
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
