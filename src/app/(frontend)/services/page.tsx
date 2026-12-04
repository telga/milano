import { BookButton } from '@/components/BookButton'
import { SectionHeading } from '@/components/SectionHeading'
import { ServiceAccordion } from '@/components/ServiceAccordion'
import { PageHero } from '@/components/SiteImage'
import { resolveBookingHref } from '@/lib/booking'
import { BUSINESS } from '@/lib/constants'
import { getServicesByCategory, getSiteSettings, getSlotsMapSafe } from '@/lib/data'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'Services',
  'Full menu of manicures, pedicures, dip powder, acrylic, gel, lashes, and waxing services.',
)

export default async function ServicesPage() {
  const [groups, settings, slots] = await Promise.all([
    getServicesByCategory().catch(() => []),
    getSiteSettings().catch(() => null),
    getSlotsMapSafe(),
  ])

  const bookingHref = resolveBookingHref(settings)

  return (
    <>
      <PageHero
        eyebrow="The Menu"
        title="Services"
        subtitle="Every ritual we offer, from express manicures to the Champagne & Rose volcano pedicure."
        slot={slots['services-hero']}
      >
        <BookButton bookingHref={bookingHref} label="Book Appointment" className="w-full sm:w-auto" />
      </PageHero>

      <section id="menu" className="section-pad">
        <div className="container-luxury max-w-4xl">
          <SectionHeading eyebrow="Every Ritual" title="Complete" accent="Menu." className="mb-10" />
          <ServiceAccordion groups={groups} searchable phone={settings?.phone || BUSINESS.phone} />
          <div className="mt-12 flex justify-center">
            <BookButton bookingHref={bookingHref} size="lg" label="Book Appointment" className="w-full sm:w-auto" />
          </div>
        </div>
      </section>
    </>
  )
}
