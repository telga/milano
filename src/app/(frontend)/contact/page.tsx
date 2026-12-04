import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react'

import { BookButton } from '@/components/BookButton'
import { ContactForm } from '@/components/ContactForm'
import { PageHero } from '@/components/SiteImage'
import { SectionHeading } from '@/components/SectionHeading'
import { SocialLinks } from '@/components/SocialLinks'
import { resolveBookingHref } from '@/lib/booking'
import { BUSINESS } from '@/lib/constants'
import { getServiceCategories, getSiteSettings, getSlotsMapSafe } from '@/lib/data'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'Contact',
  'Visit Milano Nail Spa at 5801 Long Prairie Road, Flower Mound, TX. Call (214) 513-4800.',
)

export default async function ContactPage() {
  const [settings, slots, categories] = await Promise.all([
    getSiteSettings().catch(() => null),
    getSlotsMapSafe(),
    getServiceCategories().catch(() => []),
  ])

  const phone = settings?.phone || BUSINESS.phone
  const email = settings?.email || BUSINESS.email
  const address = settings?.address || BUSINESS.address
  const hours = settings?.hours || [
    { label: 'Mon – Sat', value: '9:00 AM – 7:00 PM' },
    { label: 'Sunday', value: '10:00 AM – 5:00 PM' },
  ]
  const serviceNames = categories.map((category) => category.name)
  const bookingHref = resolveBookingHref(settings)

  const rows = [
    { icon: Phone, label: 'Call', value: phone, href: `tel:${phone.replace(/\D/g, '')}` },
    { icon: Mail, label: 'Email', value: email, href: `mailto:${email}` },
    { icon: MapPin, label: 'Visit', value: address, href: BUSINESS.mapsUrl, external: true },
  ]

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Get in Touch"
        subtitle="Call, write, or simply stop by. We're on Long Prairie Road in Flower Mound."
        slot={slots['contact-hero']}
      >
        <BookButton bookingHref={bookingHref} label="Book Appointment" className="w-full sm:w-auto" />
      </PageHero>

      <section className="section-pad">
        <div className="container-luxury grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <SectionHeading eyebrow="No. 01" title="Visit" accent="Us." />
            <ul className="mt-8 border-t border-border">
              {rows.map(({ icon: Icon, label, value, href, external }) => (
                <li key={label} className="border-b border-border">
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group flex items-center gap-4 py-5"
                  >
                    <Icon className="h-5 w-5 shrink-0 text-gold" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-muted">{label}</span>
                      <span className="block break-words text-lg text-foreground group-hover:text-gold-ink">{value}</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-muted group-hover:text-gold-ink" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <h3 className="flex items-center gap-3 text-base font-medium">
                <Clock className="h-5 w-5 text-gold" aria-hidden />
                Business Hours
              </h3>
              <dl className="mt-4 border-t border-border">
                {hours.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-6 border-b border-border py-4">
                    <dt className="text-base text-muted">{row.label}</dt>
                    <dd className="num text-xl text-foreground">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <SocialLinks links={settings?.socialLinks} className="mt-8" />
          </div>

          <div>
            <SectionHeading eyebrow="No. 02" title="Send a" accent="Message." />
            <p data-reveal className="lede mt-5 max-w-md">
              Prefer to write first? Tell us how we can help and we&apos;ll get back to you.
            </p>
            <div className="mt-8">
              <ContactForm email={email} services={serviceNames} />
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Map" className="border-t border-border">
        <iframe
          title="Milano Nail Spa location map"
          src="https://maps.google.com/maps?q=5801+Long+Prairie+Road+Suite+680+Flower+Mound+TX+75028&output=embed"
          className="h-[22rem] w-full border-0 grayscale sm:h-[28rem]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  )
}
