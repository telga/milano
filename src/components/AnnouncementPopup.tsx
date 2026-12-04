'use client'

import { useEffect, useState } from 'react'

import { X } from 'lucide-react'

import { getMediaAlt, getMediaUrl } from '@/lib/media'
import type { PopupAnnouncement } from '@/payload-types'

type Props = {
  announcement: PopupAnnouncement | null
  siteLogoUrl?: string
  phone?: string
}

function storageKey(announcement: PopupAnnouncement) {
  const version = announcement.updatedAt || String(announcement.id)
  return `milano-popup-dismissed-${announcement.id}-${version}`
}

export function AnnouncementPopup({ announcement, siteLogoUrl, phone }: Props) {
  const [visible, setVisible] = useState(false)

  const dismiss = () => {
    if (!announcement) {
      setVisible(false)
      return
    }
    try {
      localStorage.setItem(storageKey(announcement), '1')
    } catch {
      // ignore
    }
    setVisible(false)
  }

  useEffect(() => {
    if (!announcement) return
    try {
      const dismissed = localStorage.getItem(storageKey(announcement))
      if (!dismissed) setVisible(true)
    } catch {
      setVisible(true)
    }
  }, [announcement])

  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!announcement || !visible) return null

  const logoSrc = announcement.logo ? getMediaUrl(announcement.logo) : siteLogoUrl

  const paragraphs = (announcement.body ?? '').split(/\n\n+/).filter(Boolean)
  const headline = announcement.headline?.trim()
  const image = announcement.image && typeof announcement.image === 'object' ? announcement.image : null
  const imageSrc = image ? getMediaUrl(image) : null
  const imageAlt = getMediaAlt(image, headline || 'Announcement from Milano Nail Spa Flower Mound')

  // Picture-only popup (a flyer): the picture is the card, with no letter framing around it.
  if (imageSrc && !headline && !paragraphs.length) {
    return (
      <div
        className="animate-fade-in fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Announcement"
        onClick={dismiss}
      >
        <figure className="animate-rise-in relative max-h-[90vh] max-w-xl cursor-pointer overflow-hidden rounded-lg shadow-[var(--elev-3)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded flyer of unknown size */}
          <img
            src={imageSrc}
            alt={imageAlt}
            width={image?.width ?? undefined}
            height={image?.height ?? undefined}
            className="block h-auto max-h-[90vh] w-full object-contain"
          />
          {/* Top-left: flyers usually put the logo top-right. */}
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close announcement"
            className="absolute left-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-[var(--elev-1)]"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </figure>
      </div>
    )
  }

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={headline ? 'popup-announcement-title' : undefined}
      aria-label={headline ? undefined : 'Announcement'}
      onClick={dismiss}
    >
      <article
        className="animate-rise-in relative max-h-[90vh] w-full max-w-xl cursor-pointer overflow-y-auto petal border border-border bg-surface shadow-[var(--elev-3)]"
        onClick={dismiss}
      >
        <div className="relative px-6 pb-10 pt-16 sm:px-12 sm:pb-12 sm:pt-20">
          {logoSrc && (
            <div className="mb-6 flex flex-col items-center gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoSrc} alt="" className="h-16 w-16 object-contain" />
              {phone && <p className="text-sm text-gold-ink">{phone}</p>}
              {announcement.instagramHandle && (
                <p className="text-sm text-muted">{announcement.instagramHandle}</p>
              )}
            </div>
          )}

          <p className="text-center text-sm text-muted">Tap anywhere to close</p>

          {imageSrc && (
            // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded flyer of unknown size
            <img
              src={imageSrc}
              alt={imageAlt}
              width={image?.width ?? undefined}
              height={image?.height ?? undefined}
              className="mx-auto mt-4 block h-auto max-h-[50vh] w-full rounded-md object-contain"
            />
          )}

          {headline && (
            <h2
              id="popup-announcement-title"
              className="t-display t-h3 mt-4 text-center uppercase tracking-[0.08em] text-gold-ink"
            >
              {headline}
            </h2>
          )}

          <div className="mt-6 space-y-4 text-center text-base leading-relaxed text-foreground/90">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))}
          </div>

          {announcement.highlightLine && (
            <p className="num mt-6 text-center text-xl text-gold-ink">
              {announcement.highlightLine}
            </p>
          )}

          {announcement.signature && (
            <p className="mt-8 whitespace-pre-line text-center font-display text-xl italic text-gold-ink sm:text-2xl">
              {announcement.signature}
            </p>
          )}
        </div>
      </article>
    </div>
  )
}
