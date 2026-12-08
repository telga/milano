import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Clock, MapPin, Phone } from 'lucide-react'

import { BookButton } from '@/components/BookButton'
import { Frame } from '@/components/Frame'
import { BUSINESS } from '@/lib/constants'
import { coverSizes, getMediaAlt, getMediaUrl } from '@/lib/media'
import { load } from '@/lib/motion'
import type { SiteImageSlot } from '@/payload-types'
import { cn } from '@/lib/utils'

/** Pictures in a Frame drift at up to 1.15x (globals.css, .frame > .photo img). */
const FRAME_ZOOM = 1.15

type SlotImageProps = {
  slot?: SiteImageSlot | null
  fallbackSrc?: string
  alt?: string
  className?: string
  fill?: boolean
  priority?: boolean
  sizes?: string
  /** The frame's width / height, so a cropped photo is loaded wide enough to stay sharp. */
  ratio?: number
}

export function SlotImage({
  slot,
  fallbackSrc = '/images/placeholder.svg',
  alt,
  className,
  fill = true,
  priority,
  sizes = '100vw',
  ratio = 4 / 5,
}: SlotImageProps) {
  const media = slot?.usePlaceholder ? null : slot?.image
  const src = getMediaUrl(media, fallbackSrc)
  const imageAlt = alt || getMediaAlt(media, slot?.label || 'Milano Nail Spa')
  const darkMedia = slot?.usePlaceholder ? null : slot?.darkModeImage
  const darkSrc = darkMedia ? getMediaUrl(darkMedia, src) : null

  return (
    <>
      <Image
        src={src}
        alt={imageAlt}
        fill={fill}
        priority={priority}
        sizes={coverSizes(sizes, media, ratio, FRAME_ZOOM)}
        className={cn('object-cover', darkSrc && 'theme-image-light', className)}
      />
      {darkSrc && (
        <Image
          src={darkSrc}
          alt={alt || getMediaAlt(darkMedia, imageAlt)}
          fill={fill}
          priority={priority}
          sizes={coverSizes(sizes, darkMedia, ratio, FRAME_ZOOM)}
          className={cn('theme-image-dark object-cover', className)}
        />
      )}
    </>
  )
}

type PageHeroProps = {
  title: string
  subtitle?: string
  /** Small label above the title. */
  eyebrow?: string
  slot?: SiteImageSlot | null
  fallbackSrc?: string
  children?: React.ReactNode
}

/** Inner-page opener: the title on the paper, the photograph in an arched window. */
export function PageHero({
  title,
  subtitle,
  eyebrow = 'Milano · Flower Mound',
  slot,
  fallbackSrc,
  children,
}: PageHeroProps) {
  return (
    <section className="border-b border-border">
      <div className="container-luxury grid items-end gap-8 pb-10 pt-10 sm:pt-14 md:grid-cols-[1fr_auto] md:gap-12 md:pb-14 lg:pt-20">
        <div className="max-w-3xl">
          <p {...load(0)} className="eyebrow">
            {eyebrow}
          </p>
          <h1 {...load(1)} className="t-display t-h1 mt-5 text-foreground">
            {title}
          </h1>
          {subtitle && (
            <p {...load(2)} className="lede mt-5 max-w-xl">
              {subtitle}
            </p>
          )}
          {children && (
            <div {...load(3)} className="mt-8">
              {children}
            </div>
          )}
        </div>
        <div {...load(2)} className="w-full pb-3 pr-3 md:w-56 lg:w-72">
          <Frame variant="petal" plate reveal={false} className="load-photo aspect-[16/9] md:aspect-[4/5]">
            {/* ponytail: the ratio is the phone shape; the 4:5 desktop window asks for 2x its 18rem instead. */}
            <SlotImage
              slot={slot}
              fallbackSrc={fallbackSrc}
              priority
              ratio={16 / 9}
              sizes="(max-width:768px) 100vw, 36rem"
            />
          </Frame>
        </div>
      </div>
    </section>
  )
}

type HoursRow = { label: string; value: string }

type HomeHeroProps = {
  slot?: SiteImageSlot | null
  fallbackSrc?: string
  bookingHref: string
  servicesHref?: string
  phone?: string
  address?: string
  hours?: HoursRow[] | null
}

export function HomeHero({
  slot,
  fallbackSrc,
  bookingHref,
  servicesHref = '/services',
  phone = BUSINESS.phone,
  address = BUSINESS.address,
  hours,
}: HomeHeroProps) {
  const hoursRows = hours?.length ? hours : BUSINESS.hours

  return (
    <section className="border-b border-border">
      <div className="container-luxury grid gap-10 pb-12 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-16">
        <div>
          <p {...load(0)} className="eyebrow">
            Flower Mound · Est. 2023
          </p>
          <h1 {...load(1)} className="t-display t-hero mt-6 text-foreground">
            Luxury in <em>Every</em> Detail.
          </h1>
          <p {...load(2)} className="lede mt-6 max-w-lg">
            Flower Mound&apos;s first Milano: forty spa chairs, unhurried hands, and a menu of
            rituals made to be savoured.
          </p>
          <div {...load(3)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <BookButton bookingHref={bookingHref} size="lg" label="Book Appointment" className="w-full sm:w-auto" />
            <Link href={servicesHref} className="link-gold justify-center sm:ml-3">
              View the menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div {...load(2)} className="relative mx-auto w-full max-w-md lg:max-w-none">
          <Frame variant="petal" plate reveal={false} className="load-photo aspect-[4/5] w-full">
            <SlotImage slot={slot} fallbackSrc={fallbackSrc} priority sizes="(max-width:1024px) 100vw, 37rem" />
          </Frame>
          <div
            aria-hidden
            className="absolute -bottom-5 -left-3 z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-gold/50 bg-background text-center shadow-[var(--elev-3)] sm:-left-6 sm:h-28 sm:w-28"
          >
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.18em] text-muted">Est.</span>
            <span className="num text-3xl leading-none text-gold-ink sm:text-4xl">2023</span>
          </div>
        </div>
      </div>

      <div {...load(4)} className="border-t border-border bg-surface">
        <ul className="container-luxury grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          <li className="flex items-center gap-4 py-5 md:pr-6">
            <Clock className="h-5 w-5 shrink-0 text-gold" aria-hidden />
            <dl className="flex flex-wrap gap-x-8 gap-y-2">
              {hoursRows.map((row) => (
                <div key={row.label}>
                  <dt className="text-sm text-muted">{row.label}</dt>
                  <dd className="whitespace-nowrap font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </li>
          <li className="md:px-6">
            <a
              href={BUSINESS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 py-5 hover:text-gold-ink"
            >
              <MapPin className="h-5 w-5 shrink-0 text-gold" aria-hidden />
              <div>
                <p className="text-sm text-muted">Find us</p>
                <p className="font-medium">{address.split(',').slice(0, 2).join(',')}</p>
              </div>
            </a>
          </li>
          <li className="md:pl-6">
            <a href={`tel:${phone.replace(/\D/g, '')}`} className="flex items-center gap-4 py-5 hover:text-gold-ink">
              <Phone className="h-5 w-5 shrink-0 text-gold" aria-hidden />
              <div>
                <p className="text-sm text-muted">Call the salon</p>
                <p className="font-medium">{phone}</p>
              </div>
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
