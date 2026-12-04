import { BlogCardGrid } from '@/components/ContentCards'
import { Relief } from '@/components/Relief'
import { PageHero } from '@/components/SiteImage'
import { getBlogPosts, getSlotsMapSafe } from '@/lib/data'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

export const metadata = buildPageMetadata('Blog', 'News and stories from Milano Nail Spa Flower Mound.')

export default async function BlogPage() {
  const [posts, slots] = await Promise.all([
    getBlogPosts().catch(() => []),
    getSlotsMapSafe(),
  ])

  return (
    <>
      <PageHero title="Blog" subtitle="Stories from Milano Nail Spa" slot={slots['blog-hero']} />
      <section className="sheet relief-host section-pad">
        <Relief variant="seal" monogram className="-right-64 -top-56 w-[34rem] lg:-right-48 lg:w-[42rem]" />
        <div className="container-luxury">
          <BlogCardGrid posts={posts} />
        </div>
      </section>
    </>
  )
}
