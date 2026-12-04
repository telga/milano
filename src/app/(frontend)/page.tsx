import Link from 'next/link'
import { ArrowRight, Check, Sparkles, Star } from 'lucide-react'

import { AnnouncementPopup } from '@/components/AnnouncementPopup'
import { BookButton } from '@/components/BookButton'
import { Frame } from '@/components/Frame'
import { BlogCardGrid } from '@/components/ContentCards'
import { Corners } from '@/components/Corners'
import { GalleryGrid } from '@/components/GalleryGrid'
import { HomeHero, SlotImage } from '@/components/SiteImage'
import { Relief } from '@/components/Relief'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { ServiceIconGrid } from '@/components/ServiceIconGrid'
import { StatsRow } from '@/components/StatsRow'
import { ClassicHome } from '@/components/ClassicHome'
import {
  getActiveHomePopup,
  getBlogPosts,
  getGalleryItems,
  getServiceCategories,
  getSiteSettings,
  getSlotsMapSafe,
} from '@/lib/data'
import { resolveBookingHref } from '@/lib/booking'
import { isClassicLayout } from '@/lib/constants'
import { getMediaUrl } from '@/lib/media'
import { buildPageMetadata } from '@/lib/seo'
import { ABOUT_TEXT } from '@/lib/siteCopy'

export const revalidate = 60

export const metadata = buildPageMetadata('Milano Nail Spa Flower Mound')

const ABOUT_HIGHLIGHTS = [
  {
    title: 'Luxury Environment',
    body: 'A calm, elevated space designed for unhurried pampering.',
    icon: Sparkles,
  },
  {
    title: 'Highly Skilled Technicians',
    body: 'Artistry and precision from highly trained nail specialists.',
    icon: Star,
  },
  {
    title: 'Premium Products',
    body: 'Curated polishes and treatments for lasting, beautiful results.',
    icon: Check,
  },
]

export default async function HomePage() {
  if (isClassicLayout()) {
    return <ClassicHome />
  }

  const [slots, settings, galleryItems, blogPosts, popup, categories] = await Promise.all([
    getSlotsMapSafe(),
    getSiteSettings().catch(() => null),
    getGalleryItems().catch(() => []),
    getBlogPosts().catch(() => []),
    getActiveHomePopup(),
    getServiceCategories().catch(() => []),
  ])

  const aboutText = settings?.aboutText
  const bookingHref = resolveBookingHref(settings)
  const logoUrl = settings?.logo
    ? getMediaUrl(settings.logo)
    : slots.logo?.image
      ? getMediaUrl(slots.logo.image)
      : undefined

  return (
    <>
      <AnnouncementPopup
        announcement={popup}
        siteLogoUrl={logoUrl}
        phone={settings?.phone || undefined}
      />

      <HomeHero slot={slots['home-hero']} bookingHref={bookingHref} />

      <section className="sheet relief-host section-pad">
        <Relief variant="panel" className="-right-96 -top-40 w-[46rem] lg:-right-72 lg:w-[56rem]" />
        <div className="container-luxury">
          <SectionHeading
            title="Excellence in Every"
            accent="Service."
            aside={
              <p className="max-w-xl text-sm leading-relaxed text-muted">
                From classic manicures to intricate nail art, explore our full menu of luxurious
                treatments.
              </p>
            }
            className="mb-10"
          />
          <ServiceIconGrid
            categories={categories}
            hideIcons={settings?.hideServiceCardIcons || false}
          />
        </div>
      </section>

      <section className="sheet relief-host bg-surface section-pad">
        <Relief variant="seal" className="-left-72 -top-52 w-[34rem] opacity-90 lg:-left-60 lg:w-[44rem]" />
        <div className="container-luxury grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title="Where Passion Meets" accent="Perfection." />
            <p className="mt-6 leading-relaxed text-muted">
              {aboutText || ABOUT_TEXT}
            </p>
            <ul className="mt-8 space-y-5">
              {ABOUT_HIGHLIGHTS.map(({ title, body, icon: Icon }) => (
                <li key={title} data-reveal className="flex gap-3">
                  <span className="paper-boss mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gold">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm tracking-wide text-foreground">{title}</p>
                    <p className="mt-1 text-sm text-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-4">
              <BookButton
                bookingHref={bookingHref}
                label="Book Appointment"
                variant="outline"
              />
              <Link href="/about" className="link-gold h-11">
                Learn More <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <Frame variant="gilt" fill offset className="aspect-[4/5] w-full sm:aspect-[16/11] lg:aspect-auto lg:min-h-[34rem]">
            <SlotImage slot={slots['about-grid-1']} sizes="(max-width:1024px) 100vw, 45vw" />
          </Frame>
        </div>

        <div className="container-luxury mt-14">
          <div data-reveal className="molding px-5 py-9 sm:px-10 sm:py-11">
            <StatsRow />
          </div>
        </div>
      </section>

      {galleryItems.length > 0 && (
        <section className="sheet relief-host section-pad">
          <Relief variant="lozenge" className="left-1/2 -top-44 w-[34rem] -translate-x-1/2 lg:w-[44rem]" />
          <div className="container-luxury">
            <SectionHeading
              title="Artistry. Luxury."
              accent="You."
              align="center"
              className="mb-10"
            />
            <GalleryGrid items={galleryItems} showFilters limit={6} />
            <div className="mt-10 text-center">
              <Button asChild variant="outline">
                <Link href="/gallery">
                  View Full Gallery <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {blogPosts.length > 0 && (
        <section className="sheet bg-surface section-pad">
          <div className="container-luxury">
            <SectionHeading title="Latest" accent="Stories." className="mb-10" />
            <BlogCardGrid posts={blogPosts.slice(0, 2)} />
          </div>
        </section>
      )}

      <section className="sheet section-pad">
        {/* The invitation: a raised plinth of card, hallmark corners, and the
            seal's relief pressed into its shadow side. */}
        <div className="container-luxury">
          <div data-reveal className="plinth overflow-hidden px-6 py-10 [--relief-face:color-mix(in_srgb,var(--stone)_70%,var(--card-face))] sm:px-12 md:py-14">
            <Relief variant="seal" monogram fade="radial" className="-bottom-40 -right-32 w-[24rem] md:-bottom-56 md:-right-20 md:w-[32rem]" />
            <Corners className="[--corner-inset:8px] [--corner-size:2rem] sm:[--corner-size:2.5rem]" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center md:gap-8">
              <div>
                <p className="eyebrow">Your Appointment Awaits</p>
                <h2 className="t-display mt-3 text-3xl text-foreground sm:text-4xl">
                  Ready to <em>Glow?</em>
                </h2>
                <p className="mt-3 max-w-lg text-sm text-muted">
                  Reserve your next appointment and experience Milano Nail Spa Flower Mound.
                </p>
              </div>
              <BookButton
                bookingHref={bookingHref}
                size="lg"
                label="Book Appointment"
                className="w-full sm:w-auto"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
