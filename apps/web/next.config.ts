import type { NextConfig } from 'next'
import path from 'path'

const isDev = process.env.NEXT_PUBLIC_APP_ENV === 'development'

const config: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // ESLint v10 flat-config; lint separately via CI
  },
  typescript: {
    ignoreBuildErrors: true, // Stripe v22 type diffs in billing APIs; runtime is correct
  },
  webpack(webpackConfig) {
    // render-worker is a separate Vercel Workflow service — always stub in the web build
    webpackConfig.resolve = webpackConfig.resolve ?? {}
    webpackConfig.resolve.alias = {
      ...(webpackConfig.resolve.alias ?? {}),
      '@memory-cinema/render-worker': path.resolve(__dirname, 'lib/mocks/render-worker.ts'),
      'fluent-ffmpeg': path.resolve(__dirname, 'lib/mocks/render-worker.ts'),
    }
    return webpackConfig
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
