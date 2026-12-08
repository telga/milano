import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

import { AboutConnect } from '@/components/AboutConnect'
import { BookButton } from '@/components/BookButton'
import { Frame } from '@/components/Frame'
import { SectionHeading } from '@/components/SectionHeading'
import { SlotImage } from '@/components/SiteImage'
import { StatsRow } from '@/components/StatsRow'
import { resolveBookingHref } from '@/lib/booking'
import { getSiteSettings, getSlotsMapSafe } from '@/lib/data'
import { load } from '@/lib/motion'
import { buildPageMetadata } from '@/lib/seo'
import {
  ABOUT_INTRO,
  ABOUT_TEXT,
  BLOG_SLUG,
  CHARITY_STORY,
  CHARITY_URL,
  DISTINCTIVE_FEATURES,
  SALON_EXPERIENCE,
  SALON_EXPERIENCE_INTRO,
} from '@/lib/siteCopy'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'About Us',
  'Learn about Milano Nail Spa Flower Mound — luxury nail care, community, and charitable giving.',
)

export default async function AboutPage() {
  const [settings, slots] = await Promise.all([getSiteSettings().catch(() => null), getSlotsMapSafe()])

  const bookingHref = resolveBookingHref(settings)

  return (
    <>
      {/* Opener */}
      <section className="border-b border-border">
        <div className="container-luxury grid items-center gap-10 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-20 lg:pt-16">
          <div>
            <p {...load(0)} className="eyebrow">
              About · The Original Milano
            </p>
            <h1 {...load(1)} className="t-display t-h1 mt-5">
              Where Passion Meets <em>Perfection.</em>
            </h1>
            <p {...load(2)} className="lede mt-6">
              {settings?.aboutText || ABOUT_TEXT}
            </p>
            <div {...load(3)} className="mt-9">
              <BookButton bookingHref={bookingHref} label="Book Appointment" className="w-full sm:w-auto" />
            </div>
          </div>
          <div {...load(2)} className="mx-auto w-full max-w-md lg:max-w-none">
            <Frame variant="petal" plate reveal={false} className="load-photo aspect-[4/5]">
              <SlotImage slot={slots['about-grid-1']} priority sizes="(max-width:1024px) 90vw, 40vw" />
            </Frame>
          </div>
        </div>
      </section>

      <section className="pt-16 md:pt-24">
        <div className="container-luxury">
          <StatsRow />
          <AboutConnect links={settings?.socialLinks} className="mt-8" />
        </div>
      </section>

      {/* The salon experience */}
      <section className="section-pad">
        <div className="container-luxury grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
            <Frame plate className="aspect-[4/5] w-full sm:aspect-[16/11] lg:aspect-[4/5]">
              <SlotImage slot={slots['visit-us-hero'] || slots['about-grid-2']} sizes="(max-width:1024px) 100vw, 40vw" />
            </Frame>
          </div>
          <div>
            <SectionHeading eyebrow="No. 01" title="A Fresh Breath of Air for" accent="Your Routine." />
            <p data-reveal className="lede mt-6">
              {ABOUT_INTRO}
            </p>
            <h3 data-reveal className="t-display t-h3 mt-12">
              Simple Essentials Done <em>Perfectly.</em>
            </h3>
            <p data-reveal className="mt-4 text-base leading-relaxed text-muted">
              {SALON_EXPERIENCE_INTRO}
            </p>
            <ol className="ledger mt-10 border-y border-border">
              {SALON_EXPERIENCE.map((point, i) => (
                <li key={point.title} data-reveal className="grid grid-cols-[2.5rem_1fr] gap-x-3 py-6">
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

      {/* Photo strip: scrolls sideways on phones, a row of four on wide screens */}
      <section aria-label="Inside the salon" className="pb-16 md:pb-24">
        <div className="container-luxury">
          <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
            {(['about-grid-1', 'about-grid-2', 'about-grid-3', 'about-grid-4'] as const).map((id, i) => (
              <Frame
                key={id}
                variant={i % 2 === 0 ? 'petal' : 'rect'}
                className="aspect-[3/4] w-[70vw] shrink-0 snap-start sm:w-auto"
              >
                <SlotImage slot={slots[id]} ratio={3 / 4} sizes="(max-width:640px) 70vw, 25vw" />
              </Frame>
            ))}
          </div>
        </div>
      </section>

      {/* What sets us apart */}
      <section className="border-t border-border bg-surface section-pad">
        <div className="container-luxury">
          <SectionHeading eyebrow="No. 02" title="What Sets Us" accent="Apart." className="mb-10" />
          <ol className="grid border-t border-border md:grid-cols-2 md:gap-x-12">
            {DISTINCTIVE_FEATURES.map((feature, i) => (
              <li key={feature} data-reveal className="flex gap-4 border-b border-border py-5">
                <span className="num w-8 shrink-0 text-lg text-gold-ink">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-base leading-relaxed text-foreground">{feature}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Community */}
      <section className="band section-pad">
        <div className="container-luxury grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p data-reveal className="eyebrow">
              No. 03 — Community
            </p>
            <h2 data-reveal className="t-display t-h2 mt-5">
              Smile of <em>Compassion.</em>
            </h2>
            <a
              href={CHARITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="link-gold mt-6"
            >
              smileofcompassion.com <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <div className="space-y-5 text-[1.0625rem] leading-[1.75] text-on-bronze-muted">
            {CHARITY_STORY.map((paragraph) => (
              <p data-reveal key={paragraph.slice(0, 40)}>
                {paragraph}
              </p>
            ))}
            <Link href={`/blog/${BLOG_SLUG}`} className="link-gold">
              Read the full story <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
