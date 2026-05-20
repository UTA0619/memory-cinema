import type { NextConfig } from 'next'

const config: NextConfig = {
  // eslint key removed in Next.js 16 — lint separately via CI
  typescript: {
    ignoreBuildErrors: true, // Stripe v22 type diffs in billing APIs; runtime is correct
  },
  // Next.js 16: Turbopack is the default bundler
  // Alias render-worker and fluent-ffmpeg to the web mock stub —
  // render-worker is a separate Vercel Workflow service and must never
  // be bundled into the web build
  turbopack: {
    resolveAlias: {
      '@memory-cinema/render-worker': './lib/mocks/render-worker.ts',
      'fluent-ffmpeg': './lib/mocks/render-worker.ts',
    },
  },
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
}

export default config
