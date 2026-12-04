import { LegalPage } from '@/components/LegalPage'
import { getSlotsMapSafe } from '@/lib/data'
import { PRIVACY_POLICY } from '@/lib/legal'
import { buildPageMetadata } from '@/lib/seo'

export const revalidate = 60

export const metadata = buildPageMetadata(
  'Privacy Policy',
  'How Milano Nail Spa Flower Mound collects, uses, and protects your information.',
)

export default async function PrivacyPolicyPage() {
  const slots = await getSlotsMapSafe()
  return <LegalPage doc={PRIVACY_POLICY} slot={slots['blog-hero']} />
}
