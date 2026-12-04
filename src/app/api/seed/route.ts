import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'

import { runFixImageSlots } from '@/lib/fix-image-slots'
import { getPayloadClient } from '@/lib/payload'
import { backfillStaffUsernames, runSeed, seedServiceCatalog } from '@/lib/seed'

export const maxDuration = 60

export async function POST(request: Request) {
  const secret = request.headers.get('x-seed-secret')
  if (!secret || secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const params = new URL(request.url).searchParams
  const fixOnly = params.get('fixImagesOnly') === 'true'
  const usernamesOnly = params.get('backfillUsernames') === 'true'
  // Menu only: syncs categories and services, leaving settings, photos, reviews and the blog alone.
  const menuOnly = params.get('menuOnly') === 'true'

  try {
    const payload = await getPayloadClient()

    if (usernamesOnly) {
      const result = await backfillStaffUsernames(payload)
      return NextResponse.json(result)
    }

    if (menuOnly) {
      const result = await seedServiceCatalog(payload)
      revalidateTag('site-content')
      revalidatePath('/', 'layout')
      return NextResponse.json({ success: true, menuOnly: true, ...result })
    }

    if (fixOnly) {
      const result = await runFixImageSlots(payload)
      return NextResponse.json(result)
    }

    const result = await runSeed(payload)
    revalidateTag('site-content')
    revalidatePath('/', 'layout')
    return NextResponse.json(result)
  } catch (error) {
    console.error(error)
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause.message : undefined
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Seed failed', cause },
      { status: 500 },
    )
  }
}
