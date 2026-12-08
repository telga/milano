import type { CollectionConfig, Payload } from 'payload'

import { anyone, authenticated, adminOnly, hideFromEditors } from '@/payload/access'
import { friendlyList, photoCell, yesNoCell } from '@/payload/adminFields'
import { revalidateOnChange, revalidateOnDelete } from '@/payload/hooks/revalidateOnChange'

/** Ordered slot IDs for sequential unique image assignment during scrape/seed */
export const SLOT_ASSIGNMENT_ORDER = [
  'home-hero',
  'home-tile-promotions',
  'home-tile-specialties',
  'home-tile-services',
  'home-tile-gallery',
  'about-grid-1',
  'about-grid-2',
  'about-grid-3',
  'about-grid-4',
  'visit-us-hero',
  'promotions-hero',
  'specialties-hero',
  'services-hero',
  'gallery-hero',
  'blog-hero',
  'contact-hero',
  'logo',
] as const

/**
 * Every photo spot, named for where it shows on the live site and listed in page order.
 * `path` is the page the Admin "Preview" button opens; spots with no path show nowhere on
 * the current design, so Admin hides them (the rows stay so seed and old data keep working).
 * syncImageSlots copies these names onto the database rows on startup, so renaming a spot
 * here reaches production without a reseed.
 */
export const SITE_IMAGE_SLOTS = [
  { slotId: 'home-hero', label: 'Home — Top, large photo', page: 'Home', path: '/', sortOrder: 1 },
  {
    slotId: 'about-grid-1',
    label: 'Home & About — Story photo (Home “Where Passion Meets Perfection”, About top photo, About photo row #1)',
    page: 'Home & About',
    path: '/about',
    sortOrder: 2,
  },
  { slotId: 'visit-us-hero', label: 'About — “A Fresh Breath of Air for Your Routine” photo', page: 'About', path: '/about', sortOrder: 3 },
  { slotId: 'about-grid-2', label: 'About — Photo row at the bottom, photo #2', page: 'About', path: '/about', sortOrder: 4 },
  { slotId: 'about-grid-3', label: 'About — Photo row at the bottom, photo #3', page: 'About', path: '/about', sortOrder: 5 },
  { slotId: 'about-grid-4', label: 'About — Photo row at the bottom, photo #4', page: 'About', path: '/about', sortOrder: 6 },
  { slotId: 'promotions-hero', label: 'Promotions — Top photo', page: 'Promotions', path: '/promotions', sortOrder: 7 },
  { slotId: 'specialties-hero', label: 'Specialties — Top photo', page: 'Specialties', path: '/specialties', sortOrder: 8 },
  { slotId: 'services-hero', label: 'Services — Top photo', page: 'Services', path: '/services', sortOrder: 9 },
  { slotId: 'gallery-hero', label: 'Gallery — Top photo', page: 'Gallery', path: '/gallery', sortOrder: 10 },
  { slotId: 'blog-hero', label: 'Blog, Privacy Policy & Terms — Top photo', page: 'Blog & policies', path: '/blog', sortOrder: 11 },
  { slotId: 'contact-hero', label: 'Contact — Top photo', page: 'Contact', path: '/contact', sortOrder: 12 },
  { slotId: 'home-tile-promotions', label: 'Not used — Home promotions tile', page: 'Not used', path: null, sortOrder: 90 },
  { slotId: 'home-tile-specialties', label: 'Not used — Home specialties tile', page: 'Not used', path: null, sortOrder: 91 },
  { slotId: 'home-tile-services', label: 'Not used — Home services tile', page: 'Not used', path: null, sortOrder: 92 },
  { slotId: 'home-tile-gallery', label: 'Not used — Home gallery tile', page: 'Not used', path: null, sortOrder: 93 },
  // Only a fallback for popups when Website Misc → Logo is empty.
  { slotId: 'logo', label: 'Not used — Site logo (use Website Misc → Logo)', page: 'Not used', path: null, sortOrder: 99 },
] as const

