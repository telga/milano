import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { GalleryGrid } from '@/components/GalleryGrid'
import { PageHero } from '@/components/SiteImage'
import { Relief } from '@/components/Relief'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { getGalleryItems, getSlotsMapSafe } from '@/lib/data'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'Gallery',
  'Nail art, designs, and salon photos from Milano Nail Spa Flower Mound.',
)

export default async function GalleryPage() {
  const [items, slots] = await Promise.all([
    getGalleryItems().catch(() => []),
    getSlotsMapSafe(),
  ])

  return (
    <>
      <PageHero title="Gallery" subtitle="Top Best Ever Finished" slot={slots['gallery-hero']} />
      <section className="sheet relief-host section-pad">
        <Relief variant="lozenge" className="left-1/2 -top-44 w-[34rem] -translate-x-1/2 lg:w-[44rem]" />
        <div className="container-luxury">
          <SectionHeading
            title="Artistry. Luxury."
            accent="You."
            align="center"
            className="mb-10"
          />
          <GalleryGrid items={items} showFilters />
          {items.length > 0 && (
            <div className="mt-10 text-center">
              <Button asChild variant="outline">
                <Link href="/contact">
                  Book Your Look <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
