import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { BookButton } from '@/components/BookButton'
import { SocialLinks } from '@/components/SocialLinks'
import { Wordmark } from '@/components/Wordmark'
import { resolveBookingHref } from '@/lib/booking'
import { BUSINESS, NAV_LINKS } from '@/lib/constants'
import type { SiteSetting } from '@/payload-types'

type FooterProps = {
  phone?: string
  email?: string
  address?: string
  bookingHref?: string
  socialLinks?: SiteSetting['socialLinks']
  hours?: SiteSetting['hours']
  hiddenNavigationItems?: SiteSetting['hiddenNavigationItems']
}

export function Footer({
  phone = BUSINESS.phone,
  email = BUSINESS.email,
  address = BUSINESS.address,
  bookingHref,
  socialLinks,
  hours = BUSINESS.hours,
  hiddenNavigationItems,
}: FooterProps) {
  const visibleLinks = NAV_LINKS.filter((link) => !hiddenNavigationItems?.includes(link.anchor))
  const bookHref = bookingHref || resolveBookingHref(null)

  return (
    <footer className="band">
      <div className="container-luxury py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <Wordmark inverted />
            <p className="t-display t-h3 mt-8 max-w-sm text-on-bronze">
              The original Milano, <em>since 2023.</em>
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <BookButton bookingHref={bookHref} label="Book an Appointment" />
              <SocialLinks links={socialLinks} />
            </div>
          </div>

          <div>
            <p className="eyebrow">Contact</p>
            <ul className="mt-5 space-y-3 text-base text-on-bronze-muted">
              <li>
                <a
                  href={BUSINESS.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 text-on-bronze hover:underline"
                >
                  {address}
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0" aria-hidden />
                </a>
              </li>
              <li>
                <a href={`tel:${phone.replace(/\D/g, '')}`} className="inline-flex min-h-11 items-center text-on-bronze hover:underline">
                  {phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center break-all hover:text-on-bronze hover:underline">
                  {email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow">Business Hours</p>
            <dl className="mt-5 space-y-3 text-base">
              {hours?.map((row) => (
                <div key={row.label}>
                  <dt className="text-on-bronze-muted">{row.label}</dt>
                  <dd className="num text-lg text-on-bronze">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow">Explore</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6">
              {visibleLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-base text-on-bronze-muted transition-colors hover:text-on-bronze"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-border pt-6 text-sm text-on-bronze-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/privacy-policy" className="inline-flex min-h-11 items-center hover:text-on-bronze">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="inline-flex min-h-11 items-center hover:text-on-bronze">
              Terms of Service
            </Link>
            <span className="inline-flex min-h-11 items-center">
              Developed by&nbsp;
              <a
                href="https://briangn.runs-on.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-gold-light underline decoration-gold-light/80 underline-offset-[3px] transition-colors hover:text-on-bronze hover:decoration-on-bronze"
              >
                Brian B.P. Nguyen
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}
