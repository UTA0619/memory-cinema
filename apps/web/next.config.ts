import type { NextConfig } from 'next'
import path from 'path'

const isDev = process.env.NEXT_PUBLIC_APP_ENV === 'development'

const config: NextConfig = {
  webpack(webpackConfig) {
    if (isDev) {
      webpackConfig.resolve = webpackConfig.resolve ?? {}
      webpackConfig.resolve.alias = {
        ...(webpackConfig.resolve.alias ?? {}),
        '@memory-cinema/render-worker': path.resolve(__dirname, 'lib/mocks/render-worker.ts'),
        'fluent-ffmpeg': path.resolve(__dirname, 'lib/mocks/render-worker.ts'),
      }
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
