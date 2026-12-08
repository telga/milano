import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { AnnouncementPopup } from '@/components/AnnouncementPopup'
import { BookButton } from '@/components/BookButton'
import { ClassicHome } from '@/components/ClassicHome'
import { BlogCardGrid } from '@/components/ContentCards'
import { Frame } from '@/components/Frame'
import { GalleryGrid } from '@/components/GalleryGrid'
import { SectionHeading } from '@/components/SectionHeading'
import { ServiceIconGrid } from '@/components/ServiceIconGrid'
import { ReviewsSection } from '@/components/ReviewsSection'
import { HomeHero, SlotImage } from '@/components/SiteImage'
import { StatsRow } from '@/components/StatsRow'
import { LOGO_SRC } from '@/components/Wordmark'
import { resolveBookingHref } from '@/lib/booking'
import { isClassicLayout } from '@/lib/constants'
import {
  getActiveHomePopup,
  getBlogPosts,
  getGalleryItems,
  getReviews,
  getServiceCategories,
  getSiteSettings,
  getSlotsMapSafe,
} from '@/lib/data'
import { getMediaUrl } from '@/lib/media'
import { buildPageMetadata } from '@/lib/seo'
import { ABOUT_TEXT } from '@/lib/siteCopy'

export const revalidate = 60

export const metadata = buildPageMetadata('Milano Nail Spa Flower Mound')

/** How many categories the home index shows before "See the full menu" (fewer on phones). */
const HOME_CATEGORY_COUNT = 8
const HOME_CATEGORY_COUNT_MOBILE = 5

export default async function HomePage() {
  if (isClassicLayout()) {
    return <ClassicHome />
  }

  const [slots, settings, galleryItems, blogPosts, popup, categories, reviews] = await Promise.all([
    getSlotsMapSafe(),
    getSiteSettings().catch(() => null),
    getGalleryItems().catch(() => []),
    getBlogPosts().catch(() => []),
    getActiveHomePopup(),
    getServiceCategories().catch(() => []),
    getReviews().catch(() => []),
  ])

  const bookingHref = resolveBookingHref(settings)
  const logoUrl = settings?.logo
    ? getMediaUrl(settings.logo)
    : slots.logo?.image
      ? getMediaUrl(slots.logo.image)
      : LOGO_SRC

  return (
    <>
      <AnnouncementPopup announcement={popup} siteLogoUrl={logoUrl} phone={settings?.phone || undefined} />

      <HomeHero
        slot={slots['home-hero']}
        bookingHref={bookingHref}
        phone={settings?.phone || undefined}
        address={settings?.address || undefined}
        hours={settings?.hours}
      />

      {/* The menu index */}
      <section className="section-pad">
        <div className="container-luxury">
          <SectionHeading
            eyebrow="No. 01 — The Menu"
            title="Excellence in Every"
            accent="Service."
            aside={
              <p className="lede">
                From a fifteen-minute express manicure to the Champagne &amp; Rose volcano pedicure,
                every ritual is on the menu.
              </p>
            }
            className="mb-10 md:mb-14"
          />
          <ServiceIconGrid
            categories={categories}
            hideIcons={settings?.hideServiceCardIcons || false}
            limit={HOME_CATEGORY_COUNT}
            mobileLimit={HOME_CATEGORY_COUNT_MOBILE}
          />
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base text-muted">
              {[HOME_CATEGORY_COUNT_MOBILE, HOME_CATEGORY_COUNT].map((shown, i) => (
                <span key={shown} className={i === 0 ? 'md:hidden' : 'max-md:hidden'}>
                  {categories.length > shown
                    ? `Plus ${categories.length - shown} more, from lashes to waxing.`
                    : 'The full menu, with every ritual described.'}
                </span>
              ))}
            </p>
            <Link href="/services" className="link-gold">
              See the full menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* The story, on the house bronze */}
      <section className="band section-pad overflow-hidden">
        <div className="container-luxury grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Frame variant="petal" plate className="mx-auto aspect-[4/5] w-full max-w-sm lg:max-w-none">
            <SlotImage slot={slots['about-grid-1']} sizes="(max-width:1024px) 90vw, 40vw" />
          </Frame>
          <div>
            <p data-reveal className="eyebrow">
              No. 02 — The Original
            </p>
            <h2 data-reveal className="t-display t-h2 mt-5">
              Where Passion Meets <em>Perfection.</em>
            </h2>
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.75] text-on-bronze-muted md:text-lg">
              {settings?.aboutText || ABOUT_TEXT}
            </p>
            <div data-reveal className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <BookButton bookingHref={bookingHref} label="Book Appointment" className="w-full sm:w-auto" />
              <Link href="/about" className="link-gold justify-center sm:ml-3">
                Our story <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-16 md:pt-24">
        <div className="container-luxury">
          <StatsRow />
        </div>
      </section>

      {galleryItems.length > 0 && (
        <section className="section-pad">
          <div className="container-luxury">
            <SectionHeading
              eyebrow="No. 03 — The Gallery"
              title="Artistry. Luxury."
              accent="You."
              aside={
                <Link href="/gallery" className="link-gold">
                  View the full gallery <ArrowRight className="h-4 w-4" />
                </Link>
              }
              className="mb-10"
            />
            <GalleryGrid items={galleryItems} limit={8} />
          </div>
        </section>
      )}

      <ReviewsSection reviews={reviews} eyebrow="No. 04 — Testimonials" />

      {blogPosts.length > 0 && (
        <section className="border-t border-border bg-surface section-pad">
          <div className="container-luxury">
            <SectionHeading eyebrow="No. 05 — Journal" title="Latest" accent="Stories." className="mb-10" />
            <BlogCardGrid posts={blogPosts.slice(0, 2)} />
          </div>
        </section>
      )}

      {/* Closing invitation */}
      <section className="section-pad">
        <div className="container-luxury">
          <div
            data-reveal
            className="petal grid items-center gap-8 border border-border bg-surface px-6 py-12 text-center shadow-[var(--elev-3)] sm:px-12 md:grid-cols-[1fr_auto] md:py-14 md:text-left"
          >
            <div>
              <p className="eyebrow">Your appointment awaits</p>
              <h2 className="t-display t-h2 mt-4">
                Ready to <em>Glow?</em>
              </h2>
              <p className="lede mt-4 max-w-lg md:mx-0">
                Reserve your next visit to the original Milano in Flower Mound.
              </p>
            </div>
            <BookButton bookingHref={bookingHref} size="lg" label="Book Appointment" className="w-full md:w-auto" />
          </div>
        </div>
      </section>
    </>
  )
}
