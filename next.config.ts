import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Dev only: let phones on the local network load the dev server (comma-separated hosts).
  allowedDevOrigins: process.env.DEV_LAN_HOSTS?.split(',').filter(Boolean),
  images: {
    // Photos are the product here: serve them near-original instead of the default q75.
    qualities: [90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'milanonailspaflowermound.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
  serverExternalPackages: [
    'drizzle-kit',
    'esbuild',
    'esbuild-register',
    '@esbuild-kit/esm-loader',
    'cloudinary',
    '@payloadcms/plugin-cloud-storage',
  ],
  outputFileTracingIncludes: {
    '/api/migrate': [
      './node_modules/drizzle-kit/**/*',
      './node_modules/esbuild/**/*',
      './node_modules/@esbuild/**/*',
      './node_modules/esbuild-register/**/*',
      './node_modules/@esbuild-kit/**/*',
    ],
  },
  async redirects() {
    return [
      { source: '/index', destination: '/', permanent: true },
      { source: '/about-us', destination: '/about', permanent: true },
      { source: '/contact-us', destination: '/contact', permanent: true },
      { source: '/promotion', destination: '/promotions', permanent: true },
      {
        source: '/distinctive-features-of-milano-nail-spa-in-flower-mound',
        destination: '/blog/distinctive-features-of-milano-nail-spa-in-flower-mound',
        permanent: true,
      },
      {
        source: '/detailed-article',
        destination: '/blog/distinctive-features-of-milano-nail-spa-in-flower-mound',
        permanent: true,
      },
      {
        source: '/appointment',
        destination: '/book',
        permanent: false,
      },
    ]
  },
  experimental: {
    reactCompiler: false,
  },
}

export default withPayload(nextConfig)
