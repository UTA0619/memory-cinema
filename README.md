# MemoryCinema 🎬

**Transform your memories into cinematic experiences.**

MemoryCinema is an AI-powered platform that transforms human memories into movie trailers, documentaries, emotional timelines, and future memory capsules — powered by GPT-4o, ElevenLabs, Replicate, and FFmpeg.

[![CI](https://github.com/UTA0619/memory-cinema/actions/workflows/ci.yml/badge.svg)](https://github.com/UTA0619/memory-cinema/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## Architecture

Monorepo built with **Turborepo** + **pnpm workspaces**.

```
apps/
  web/          Next.js 14 App Router — memorycinema.com
  mobile/       Expo React Native — iOS & Android
  admin/        Internal admin dashboard
  marketing/    Marketing site
packages/
  types/        Shared TypeScript domain models
  database/     Supabase typed client + migrations
  ai-engine/    OpenAI, Replicate, ElevenLabs wrappers
  storage/      Cloudflare R2 adapter
  ui/           Design system + shadcn/ui components
  config/       Shared ESLint, TypeScript, Tailwind configs
services/
  render-worker/ FFmpeg rendering — Vercel Workflow
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Web | Next.js 14, TypeScript, Tailwind CSS |
| Mobile | Expo React Native, NativeWind |
| Auth | Supabase Auth (magic link, Google, Apple) |
| Database | Supabase (PostgreSQL + pgvector + Realtime) |
| AI | OpenAI GPT-4o, Replicate, ElevenLabs |
| Video | FFmpeg (via Vercel Workflow) |
| Storage | Cloudflare R2 |
| Payments | Stripe (web) + RevenueCat (mobile) |
| Deploy | Vercel |
| Monitoring | Sentry, Vercel Observability |

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- Vercel CLI: `npm i -g vercel`
- Supabase CLI: `brew install supabase/tap/supabase`

### Setup

```bash
# 1. Clone
git clone https://github.com/UTA0619/memory-cinema.git
cd memory-cinema

# 2. Install dependencies
pnpm install

# 3. Pull environment variables
vercel link
vercel env pull .env.local

# 4. Start the database
supabase start

# 5. Run migrations
pnpm db:push

# 6. Start development
pnpm dev
```

## Development

```bash
pnpm dev          # Start all apps
pnpm build        # Build all apps
pnpm test         # Run all tests
pnpm lint         # Lint all packages
pnpm type-check   # TypeScript checks
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch naming, commit conventions, and PR process.

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Product Vision](docs/PRODUCT_VISION.md)
- [AI Systems](docs/AI_SYSTEMS.md)
- [Design System](docs/DESIGN_SYSTEM.md)
- [Security](docs/SECURITY.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Roadmap](docs/ROADMAP.md)

## License

MIT © MemoryCinema
