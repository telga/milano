import { abcPost } from '@/lib/abc-booking/client'
import { decodeAbcPayload } from '@/lib/abc-booking/decode'
import type { AbcService } from '@/lib/abc-booking/types'

type RawServiceEntry = {
  duration?: number
  price?: number
  onbooking_showprice?: boolean | null
  index?: number
  description?: string | null
  no_everyone?: boolean
}

type ServicesResponse = {
  services?: string
}

function serviceId(categoryKey: string, name: string, index: number): string {
  return `${categoryKey}::${name}::${index}`
}

type RawCatalog = Record<string, Record<string, RawServiceEntry | string | number>>

export async function fetchAbcCatalog(): Promise<AbcService[]> {
  const data = await abcPost<ServicesResponse>({ services_crypt: 'demo' })
  if (!data.services) return []
  return parseAbcCatalog(decodeAbcPayload<RawCatalog>(data.services))
}

/** ABC's decoded services payload → services in ABC's own order. */
export function parseAbcCatalog(raw: RawCatalog): AbcService[] {
  const items: AbcService[] = []

  for (const [categoryKey, categoryData] of Object.entries(raw)) {
    if (!categoryData || typeof categoryData !== 'object') continue

    const init = typeof categoryData.init === 'string' ? categoryData.init : undefined
    const categoryIndex = typeof categoryData.index === 'number' ? categoryData.index : 0

    for (const [name, entry] of Object.entries(categoryData)) {
      if (name === 'init' || typeof entry !== 'object' || entry === null) continue

      const index = entry.index ?? 0
      items.push({
        id: serviceId(categoryKey, name, index),
        category: formatCategoryLabel(categoryKey),
        categoryKey,
        categoryIndex,
        name: formatServiceName(name),
        originalName: name,
        init,
        noEveryone: Boolean(entry.no_everyone),
        price: entry.price ?? null,
        durationMinutes: entry.duration ? Math.round(entry.duration) : null,
        // ABC hides a price only when "show price" is explicitly off; unset means shown
        // (app_script: `showprice != null && showprice == false ? "--" : price`).
        showPrice: entry.onbooking_showprice !== false,
        index,
      })
    }
  }

  // ABC's own order: categories and services by the salon's index in ABC.
  return items.sort((a, b) => a.categoryIndex - b.categoryIndex || a.index - b.index)
}

/**
 * The booking menu exactly as ABC shows it: ABC's names, order, durations and
 * prices. A price is shown only where ABC shows one (set, non-zero, "show price" not turned off).
 */
export function toBookingMenu(catalog: AbcService[]): {
  services: AbcService[]
  categories: string[]
} {
  return {
    services: catalog.map((service) => ({
      ...service,
      price: service.showPrice && service.price ? service.price : null,
    })),
    categories: [...new Set(catalog.map((service) => service.category))],
  }
}

function formatCategoryLabel(key: string): string {
  return key
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function formatServiceName(key: string): string {
  return key
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function parseAbcServiceId(id: string): {
  categoryKey: string
  name: string
  index: number
} | null {
  const parts = id.split('::')
  if (parts.length !== 3) return null
  const index = Number(parts[2])
  if (Number.isNaN(index)) return null
  return { categoryKey: parts[0], name: parts[1], index }
}
