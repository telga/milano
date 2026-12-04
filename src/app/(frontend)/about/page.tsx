import Link from 'next/link'
import { ArrowRight, Check, Sparkles, Star } from 'lucide-react'

import { AboutConnect } from '@/components/AboutConnect'
import { BookButton } from '@/components/BookButton'
import { Frame } from '@/components/Frame'
import { SlotImage } from '@/components/SiteImage'
import { Relief } from '@/components/Relief'
import { SectionHeading } from '@/components/SectionHeading'
import { StatsRow } from '@/components/StatsRow'
import { resolveBookingHref } from '@/lib/booking'
import { getSiteSettings, getSlotsMapSafe } from '@/lib/data'
import { buildPageMetadata } from '@/lib/seo'
import {
  ABOUT_INTRO,
  ABOUT_TEXT,
  BLOG_SLUG,
  CHARITY_STORY,
  DISTINCTIVE_FEATURES,
  SALON_EXPERIENCE,
  SALON_EXPERIENCE_INTRO,
} from '@/lib/siteCopy'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'About Us',
  'Learn about Milano Nail Spa Flower Mound — luxury nail care, community, and charitable giving.',
)

const ABOUT_HIGHLIGHTS = [
  { title: 'Luxury Environment', icon: Sparkles },
  { title: 'Highly Skilled Technicians', icon: Star },
  { title: 'Premium Products', icon: Check },
]

export default async function AboutPage() {
  const [settings, slots] = await Promise.all([
    getSiteSettings().catch(() => null),
    getSlotsMapSafe(),
  ])

  const bookingHref = resolveBookingHref(settings)

  return (
    <>
      <section className="sheet relief-host section-pad">
        <Relief variant="seal" className="-left-72 -top-52 w-[34rem] opacity-90 lg:-left-60 lg:w-[44rem]" />
        <div className="container-luxury grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading as="h1" title="Where Passion Meets" accent="Perfection." />
            <p className="mt-5 max-w-3xl leading-relaxed text-muted sm:mt-6 sm:text-lg">
{settings?.aboutText || ABOUT_TEXT}
            </p>
            <ul className="mt-8 space-y-4">
              {ABOUT_HIGHLIGHTS.map(({ title, icon: Icon }) => (
                <li key={title} data-reveal className="flex items-center gap-3 text-sm text-foreground">
                  <span className="paper-boss flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gold">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  {title}
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <BookButton bookingHref={bookingHref} label="Book Appointment" variant="outline" />
            </div>
          </div>
          <Frame variant="gilt" fill offset className="aspect-[4/5] w-full sm:aspect-[16/11] lg:aspect-auto lg:min-h-[35rem]">
            <SlotImage slot={slots['about-grid-1']} sizes="(max-width:1024px) 100vw, 45vw" />
          </Frame>
        </div>
      </section>

      <section className="sheet bg-surface py-12">
        <div className="container-luxury">
          <StatsRow />
          <AboutConnect links={settings?.socialLinks} className="mt-10" />
        </div>
      </section>

      <section className="sheet section-pad">
        <div className="container-luxury grid items-start gap-10 lg:grid-cols-2">
          <Frame variant="mount" fill className="aspect-[4/5] w-full sm:aspect-[16/11] lg:aspect-auto lg:min-h-[28rem]">
            <SlotImage
              slot={slots['visit-us-hero'] || slots['about-grid-2']}
              sizes="(max-width:1024px) 100vw, 45vw"
            />
          </Frame>
          <div>
            <SectionHeading title="The Salon" accent="Experience." />
            <p className="mt-5 leading-relaxed text-muted">{ABOUT_INTRO}</p>
            <p className="mt-4 leading-relaxed text-muted">{SALON_EXPERIENCE_INTRO}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {SALON_EXPERIENCE.map((point) => (
                <article key={point.title} data-reveal className="luxury-card hallmark p-6 sm:p-7">
                  <div className="gold-rule mb-3" />
                  <h3 className="t-display text-lg text-gold sm:text-xl">{point.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{point.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="sheet bg-surface section-pad">
        <div className="container-luxury grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(['about-grid-1', 'about-grid-2', 'about-grid-3', 'about-grid-4'] as const).map(
            (id) => (
              <Frame key={id} variant="mount" slim innerClassName="aspect-[4/3]">
                <SlotImage slot={slots[id]} sizes="25vw" />
              </Frame>
            ),
          )}
        </div>
      </section>

      <section className="sheet section-pad">
        <div className="container-luxury">
          <SectionHeading title="What Sets Us" accent="Apart." />
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {DISTINCTIVE_FEATURES.map((feature) => (
              <li key={feature} className="flex gap-3 border border-border bg-surface p-5 text-muted">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sheet bg-surface section-pad">
        <div className="container-luxury max-w-3xl">
          <p className="eyebrow">Community</p>
          <h2 className="mt-3 font-display text-3xl text-gold">Smile of Compassion Projects</h2>
          <div className="mt-8 space-y-4 leading-relaxed text-muted">
            {CHARITY_STORY.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
          <Link href={`/blog/${BLOG_SLUG}`} className="link-gold mt-8">
            Read the full story <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </>
  )
}
