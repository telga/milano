import { BookButton } from '@/components/BookButton'
import { SectionHeading } from '@/components/SectionHeading'
import { ServiceAccordion } from '@/components/ServiceAccordion'
import { ServiceIconGrid } from '@/components/ServiceIconGrid'
import { PageHero } from '@/components/SiteImage'
import { resolveBookingHref } from '@/lib/booking'
import { BUSINESS } from '@/lib/constants'
import { getServiceCategories, getServicesByCategory, getSiteSettings, getSlotsMapSafe } from '@/lib/data'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'Services',
  'Full menu of manicures, pedicures, dip powder, acrylic, gel, lashes, and waxing services.',
)

export default async function ServicesPage() {
  const [groups, settings, slots, categories] = await Promise.all([
    getServicesByCategory().catch(() => []),
    getSiteSettings().catch(() => null),
    getSlotsMapSafe(),
    getServiceCategories().catch(() => []),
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

      <section className="section-pad">
        <div className="container-luxury">
          <SectionHeading
            eyebrow="No. 01 — Index"
            title="Excellence in Every"
            accent="Service."
            aside={<p className="lede">Choose a category to jump straight to it in the full menu below.</p>}
            className="mb-10"
          />
          <ServiceIconGrid categories={categories} hideIcons={settings?.hideServiceCardIcons || false} />
        </div>
      </section>

      <section id="menu" className="border-t border-border bg-surface section-pad">
        <div className="container-luxury max-w-4xl">
          <SectionHeading eyebrow="No. 02 — Every Ritual" title="Complete" accent="Menu." className="mb-10" />
          <ServiceAccordion groups={groups} searchable phone={settings?.phone || BUSINESS.phone} />
          <div className="mt-12 flex justify-center">
            <BookButton bookingHref={bookingHref} size="lg" label="Book Appointment" className="w-full sm:w-auto" />
          </div>
        </div>
      </section>
    </>
  )
}
