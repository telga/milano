'use client'

import * as Dialog from '@radix-ui/react-dialog'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, X } from 'lucide-react'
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

const pad = (n: number) => String(n).padStart(2, '0')

/** Site header, laid out as on Milano Frisco: a numbered chapter index on desktop, a Menu sheet below it. */
export function Header({ bookingHref, phone = BUSINESS.phone, hiddenNavigationItems }: HeaderProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const classic = CLASSIC_LAYOUT
  const visibleLinks = NAV_LINKS.filter((link) => !hiddenNavigationItems?.includes(link.anchor))
  const contactLink = NAV_LINKS.find((link) => link.anchor === 'contact')!

  useEffect(() => {
    if (!classic || pathname !== '/') return
    document.documentElement.style.scrollBehavior = 'smooth'
    return () => {
      document.documentElement.style.scrollBehavior = ''
    }
  }, [classic, pathname])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (link: (typeof NAV_LINKS)[number]) => {
    if (classic && pathname === '/') {
      if (typeof window === 'undefined') return link.anchor === 'home'
      const hash = window.location.hash.replace('#', '')
      if (link.anchor === 'home') return !hash
      return hash === link.anchor
    }
    return link.href === '/' ? pathname === '/' : pathname === link.href || pathname.startsWith(`${link.href}/`)
  }

  const bookHref = bookingHref || resolveBookingHref(null)

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b border-border transition-shadow duration-300',
        scrolled && 'shadow-[0_10px_30px_-22px_rgb(0_0_0/0.35)]',
      )}
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-background/90 backdrop-blur-md" />
      <div className="container-luxury flex h-[var(--header-h)] items-center justify-between gap-6">
        <Wordmark className="shrink-0" />

        {/* Desktop: a chapter index, a small gold number set over each label. */}
        <nav aria-label="Main" className="hidden items-center gap-5 xl:flex 2xl:gap-8">
          {visibleLinks.map((link, index) => (
            <Link
              key={link.href}
              href={navHref(link, classic)}
              aria-current={isActive(link) ? 'page' : undefined}
              className="nav-chapter"
            >
              <span className="nav-chapter-no" aria-hidden>
                {pad(index + 1)}
              </span>
              <span className="nav-chapter-label">{link.label}</span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {/* Only where the full nav shows; wherever Menu shows, booking lives in the menu. */}
          <div className="hidden xl:block">
            <BookButton bookingHref={bookHref} size="sm" label="Book Now" />
          </div>

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <Button type="button" variant="utility" className="min-h-11 gap-3 px-5 text-sm xl:hidden">
                <span className="flex w-5 flex-col gap-[5px]" aria-hidden>
                  <span className="h-px w-full bg-current" />
                  <span className="h-px w-3/5 bg-current" />
                </span>
                Menu
              </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="animate-fade-in fixed inset-0 z-[90] bg-black/30" />
              <Dialog.Content
                aria-describedby={undefined}
                className="animate-fade-in fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-background md:inset-y-0 md:left-auto md:w-[34rem] md:border-l md:border-border md:shadow-[var(--elev-3)]"
              >
                <div className="container-luxury flex h-[var(--header-h)] shrink-0 items-center justify-between md:px-10">
                  <Dialog.Title className="eyebrow">Menu</Dialog.Title>
                  <Dialog.Close asChild>
                    <Button type="button" variant="utility" size="icon" aria-label="Close menu">
                      <X className="h-4 w-4" aria-hidden />
                    </Button>
                  </Dialog.Close>
                </div>

                <nav aria-label="Site" className="container-luxury flex-1 md:px-10">
                  <ol className="border-t border-border">
                    {visibleLinks.map((link, index) => (
                      <li
                        key={link.href}
                        className="animate-rise-in border-b border-border"
                        style={{ animationDelay: `${60 + index * 35}ms`, animationFillMode: 'backwards' }}
                      >
                        <Link
                          href={navHref(link, classic)}
                          onClick={() => setOpen(false)}
                          aria-current={isActive(link) ? 'page' : undefined}
                          className="group flex items-baseline gap-5 py-4 transition-colors hover:text-gold-ink"
                        >
                          <span className="num w-6 text-base text-gold-ink">{pad(index + 1)}</span>
                          <span
                            className={cn(
                              'font-display text-[2.4rem] font-medium leading-none tracking-[-0.01em] transition-transform duration-300 group-hover:translate-x-1.5',
                              isActive(link) && 'italic text-gold-ink',
                            )}
                          >
                            {link.label}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </nav>

                <div className="container-luxury grid gap-6 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] md:px-10">
                  <BookButton bookingHref={bookHref} size="lg" className="w-full" label="Book an Appointment" />
                  <div className="grid gap-1 text-sm text-muted">
                    <a href={`tel:${phone.replace(/\D/g, '')}`} className="text-foreground hover:text-gold-ink">
                      {phone}
                    </a>
                    <p>{BUSINESS.address}</p>
                    <Link
                      href={navHref(contactLink, classic)}
                      onClick={() => setOpen(false)}
                      className="mt-2 inline-flex items-center gap-1 font-medium text-foreground hover:text-gold-ink"
                    >
                      Hours & directions <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  )
}
