import type { Metadata } from 'next'
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'

import { BUSINESS } from '@/lib/constants'
import { localBusinessJsonLd } from '@/lib/seo'
import { getSiteUrl } from '@/lib/siteUrl'
import { THEME_INIT_SCRIPT } from '@/lib/theme'

import './globals.css'

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
})

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: BUSINESS.name,
  description:
    'Luxury nail salon in Flower Mound, TX. Manicures, pedicures, nail art, lashes, and waxing.',
  metadataBase: new URL(getSiteUrl()),
  icons: {
    icon: '/scraped/cropped-FAVICON-Milano-Nail-Spa-Flower-Mound.png',
    shortcut: '/scraped/cropped-FAVICON-Milano-Nail-Spa-Flower-Mound.png',
    apple: '/scraped/cropped-FAVICON-Milano-Nail-Spa-Flower-Mound.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const jsonLd = localBusinessJsonLd({})

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`${cormorant.variable} ${dmSans.variable} min-h-screen bg-background text-foreground antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  )
}
