import Link from 'next/link'

import { PageHero } from '@/components/SiteImage'
import type { LegalDocument } from '@/lib/legal'
import type { SiteImageSlot } from '@/payload-types'

export function LegalPage({ doc, slot }: { doc: LegalDocument; slot?: SiteImageSlot | null }) {
  return (
    <>
      <PageHero eyebrow="Policies" title={doc.title} subtitle="Milano Nail Spa Flower Mound" slot={slot} />
      <section className="section-pad">
        <div className="container-luxury prose-heirloom max-w-3xl space-y-5">
          {doc.blocks.map((block, i) => {
            const text = (
              <>
                {block.text}
                {block.link && (
                  <>
                    {' '}
                    <Link href={block.link.href} className="text-gold-ink underline underline-offset-4">
                      {block.link.label}
                    </Link>
                  </>
                )}
              </>
            )
            if (block.type === 'h2')
              return (
                <h2 key={i} className="t-display t-h3 pt-8 text-foreground">
                  {text}
                </h2>
              )
            if (block.type === 'h3')
              return (
                <h3 key={i} className="pt-2 text-lg font-medium text-foreground">
                  {text}
                </h3>
              )
            if (block.type === 'li')
              return (
                <p key={i} className="flex gap-3">
                  <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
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
