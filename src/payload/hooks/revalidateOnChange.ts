import { revalidatePath, revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Admin saves run inside Next route handlers, so purge the cache in-process.
 * The previous self-POST to /api/revalidate silently did nothing whenever
 * REVALIDATION_SECRET or NEXT_PUBLIC_SERVER_URL was unset or wrong.
 */
const revalidate = (tags: string[]) => {
  try {
    tags.forEach((tag) => revalidateTag(tag))
    revalidatePath('/', 'layout')
  } catch {
    // Outside a Next request (seed scripts via tsx) there is no cache to purge.
  }
}

export const revalidateOnChange: CollectionAfterChangeHook = ({ collection, doc }) => {
  revalidate(['site-content', collection.slug])
  return doc
}

export const revalidateOnDelete: CollectionAfterDeleteHook = ({ collection, doc }) => {
  revalidate(['site-content', collection.slug])
  return doc
}

export const revalidateGlobalOnChange: GlobalAfterChangeHook = ({ global }) => {
  revalidate(['site-content', global.slug])
}
