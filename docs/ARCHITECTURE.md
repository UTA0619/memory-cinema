# Architecture

## Overview

MemoryCinema is a monorepo built with Turborepo and pnpm workspaces. The system is split into four layers: **presentation** (web + mobile apps), **domain packages** (shared logic), **AI pipeline** (async processing), and **infrastructure** (Supabase, Cloudflare, Vercel).

## Data Flow

```
User Input (memory text/photos/audio)
        ↓
POST /api/memories
        ↓
Memory stored in Supabase (status: pending)
        ↓
AI Pipeline (async)
  ├── Emotion classification (GPT-4o)
  ├── Scene decomposition (GPT-4o)
  ├── Image generation (Replicate SDXL)
  └── Narration script (GPT-4o → ElevenLabs)
        ↓
render_job created (status: queued)
        ↓
Render Worker (Vercel Workflow)
  ├── Fetch scenes + narration audio
  ├── Download licensed music
  ├── Assemble FFmpeg command
  ├── Render H.264 MP4
  └── Upload to Cloudflare R2
        ↓
render_job.status = complete
        ↓
Supabase Realtime → client update
        ↓
User sees completed video
```

## Monorepo Packages

### `packages/types`
Single-source-of-truth TypeScript interfaces for all domain models. No runtime dependencies — pure types only.

Key types: `Memory`, `Scene`, `RenderJob`, `EmotionalTimeline`, `UserProfile`, `Subscription`

### `packages/database`
Typed Supabase client generated from schema. All database access goes through this package. Contains migration files.

```ts
import { createClient } from '@memory-cinema/database'
const db = createClient({ supabaseUrl, supabaseKey })
```

### `packages/ai-engine`
Wrappers for all AI providers:
- `emotion-classifier.ts` — GPT-4o emotion analysis
- `scene-decomposer.ts` — GPT-4o scene generation
- `narration-engine.ts` — GPT-4o script + ElevenLabs synthesis
- `image-generator.ts` — Replicate SDXL
- `embedding-service.ts` — OpenAI text-embedding-3-small + pgvector

### `packages/storage`
Cloudflare R2 adapter with typed bucket operations. Handles: upload, signed URL generation, deletion, CDN cache busting.

Buckets:
- `raw-memories` — user-uploaded assets
- `rendered-videos` — completed renders
- `thumbnails` — generated thumbnails

### `packages/ui`
Design system built on shadcn/ui. Contains cinematic animation primitives, emotion color system, and all shared React components.

### `services/render-worker`
Durable Vercel Workflow for FFmpeg rendering. Crash-safe checkpoint between each step. Steps:
1. Fetch scene images from R2
2. Download narration audio from ElevenLabs
3. Select and download music
4. Build FFmpeg filter graph
5. Execute render
6. Upload output to R2
7. Update render_job status

## Database Schema

Key tables (all with RLS):

```sql
users           -- Supabase Auth + profile
memories        -- Core memory records
scenes          -- AI-decomposed scenes per memory
render_jobs     -- Async rendering queue
subscriptions   -- Stripe subscription state
share_links     -- Public share tokens
emotional_timelines  -- Aggregated emotion data
life_chapters   -- Detected life chapters
future_memories -- Future memory capsules
audit_logs      -- Data access audit trail
```

## Security Boundaries

- **RLS on all tables** — users can only read/write their own data
- **API routes validate JWT** — Supabase JWT middleware on all authenticated routes
- **Signed URLs** — R2 assets only accessible via short-lived signed URLs
- **Webhook verification** — Stripe webhooks verified via `stripe.webhooks.constructEvent`
- **Rate limiting** — Upstash Redis sliding window on all public endpoints

## Deployment Architecture

```
memorycinema.com        → Vercel (apps/web)
admin.memorycinema.com  → Vercel (apps/admin)
cdn.memorycinema.com    → Cloudflare R2 public bucket
api.memorycinema.com    → Vercel Edge Functions (apps/web/app/api)
```
