import Link from 'next/link'
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react'

import { AnnouncementPopup } from '@/components/AnnouncementPopup'
import { AboutConnect } from '@/components/AboutConnect'
import { BookButton } from '@/components/BookButton'
import { Frame } from '@/components/Frame'
import { BlogCardGrid, ContentCardGrid } from '@/components/ContentCards'
import { ContactForm } from '@/components/ContactForm'
import { GalleryGrid } from '@/components/GalleryGrid'
import { ReviewsSection } from '@/components/ReviewsSection'
import { ServiceAccordion } from '@/components/ServiceAccordion'
import { ServiceIconGrid } from '@/components/ServiceIconGrid'
import { HomeHero, PageHero, SlotImage } from '@/components/SiteImage'
import { SectionHeading } from '@/components/SectionHeading'
import { SocialLinks } from '@/components/SocialLinks'
import { StatsRow } from '@/components/StatsRow'
import { LOGO_SRC } from '@/components/Wordmark'
import { resolveBookingHref } from '@/lib/booking'
import { BUSINESS } from '@/lib/constants'
import { ABOUT_TEXT, SALON_EXPERIENCE } from '@/lib/siteCopy'
import {
  getActiveHomePopup,
  getBlogPosts,
  getGalleryItems,
  getReviews,
  getPromotions,
  getServiceCategories,
  getServicesByCategory,
  getSiteSettings,
  getSlotsMapSafe,
  getSpecialties,
} from '@/lib/data'
import { getMediaUrl } from '@/lib/media'

