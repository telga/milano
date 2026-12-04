import Link from 'next/link'

import { BookButton } from '@/components/BookButton'
import { Relief } from '@/components/Relief'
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
    <footer className="sheet relief-host bg-surface">
      <Relief variant="seal" className="-bottom-64 -right-56 w-[32rem] lg:-bottom-72 lg:-right-40 lg:w-[40rem]" />
      <div data-reveal className="container-luxury grid gap-10 py-14 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="letterpress font-display text-2xl font-semibold tracking-[0.16em] text-gold">MILANO NAIL SPA</p>
          <div className="rule-ornament mt-3 w-20" aria-hidden>
            <i />
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{BUSINESS.tagline}</p>
          <SocialLinks links={socialLinks} className="mt-6" />
          <div className="mt-6">
            <BookButton bookingHref={bookHref} variant="outline" label="Book Appointment" />
          </div>
        </div>

        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.28em] text-gold-ink">Explore</p>
          <ul className="space-y-2.5">
            {visibleLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.28em] text-gold-ink">Contact</p>
          <ul className="space-y-3 text-sm text-muted">
            <li>{address}</li>
            <li>
              <a href={`tel:${phone.replace(/\D/g, '')}`} className="hover:text-gold">
                {phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${email}`} className="hover:text-gold">
                {email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-luxury pb-5 text-center text-[11px] tracking-wide text-foreground/45">
        <div className="engraved mb-5" aria-hidden />
        <p>© {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</p>
        <p className="mt-1.5">
          <Link href="/privacy-policy" className="hover:text-gold">
            Privacy Policy
          </Link>
          {' · '}
          <Link href="/terms-of-service" className="hover:text-gold">
            Terms of Service
          </Link>
        </p>
        <p className="mt-1.5">Developed by <a href="https://briangn.runs-on.dev">Brian Nguyen</a></p>
      </div>
    </footer>
  )
}
