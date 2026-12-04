'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Phone, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { BookButton } from '@/components/BookButton'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { Wordmark } from '@/components/Wordmark'
import { resolveBookingHref } from '@/lib/booking'
import { BUSINESS, CLASSIC_LAYOUT, NAV_LINKS, navHref } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { SiteSetting } from '@/payload-types'

type HeaderProps = {
  bookingHref?: string
  phone?: string
  hiddenNavigationItems?: SiteSetting['hiddenNavigationItems']
}

export function Header({ bookingHref, phone = BUSINESS.phone, hiddenNavigationItems }: HeaderProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const classic = CLASSIC_LAYOUT
  const visibleLinks = NAV_LINKS.filter((link) => !hiddenNavigationItems?.includes(link.anchor))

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

  // The drawer covers the page; lock scroll and close on Escape while open.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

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
    <header className="sticky top-0 z-50 border-b border-border shadow-[0_10px_30px_-22px_rgb(0_0_0/0.35)]">
      {/* Blur on its own layer: backdrop-filter on the header itself would trap
          the fixed mobile drawer inside the header's box. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-background/90 backdrop-blur-md" />
      <div className="container-luxury flex h-[var(--header-h)] items-center justify-between gap-4">
        <Wordmark />

        <nav className="hidden items-center gap-7 xl:flex" aria-label="Main">
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={navHref(link, classic)}
              className="nav-link"
              aria-current={isActive(link) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden sm:block">
            <BookButton bookingHref={bookHref} size="sm" label="Book Now" />
          </div>
          <Button
            type="button"
            variant="utility"
            size="icon"
            className="xl:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="animate-fade-in fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col overflow-y-auto bg-background xl:hidden"
        >
          <ul className="container-luxury flex-1 py-4">
            {visibleLinks.map((link, i) => (
              <li key={link.href} className="border-b border-border">
                <Link
                  href={navHref(link, classic)}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link) ? 'page' : undefined}
                  className={cn(
                    'flex items-baseline gap-4 py-4 font-display text-[2rem] leading-tight transition-colors',
                    isActive(link) ? 'text-gold-ink' : 'text-foreground hover:text-gold-ink',
                  )}
                >
                  <span className="num w-7 text-base text-muted">{String(i + 1).padStart(2, '0')}</span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="container-luxury grid gap-3 border-t border-border py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <BookButton bookingHref={bookHref} size="lg" className="w-full" label="Book an Appointment" />
            <Button asChild variant="outline" size="lg" className="w-full">
              <a href={`tel:${phone.replace(/\D/g, '')}`}>
                <Phone className="h-4 w-4" aria-hidden />
                Call {phone}
              </a>
            </Button>
          </div>
        </nav>
      )}
    </header>
  )
}