export async function ClassicHome() {
  const [
    slots,
    settings,
    galleryItems,
    blogPosts,
    promotions,
    specialties,
    serviceGroups,
    categories,
    popup,
    reviews,
  ] = await Promise.all([
    getSlotsMapSafe(),
    getSiteSettings().catch(() => null),
    getGalleryItems().catch(() => []),
    getBlogPosts().catch(() => []),
    getPromotions().catch(() => []),
    getSpecialties().catch(() => []),
    getServicesByCategory().catch(() => []),
    getServiceCategories().catch(() => []),
    getActiveHomePopup(),
    getReviews().catch(() => []),
  ])

  const aboutText = settings?.aboutText
  const bookingHref = resolveBookingHref(settings)
  const logoUrl = settings?.logo
    ? getMediaUrl(settings.logo)
    : slots.logo?.image
      ? getMediaUrl(slots.logo.image)
      : LOGO_SRC

  const phone = settings?.phone || BUSINESS.phone
  const email = settings?.email || BUSINESS.email
  const address = settings?.address || BUSINESS.address
  const hours = settings?.hours || BUSINESS.hours

  return (
    <>
      <AnnouncementPopup
        announcement={popup}
        siteLogoUrl={logoUrl}
        phone={settings?.phone || undefined}
      />

      <div id="home">
        <HomeHero
          slot={slots['home-hero']}
          bookingHref={bookingHref}
          servicesHref="/#services"
          phone={phone}
          address={address}
          hours={hours}
        />
      </div>

      <section className="section-pad">
        <div className="container-luxury">
          <SectionHeading
            title="Excellence in Every"
            accent="Service."
            aside={
              <p className="lede">
                Explore promotions, specialties, services, and gallery highlights.
              </p>
            }
            className="mb-10"
          />
          <ServiceIconGrid
            categories={categories}
            basePath="/#services"
            hideIcons={settings?.hideServiceCardIcons || false}
          />
        </div>
      </section>

      <section id="about" className="scroll-mt-24 border-y border-border bg-surface section-pad">
        <div className="container-luxury grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title="Where Passion Meets" accent="Perfection." />
            <p className="lede mt-6">{aboutText || ABOUT_TEXT}</p>
            <div className="mt-9">
              <BookButton
                bookingHref={bookingHref}
                label="Book Appointment"
                variant="outline"
              />
            </div>
          </div>
          <Frame variant="petal" plate className="mx-auto aspect-[4/5] w-full max-w-md">
            <SlotImage slot={slots['about-grid-1']} sizes="(max-width:1024px) 100vw, 45vw" />
          </Frame>
        </div>
        <div className="container-luxury mt-14">
          <StatsRow />
          <AboutConnect links={settings?.socialLinks} className="mt-10" />
        </div>
        <div className="container-luxury mt-14">
          <SectionHeading title="Simple Essentials Done" accent="Perfectly." className="mb-8" />
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <Frame className="aspect-[4/5] w-full sm:aspect-[16/11]">
              <SlotImage
                slot={slots['visit-us-hero'] || slots['about-grid-2']}
                sizes="(max-width:1024px) 100vw, 45vw"
              />
            </Frame>
            <ol className="ledger border-y border-border">
              {SALON_EXPERIENCE.map((point, i) => (
                <li key={point.title} data-reveal className="grid grid-cols-[2.5rem_1fr] gap-x-3 py-5">
                  <span className="num text-xl text-gold-ink">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="t-display t-h3">{point.title}</h3>
                    <p className="mt-2 text-base leading-relaxed text-muted">{point.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="promotions" className="scroll-mt-24 border-y border-border bg-surface section-pad">
        <div className="container-luxury">
          <PageHero
            title="Promotions"
            subtitle="Exceptional value with monthly promotions and seasonal discounts"
            slot={slots['promotions-hero']}
          />
          <div className="mt-12">
            <ContentCardGrid items={promotions} basePath="/promotions" />
            {!promotions.length && (
              <p className="text-center text-muted">
                We consistently offer monthly promotions and weekly discounts for medical
                professionals, students, educators, military personnel, seniors, and birthday
                celebrations.
              </p>
            )}
          </div>
        </div>
      </section>

      <section id="specialties" className="scroll-mt-24 section-pad">
        <div className="container-luxury">
          <PageHero
            title="Specialties"
            subtitle="Best Nail Design For You"
            slot={slots['specialties-hero']}
          />
          <div className="mt-12">
            <ContentCardGrid items={specialties} basePath="/specialties" />
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 border-y border-border bg-surface section-pad">
        <div className="container-luxury">
          <SectionHeading title="Excellence in Every" accent="Service." className="mb-10" />
          <ServiceIconGrid
            categories={categories}
            basePath="/#services"
            hideIcons={settings?.hideServiceCardIcons || false}
          />
          <div className="mx-auto mt-14 max-w-4xl">
            <ServiceAccordion groups={serviceGroups} searchable phone={phone} />
          </div>
        </div>
      </section>

      <section id="gallery" className="scroll-mt-24 section-pad">
        <div className="container-luxury">
          <SectionHeading
            title="Artistry. Luxury."
            accent="You."
            align="center"
            className="mb-10"
          />
          <GalleryGrid items={galleryItems} showFilters />
        </div>
      </section>

      <ReviewsSection reviews={reviews} />

      <section id="blog" className="scroll-mt-24 border-y border-border bg-surface section-pad">
        <div className="container-luxury">
          <PageHero title="Blog" subtitle="Stories from Milano Nail Spa" slot={slots['blog-hero']} />
          <div className="mt-12">
            <BlogCardGrid posts={blogPosts} />
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 section-pad">
        <div className="container-luxury grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title="We'd Love to Hear" accent="From You." />
            <ul className="mt-8 space-y-5 text-base text-muted">
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-gold" aria-hidden />
                <a href={`tel:${phone.replace(/\D/g, '')}`} className="hover:text-gold">
                  {phone}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-gold" aria-hidden />
                <a href={`mailto:${email}`} className="hover:text-gold">
                  {email}
                </a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                <div>
                  <p>{address}</p>
                  <a
                    href={BUSINESS.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 text-gold hover:underline"
                  >
                    Get Directions <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </li>
            </ul>
            <SocialLinks links={settings?.socialLinks} className="mt-8" />
            <div className="mt-10">
              <div className="mb-4 flex items-center gap-3">
                <Clock className="h-4 w-4 text-gold" aria-hidden />
                <h3 className="text-base font-medium">Business Hours</h3>
              </div>
              <ul className="space-y-2 text-base text-muted">
                {hours.map((row) => (
                  <li key={row.label} className="flex max-w-xs justify-between gap-8">
                    <span>{row.label}</span>
                    <span>{row.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <ContactForm email={email} services={categories.map((c) => c.name)} />
        </div>
      </section>

      <div className="pb-10 text-center">
        <Link
          href="/blog/distinctive-features-of-milano-nail-spa-in-flower-mound"
          className="link-gold"
        >
          Read our featured story
        </Link>
      </div>
    </>
  )
}
