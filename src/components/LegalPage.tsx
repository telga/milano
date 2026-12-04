import Link from 'next/link'

import { PageHero } from '@/components/SiteImage'
import type { LegalDocument } from '@/lib/legal'
import type { SiteImageSlot } from '@/payload-types'

export function LegalPage({ doc, slot }: { doc: LegalDocument; slot?: SiteImageSlot | null }) {
  return (
    <>
      <PageHero title={doc.title} subtitle="Milano Nail Spa Flower Mound" slot={slot} />
      <section className="sheet section-pad">
        <div className="container-luxury max-w-3xl space-y-4 leading-relaxed text-muted">
          {doc.blocks.map((block, i) => {
            const text = (
              <>
                {block.text}
                {block.link && (
                  <>
                    {' '}
                    <Link href={block.link.href} className="text-gold hover:underline">
                      {block.link.label}
                    </Link>
                  </>
                )}
              </>
            )
            if (block.type === 'h2')
              return (
                <h2 key={i} className="t-display pt-6 text-2xl text-foreground">
                  {text}
                </h2>
              )
            if (block.type === 'h3')
              return (
                <h3 key={i} className="pt-2 text-sm uppercase tracking-[0.18em] text-gold-ink">
                  {text}
                </h3>
              )
            if (block.type === 'li')
              return (
                <p key={i} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                  <span>{text}</span>
                </p>
              )
            return <p key={i}>{text}</p>
          })}
        </div>
      </section>
    </>
  )
}
