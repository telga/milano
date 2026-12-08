import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { coverSizes, getMediaAlt, getMediaUrl } from '@/lib/media'
import type { BlogPost, Promotion, Specialty } from '@/payload-types'
import { cn } from '@/lib/utils'

/**
 * Promotions and specialties: a photograph over a caption, like a menu plate. Specialties
 * sit in the house petal; promotions are flyers, so they show whole in a plain rectangle.
 */
export function ContentCardGrid({
  items,
  basePath,
}: {
  items: Array<Promotion | Specialty>
  basePath?: '/promotions' | '/specialties'
}) {
  const flyer = basePath === '/promotions'
  if (!items.length) return null

  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <article key={item.id} data-reveal className="group">
          {item.image &&
            (flyer && typeof item.image === 'object' && item.image.width && item.image.height ? (
              <div className="photo lift rounded-lg shadow-[var(--elev-1)]">
                <Image
                  src={getMediaUrl(item.image)}
                  alt={getMediaAlt(item.image, item.title)}
                  width={item.image.width}
                  height={item.image.height}
                  className="block h-auto w-full"
                  sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
                />
              </div>
            ) : (
              <div className={cn('photo lift aspect-[4/5] shadow-[var(--elev-1)]', flyer ? 'rounded-lg' : 'petal')}>
                <Image
                  src={getMediaUrl(item.image)}
                  alt={getMediaAlt(item.image, item.title)}
                  fill
                  className="object-cover"
                  sizes={coverSizes('(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw', item.image, 4 / 5)}
                />
              </div>
            ))}
          <div className="mt-5 flex gap-4">
            <span className="num pt-1 text-lg text-gold-ink">{String(index + 1).padStart(2, '0')}</span>
            <div className="min-w-0">
              <h2 className="t-display t-h3 text-foreground">{item.title}</h2>
              {'subtitle' in item && item.subtitle && (
                <p className="mt-1 text-base text-muted">{item.subtitle}</p>
              )}
              {'details' in item && item.details ? (
                <RichText
                  data={item.details}
                  className="mt-3 space-y-3 text-base leading-relaxed text-muted [&_a]:text-gold-ink [&_a]:underline [&_a]:underline-offset-2 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:marker:text-gold"
                />
              ) : (
                item.body && <p className="mt-3 text-base leading-relaxed text-muted">{item.body}</p>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

export function BlogCardGrid({ posts }: { posts: BlogPost[] }) {
  if (!posts.length) {
    return <p className="text-muted">No stories yet.</p>
  }

  return (
    <div className="grid gap-12 md:grid-cols-2">
      {posts.map((post) => (
        <article key={post.id} data-reveal className="group relative">
          {post.featuredImage && (
            <div className="photo lift aspect-[16/10] rounded-lg shadow-[var(--elev-1)]">
              <Image
                src={getMediaUrl(post.featuredImage)}
                alt={getMediaAlt(post.featuredImage, post.title)}
                fill
                className="object-cover"
                sizes="(max-width:768px) 100vw, 50vw"
              />
            </div>
          )}
          <div className="mt-6">
            {post.publishedAt && (
              <p className="text-sm text-muted">
                {new Date(post.publishedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            )}
            <h2 className="t-display t-h3 mt-2 text-foreground transition-colors group-hover:text-gold-ink">
              {/* The whole card is the link; the title carries its name. */}
              <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
                {post.title}
              </Link>
            </h2>
            {post.excerpt && <p className="mt-3 text-base leading-relaxed text-muted">{post.excerpt}</p>}
            <span className="link-gold mt-3" aria-hidden>
              Read the story <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </article>
      ))}
    </div>
  )
}