export type SiteImageSlotId = (typeof SITE_IMAGE_SLOTS)[number]['slotId']

const slotDef = (slotId: unknown) => SITE_IMAGE_SLOTS.find((s) => s.slotId === slotId)
const unusedSlotIds = SITE_IMAGE_SLOTS.filter((s) => !s.path).map((s) => s.slotId)

/** Bring existing rows' names, pages and order in line with SITE_IMAGE_SLOTS. */
export async function syncImageSlots(payload: Payload): Promise<void> {
  try {
    const { docs } = await payload.find({ collection: 'site-image-slots', limit: 100, depth: 0 })
    for (const doc of docs) {
      const def = slotDef(doc.slotId)
      if (!def || (doc.label === def.label && doc.page === def.page && doc.sortOrder === def.sortOrder)) continue
      await payload.update({
        collection: 'site-image-slots',
        id: doc.id,
        data: { label: def.label, page: def.page, sortOrder: def.sortOrder },
      })
    }
  } catch (error) {
    // A database without the table yet (before /api/migrate) has nothing to sync.
    payload.logger.warn({ err: error }, 'Photo spot names were not synced')
  }
}

export const SiteImageSlots: CollectionConfig = {
  slug: 'site-image-slots',
  labels: {
    singular: 'Website Photo Spot',
    plural: 'Website Photo Spots',
  },
  defaultSort: 'sortOrder',
  admin: {
    ...friendlyList,
    useAsTitle: 'label',
    defaultColumns: ['label', 'usePlaceholder', 'image', 'page'],
    listSearchableFields: ['label', 'page'],
    description:
      'Every page-level photo on the website, in page order. Each name says where it shows; Preview opens that page. Choose a photo, or turn on the grey crosshatch placeholder, then save. Services, offers, specialties and gallery items keep their own photos.',
    group: 'Photos',
    // Spots the current design never shows are hidden so staff never edit a photo nobody sees.
    baseFilter: () => ({ slotId: { not_in: unusedSlotIds } }),
    preview: (doc) => slotDef(doc?.slotId)?.path ?? null,
  },
  access: {
    read: anyone,
    create: adminOnly,
    update: authenticated,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'slotId',
      type: 'select',
      required: true,
      unique: true,
      options: SITE_IMAGE_SLOTS.map((s) => ({
        label: s.label,
        value: s.slotId,
      })),
      admin: {
        readOnly: true,
        description: 'System ID — do not change. Pick a different row instead.',
        condition: (_data, _sibling, { user }) => !hideFromEditors({ user }),
      },
    },
    {
      name: 'label',
      label: 'Photo spot',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
        description: 'Friendly name of this photo spot on the live site.',
      },
    },
    {
      name: 'page',
      label: 'Page',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'usePlaceholder',
      label: 'Use grey crosshatch placeholder',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Turn this on to show the standard dark grey crosshatch instead of a photo. Your selected photo stays saved for when you turn this off.',
        components: yesNoCell,
      },
    },
    {
      name: 'image',
      label: 'Photo (light mode / default)',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description:
          'Choose the standard photo. For Home — Top, large photo, this is the light-mode photo and the fallback when no dark-mode photo is selected.',
        condition: (_data, siblingData) => !siblingData?.usePlaceholder,
        components: photoCell,
      },
    },
    {
      name: 'darkModeImage',
      label: 'Photo (dark mode)',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description:
          'Optional: choose a different photo for the Home top photo in dark mode. Leave empty to use the light/default photo in both themes.',
        condition: (data, siblingData) =>
          (siblingData?.slotId === 'home-hero' || data?.slotId === 'home-hero') &&
          !siblingData?.usePlaceholder,
      },
    },
    {
      name: 'sortOrder',
      label: 'Order in this list',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        condition: (_data, _sibling, { user }) => !hideFromEditors({ user }),
      },
    },
  ],
  hooks: {
    afterChange: [revalidateOnChange],
    afterDelete: [revalidateOnDelete],
  },
}
