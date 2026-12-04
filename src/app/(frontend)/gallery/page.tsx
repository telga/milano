import { BookButton } from '@/components/BookButton'
import { GalleryGrid } from '@/components/GalleryGrid'
import { PageHero } from '@/components/SiteImage'
import { resolveBookingHref } from '@/lib/booking'
import { getGalleryItems, getSiteSettings, getSlotsMapSafe } from '@/lib/data'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'Gallery',
  'Nail art, designs, and salon photos from Milano Nail Spa Flower Mound.',
)

export default async function GalleryPage() {
  const [items, slots, settings] = await Promise.all([
    getGalleryItems().catch(() => []),
    getSlotsMapSafe(),
    getSiteSettings().catch(() => null),
  ])

  return (
    <>
      <PageHero
        eyebrow="The Gallery"
        title="Artistry. Luxury. You."
        subtitle="Recent sets from our technicians. Tap any photo to see it up close."
        slot={slots['gallery-hero']}
      />
      <section className="section-pad">
        <div className="container-luxury">
          <GalleryGrid items={items} showFilters />
          {items.length > 0 && (
            <div className="mt-12 flex flex-col items-center gap-4 text-center">
              <p className="lede">Seen a set you love? Bring a photo to your appointment.</p>
              <BookButton bookingHref={resolveBookingHref(settings)} label="Book Your Look" className="w-full sm:w-auto" />
            </div>
          )}
        </div>
      </section>
    </>
  )
}
