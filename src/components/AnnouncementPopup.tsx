'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { getMediaAlt, getMediaUrl } from '@/lib/media'
import { cn } from '@/lib/utils'
import type { PopupAnnouncement } from '@/payload-types'

type Props = {
  announcement: PopupAnnouncement | null
  siteLogoUrl?: string
  phone?: string
}

/**
 * Admin-managed homepage notice, laid out as on Milano Frisco: a card that rises in
 * at the bottom right (full width on phones) and leaves the page usable behind it.
 * Opens on every load of the homepage; closing it only hides it for that visit.
 */
export function AnnouncementPopup({ announcement, siteLogoUrl, phone }: Props) {
  const [visible, setVisible] = useState(false)

  // Opened after mount (not during SSR) so the dialog never mismatches hydration.
  useEffect(() => {
    if (announcement) setVisible(true)
  }, [announcement])

  if (!announcement) return null

  const logoSrc = announcement.logo ? getMediaUrl(announcement.logo) : siteLogoUrl
  const paragraphs = (announcement.body ?? '').split(/\n\n+/).filter(Boolean)
  const headline = announcement.headline?.trim()
  const image = announcement.image && typeof announcement.image === 'object' ? announcement.image : null
  const imageSrc = image ? getMediaUrl(image) : null
  // Picture-only popup (a flyer): no letter chrome around it.
  const hasText = Boolean(headline || paragraphs.length)

  return (
    <Dialog.Root open={visible} onOpenChange={setVisible}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-fade-in fixed inset-0 z-[200] bg-black/40" />
        <Dialog.Content
          aria-describedby={paragraphs.length ? 'popup-announcement-body' : undefined}
          className={cn(
            'animate-rise-in fixed inset-x-4 bottom-4 z-[210] max-h-[85vh] overflow-y-auto sm:inset-x-auto sm:bottom-8 sm:right-8 sm:w-[30rem]',
            hasText
              ? 'rounded-lg border border-border border-t-4 border-t-gold bg-surface shadow-[var(--elev-3)]'
              : 'rounded-lg border border-border bg-surface p-2 shadow-[var(--elev-3)]',
          )}
        >
          <div className={hasText ? 'p-6 sm:p-8' : 'relative'}>
            <div
              className={cn(
                'flex items-start justify-between gap-4',
                // Top-left: flyers usually put the logo top-right.
                !hasText && 'absolute left-2 top-2 z-10',
              )}
            >
              {hasText && <p className="eyebrow">A note from Milano</p>}
              <Dialog.Close asChild>
                <Button
                  type="button"
                  variant="utility"
                  size="icon"
                  className={cn('shrink-0', hasText ? '-mr-2 -mt-2' : 'bg-surface/90 shadow-[var(--elev-1)]')}
                  aria-label="Close notice"
                >
                  <X className="h-4 w-4" aria-hidden />
                </Button>
              </Dialog.Close>
            </div>

            {imageSrc && (
              <div className={hasText ? 'mt-4' : 'overflow-hidden rounded-md'}>
                {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded flyer of unknown size */}
                <img
                  src={imageSrc}
                  alt={getMediaAlt(image, headline || 'Announcement from Milano Nail Spa Flower Mound')}
                  width={image?.width ?? undefined}
                  height={image?.height ?? undefined}
                  className={cn('block h-auto w-full object-contain', hasText ? 'max-h-[40vh] rounded-md' : 'max-h-[75vh]')}
                />
              </div>
            )}

            {/* Radix needs a title for screen readers even when the popup is a picture. */}
            <Dialog.Title className={headline ? 't-display t-h3 mt-4 text-foreground' : 'sr-only'}>
              {headline || 'Announcement'}
            </Dialog.Title>

            {paragraphs.length > 0 && (
              <div id="popup-announcement-body" className="mt-5 space-y-3 text-base leading-relaxed text-muted">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                ))}
              </div>
            )}

            {announcement.highlightLine && (
              <p className="mt-5 font-display text-xl italic text-gold-ink">{announcement.highlightLine}</p>
            )}

            {hasText && (announcement.signature || logoSrc || phone || announcement.instagramHandle) && (
              <div className="mt-6 flex items-end justify-between gap-4 border-t border-border pt-5">
                <div className="text-sm">
                  {announcement.signature && (
                    <p className="whitespace-pre-line font-display text-lg italic text-foreground">{announcement.signature}</p>
                  )}
                  <p className="mt-1 text-xs text-muted">
                    {[phone, announcement.instagramHandle].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {logoSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoSrc} alt="" className="h-12 w-12 object-contain" />
                )}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
