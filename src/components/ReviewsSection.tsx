import { ArrowUpRight, Star } from 'lucide-react'

import { SectionHeading } from '@/components/SectionHeading'
import { GOOGLE_REVIEWS_URL } from '@/lib/siteCopy'
import type { Review } from '@/payload-types'

/** Reviews longer than this get a "Read more" toggle. */
const PREVIEW_CHARS = 220

function formatDate(date?: string | null) {
  return date ? new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : null
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5 text-gold" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className="h-4 w-4" fill={i < rating ? 'currentColor' : 'none'} aria-hidden />
      ))}
    </span>
  )
}

/** "What our customers say": Google reviews as a swipeable row of cards. */
export function ReviewsSection({ reviews, eyebrow }: { reviews: Review[]; eyebrow?: string }) {
  if (!reviews.length) return null

  return (
    <section aria-label="Customer reviews" className="section-pad overflow-hidden">
      <div className="container-luxury">
        <SectionHeading
          eyebrow={eyebrow ?? 'Testimonials'}
          title="What Our Customers"
          accent="Say."
          aside={
            <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="link-gold">
              Read more on Google <ArrowUpRight className="h-4 w-4" />
            </a>
          }
          className="mb-10"
        />
        <ul
          tabIndex={0}
          aria-label="Reviews, scroll sideways for more"
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 sm:mx-0 sm:px-0"
        >
          {reviews.map((review) => {
            const long = review.text.length > PREVIEW_CHARS
            const date = formatDate(review.date)
            return (
              <li
                key={review.id}
                data-reveal
                className="luxury-card flex w-[85vw] max-w-sm shrink-0 snap-start flex-col p-6 sm:w-[22rem]"
              >
                <Stars rating={review.rating} />
                <blockquote className="mt-4 flex-1 text-base leading-relaxed text-foreground">
                  {long ? (
                    <details className="group">
                      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">
                          “{review.text.slice(0, PREVIEW_CHARS).trimEnd()}…”
                        </span>
                        <span className="link-gold mt-2 group-open:hidden">Read more</span>
                      </summary>
                      <p className="whitespace-pre-line">“{review.text}”</p>
                    </details>
                  ) : (
                    <p className="whitespace-pre-line">“{review.text}”</p>
                  )}
                </blockquote>
                <footer className="mt-6 border-t border-border pt-4">
                  <p className="font-medium text-foreground">{review.name}</p>
                  <p className="text-sm text-muted">{date ? `Google review · ${date}` : 'Google review'}</p>
                </footer>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
