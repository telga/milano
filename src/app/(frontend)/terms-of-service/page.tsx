import { LegalPage } from '@/components/LegalPage'
import { getSlotsMapSafe } from '@/lib/data'
import { TERMS_OF_SERVICE } from '@/lib/legal'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'Terms of Service',
  'Terms for appointment booking, SMS messaging, and services at Milano Nail Spa Flower Mound.',
)

export default async function TermsOfServicePage() {
  const slots = await getSlotsMapSafe()
  return <LegalPage doc={TERMS_OF_SERVICE} slot={slots['blog-hero']} />
}
