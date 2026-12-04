import { unstable_cache } from 'next/cache'

import type { SiteImageSlotId } from '@/collections/SiteImageSlots'
import { REVALIDATE_SECONDS } from '@/lib/constants'
import { getPayloadClient } from '@/lib/payload'
import {
  scrapedGalleryItems,
  scrapedPromotions,
  scrapedSpecialties,
  withScrapedSlotImages,
} from '@/lib/scrapedImages'
import type {
  BlogPost,
  GalleryItem,
  PopupAnnouncement,
  Promotion,
  Review,
  Service,
  ServiceCategory,
  SiteImageSlot,
  SiteSetting,
  Specialty,
} from '@/payload-types'

const cacheOpts = { revalidate: REVALIDATE_SECONDS, tags: ['site-content'] as string[] }

export async function getSiteSettings(): Promise<SiteSetting> {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      return (await payload.findGlobal({ slug: 'site-settings' })) as SiteSetting
    },
    ['site-settings'],
    cacheOpts,
  )()
}

export async function getImageSlots(): Promise<SiteImageSlot[]> {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const result = await payload.find({
        collection: 'site-image-slots',
        limit: 50,
        sort: 'sortOrder',
        depth: 2,
      })
      return result.docs as SiteImageSlot[]
    },
    ['site-image-slots'],
    cacheOpts,
  )()
}

export async function getImageSlot(slotId: SiteImageSlotId): Promise<SiteImageSlot | undefined> {
  const slots = await getSlotsMapSafe()
  return slots[slotId]
}

export async function getSlotsMap(): Promise<Record<string, SiteImageSlot | undefined>> {
  const slots = await getImageSlots()
  return withScrapedSlotImages(Object.fromEntries(slots.map((s) => [s.slotId, s])))
}

export async function getServiceCategories(): Promise<ServiceCategory[]> {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const result = await payload.find({
        collection: 'service-categories',
        where: { published: { equals: true } },
        sort: 'sortOrder',
        limit: 100,
        depth: 0,
      })
      return result.docs as ServiceCategory[]
    },
    ['service-categories'],
    cacheOpts,
  )()
}

export async function getServices(): Promise<Service[]> {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const result = await payload.find({
        collection: 'services',
        where: { published: { equals: true } },
        sort: 'sortOrder',
        limit: 500,
        depth: 1,
      })
      return result.docs as Service[]
    },
    ['services'],
    cacheOpts,
  )()
}

export async function getServicesByCategory(): Promise<
  Array<{ category: ServiceCategory; services: Service[] }>
> {
  const [categories, services] = await Promise.all([getServiceCategories(), getServices()])

  return categories.map((category) => ({
    category,
    services: services.filter((service) => {
      const catId = typeof service.category === 'object' ? service.category?.id : service.category
      return catId === category.id
    }),
  }))
}

export async function getPromotions(): Promise<Promotion[]> {
  try {
    return await unstable_cache(
      async () => {
        const payload = await getPayloadClient()
        const result = await payload.find({
          collection: 'promotions',
          where: { published: { equals: true } },
          sort: 'sortOrder',
          limit: 50,
          depth: 2,
        })
        const docs = result.docs as Promotion[]
        return docs.length ? docs : scrapedPromotions()
      },
      ['promotions'],
      cacheOpts,
    )()
  } catch {
    return scrapedPromotions()
  }
}

export async function getSpecialties(): Promise<Specialty[]> {
  try {
    return await unstable_cache(
      async () => {
        const payload = await getPayloadClient()
        const result = await payload.find({
          collection: 'specialties',
          where: { published: { equals: true } },
          sort: 'sortOrder',
          limit: 50,
          depth: 2,
        })
        const docs = result.docs as Specialty[]
        return docs.length ? docs : scrapedSpecialties()
      },
      ['specialties'],
      cacheOpts,
    )()
  } catch {
    return scrapedSpecialties()
  }
}

export async function getReviews(): Promise<Review[]> {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const result = await payload.find({
        collection: 'reviews',
        where: { published: { equals: true } },
        sort: 'sortOrder',
        limit: 50,
        depth: 0,
      })
      return result.docs as Review[]
    },
    ['reviews'],
    cacheOpts,
  )()
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  try {
    return await unstable_cache(
      async () => {
        const payload = await getPayloadClient()
        const result = await payload.find({
          collection: 'gallery-items',
          where: { published: { equals: true } },
          sort: 'sortOrder',
          limit: 200,
          depth: 2,
        })
        const docs = result.docs as GalleryItem[]
        return docs.length ? docs : scrapedGalleryItems()
      },
      ['gallery-items'],
      cacheOpts,
    )()
  } catch {
    return scrapedGalleryItems()
  }
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const result = await payload.find({
        collection: 'blog-posts',
        where: { status: { equals: 'published' } },
        sort: '-publishedAt',
        limit: 50,
        depth: 2,
      })
      return result.docs as BlogPost[]
    },
    ['blog-posts'],
    cacheOpts,
  )()
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const result = await payload.find({
        collection: 'blog-posts',
        where: {
          and: [{ slug: { equals: slug } }, { status: { equals: 'published' } }],
        },
        limit: 1,
        depth: 2,
      })
      return (result.docs[0] as BlogPost) || null
    },
    ['blog-post', slug],
    cacheOpts,
  )()
}

export async function getActiveHomePopup(): Promise<PopupAnnouncement | null> {
  try {
    return await unstable_cache(
      async () => {
        const payload = await getPayloadClient()
        // Stored dates are full ISO timestamps; compare calendar days in the salon's zone,
        // never the raw string against "YYYY-MM-DD" (that hid a popup on its own start date).
        const salonDay = (d: Date | string) =>
          new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date(d))
        const today = salonDay(new Date())

        const result = await payload.find({
          collection: 'popup-announcements',
          where: {
            and: [
              { published: { equals: true } },
              { active: { equals: true } },
              { showOnHome: { equals: true } },
            ],
          },
          sort: '-sortOrder',
          limit: 10,
          depth: 2,
        })

        const docs = result.docs as PopupAnnouncement[]

        const eligible = docs.find((doc) => {
          if (doc.startDate && salonDay(doc.startDate) > today) return false
          if (doc.endDate && salonDay(doc.endDate) < today) return false
          return true
        })

        return eligible || null
      },
      ['active-home-popup'],
      cacheOpts,
    )()
  } catch {
    return null
  }
}

export async function getSlotsMapSafe(): Promise<Record<string, SiteImageSlot | undefined>> {
  try {
    return withScrapedSlotImages(await getSlotsMap())
  } catch {
    return withScrapedSlotImages({})
  }
}

export async function getSiteSettingsSafe(): Promise<SiteSetting | null> {
  try {
    return await getSiteSettings()
  } catch {
    return null
  }
}
