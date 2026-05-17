import type { NextConfig } from 'next'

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

export default config
