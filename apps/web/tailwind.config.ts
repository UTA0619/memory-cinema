import type { Config } from 'tailwindcss'
// eslint-disable-next-line @typescript-eslint/no-require-imports
const baseConfig = require('@memory-cinema/config/tailwind') as Config

const config: Config = {
  ...baseConfig,
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  theme: {
    ...(baseConfig.theme ?? {}),
    extend: {
      ...(baseConfig.theme?.extend ?? {}),
      colors: {
        ...(((baseConfig.theme?.extend as Record<string, unknown>)?.['colors'] as Record<
          string,
          unknown
        >) ?? {}),
        // shadcn/ui CSS variable colors
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        emotion: {
          joy: '#f59e0b',
          melancholy: '#3b82f6',
          nostalgia: '#92400e',
          anticipation: '#8b5cf6',
          grief: '#64748b',
          wonder: '#14b8a6',
          love: '#f43f5e',
        },
      },
    },
  },
}

export default config
