'use client'

import { useEffect, useState } from 'react'

import { getMediaUrl } from '@/lib/media'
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

  const paragraphs = announcement.body.split(/\n\n+/).filter(Boolean)

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="popup-announcement-title"
      onClick={dismiss}
    >
      <article
        className="animate-rise-in relative max-h-[90vh] w-full max-w-xl cursor-pointer overflow-y-auto rounded-t-[12rem] rounded-b-md border border-border bg-surface shadow-[var(--shadow-soft)]"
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

          <h2
            id="popup-announcement-title"
            className="t-display t-h3 mt-4 text-center uppercase tracking-[0.08em] text-gold-ink"
          >
            {announcement.headline}
          </h2>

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
