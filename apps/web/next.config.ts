import type { NextConfig } from 'next'
import { withSentryConfig } from '@sentry/nextjs'

// Validate env at build time (import triggers Zod validation)
import './src/env'

const config: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.r2.cloudflarestorage.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.memorycinema.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
  experimental: {
    turbo: {},
  },
}

export default withSentryConfig(config, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT ?? 'memory-cinema-web',

  // Upload source maps only in CI/production
  silent: !process.env.CI,
  widenClientFileUpload: true,

  // Automatically instrument Next.js data fetching
  autoInstrumentServerFunctions: true,
  autoInstrumentMiddleware: true,

  // Treeshake Sentry from client bundle in dev
  disableLogger: true,
})
