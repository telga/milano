import type { Media, SiteSetting } from '@/payload-types'

import { cloudinaryDeliveryUrl } from '@/lib/cloudinary/config'
import { getSiteUrl } from '@/lib/siteUrl'

type MediaLike = Media | number | null | undefined

export type { MediaLike }

export function getMediaUrl(media: MediaLike, fallback?: string): string {
  if (!media) return fallback || '/images/placeholder.svg'
  if (typeof media === 'number') return fallback || '/images/placeholder.svg'

  if (media.cloudinaryPublicId) {
    const cloudinaryUrl = cloudinaryDeliveryUrl(media.cloudinaryPublicId)
    if (cloudinaryUrl) return cloudinaryUrl
  }

  if (media.url) {
    if (media.url.startsWith('/') || media.url.startsWith('http')) return media.url
    const base = getSiteUrl()
    return `${base}/${media.url}`
  }

  return fallback || '/images/placeholder.svg'
}

/**
 * `sizes` for an object-cover image. Cover crops a photo wider than its box,
 * so the browser must load it wider than the box or the crop is upscaled.
 * `boxRatio` is the frame's width / height (4/5 for a portrait frame).
 * `zoom` is any CSS scale on the picture (a frame's parallax runs at 1.15).
 */
export function coverSizes(sizes: string, media: MediaLike, boxRatio: number, zoom = 1): string {
  if (!media || typeof media === 'number' || !media.width || !media.height) return sizes
  const k = Math.max(media.width / media.height / boxRatio, 1) * zoom
  if (k <= 1.05) return sizes
  // ponytail: one factor for every breakpoint; a frame that changes shape per breakpoint over-fetches a little on the wider one.
  return sizes
    .split(',')
    .map((part) => part.replace(/(\S+)\s*$/, `calc($1 * ${k.toFixed(2)})`))
    .join(',')
}

export function getMediaAlt(media: MediaLike, fallback = 'Milano Nail Spa'): string {
  if (!media || typeof media === 'number') return fallback
  return media.alt || fallback
}

export type SiteSettingsData = SiteSetting
