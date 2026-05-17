import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'MemoryCinema — Transform Your Memories Into Cinema',
    template: '%s | MemoryCinema',
  },
  description:
    'AI-powered platform that transforms your memories into cinematic movie trailers, documentaries, and emotional timelines.',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://memorycinema.com',
    siteName: 'MemoryCinema',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@memorycinema',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} dark`}>
      <body className="min-h-screen bg-cinema-black font-sans text-cinema-cream antialiased">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
