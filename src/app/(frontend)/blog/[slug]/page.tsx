import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

import { BookButton } from '@/components/BookButton'
import { RichTextRenderer } from '@/components/RichTextRenderer'
import { resolveBookingHref } from '@/lib/booking'
import { getBlogPostBySlug, getSiteSettings } from '@/lib/data'
import { getMediaAlt, getMediaUrl } from '@/lib/media'
import { load } from '@/lib/motion'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const post = await getBlogPostBySlug(slug)
  if (!post) return buildPageMetadata('Blog Post')
  return buildPageMetadata(post.title, post.excerpt || undefined)
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const [post, settings] = await Promise.all([getBlogPostBySlug(slug), getSiteSettings().catch(() => null)])

  if (!post) notFound()

  const bookingHref = resolveBookingHref(settings)

  return (
    <article>
      <header className="container-luxury max-w-3xl pb-10 pt-8 sm:pt-12">
        <Link href="/blog" className="link-gold">
          <ArrowLeft className="h-4 w-4" /> All stories
        </Link>
        <p {...load(0)} className="eyebrow mt-6">
          Journal
          {post.publishedAt &&
            ` · ${new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`}
        </p>
        <h1 {...load(1)} className="t-display t-h1 mt-5">
          {post.title}
        </h1>
        {post.excerpt && (
          <p {...load(2)} className="lede mt-6">
            {post.excerpt}
          </p>
        )}
      </header>
      {post.featuredImage && (
        <div className="container-luxury max-w-5xl">
          <div {...load(3)} className="photo load-photo aspect-[16/9] rounded-md">
            <Image
              src={getMediaUrl(post.featuredImage)}
              alt={getMediaAlt(post.featuredImage, post.title)}
              fill
              priority
              sizes="(max-width:1024px) 100vw, 64rem"
              className="object-cover"
            />
          </div>
        </div>
      )}
      <div className="container-luxury max-w-3xl py-12 md:py-16">
        <RichTextRenderer content={post.content} />
        <div className="mt-12 border-t border-border pt-10">
          <BookButton bookingHref={bookingHref} size="lg" label="Book Appointment" className="w-full sm:w-auto" />
        </div>
      </div>
    </article>
  )
}
