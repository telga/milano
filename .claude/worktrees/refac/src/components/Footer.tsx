import Link from 'next/link'

import { BookButton } from '@/components/BookButton'
import { SocialLinks } from '@/components/SocialLinks'
import { resolveBookingHref } from '@/lib/booking'
import { BUSINESS, NAV_LINKS } from '@/lib/constants'
import type { SiteSetting } from '@/payload-types'

type FooterProps = {
  phone?: string
  email?: string
  address?: string
  bookingHref?: string
  socialLinks?: SiteSetting['socialLinks']
  hiddenNavigationItems?: SiteSetting['hiddenNavigationItems']
}

export function Footer({
  phone = BUSINESS.phone,
  email = BUSINESS.email,
  address = BUSINESS.address,
  bookingHref,
  socialLinks,
  hiddenNavigationItems,
}: FooterProps) {
  const visibleLinks = NAV_LINKS.filter(
    (link) => !hiddenNavigationItems?.includes(link.anchor),
  )

  const bookHref = bookingHref || resolveBookingHref(null)

  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-luxury grid gap-10 py-14 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl font-semibold tracking-[0.16em] text-gold-ink">MILANO NAIL SPA</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{BUSINESS.tagline}</p>
          <SocialLinks links={socialLinks} className="mt-6" />
          <div className="mt-6">
            <BookButton bookingHref={bookHref} variant="outline" label="Book Appointment" />
          </div>
        </div>

        <div>
          <p className="eyebrow mb-4">Explore</p>
          <ul>
            {visibleLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-gold-ink-hover"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-4">Contact</p>
          <ul className="text-sm text-muted">
            <li className="py-2">{address}</li>
            <li>
              <a
                href={`tel:${phone.replace(/\D/g, '')}`}
                className="inline-flex min-h-11 items-center transition-colors hover:text-gold-ink-hover"
              >
                {phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-11 items-center break-all transition-colors hover:text-gold-ink-hover"
              >
                {email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Was text-foreground/45 — about 2.8:1 on this surface, the lowest
          contrast on the site. --muted carries 6.3:1 at the same visual weight. */}
      <div className="border-t border-border py-5 text-center text-[12px] tracking-wide text-muted">
        <p>© {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</p>
        <p className="mt-1.5">Developed by Brian Nguyen</p>
      </div>
    </footer>
  )
}
