#!/bin/bash
# MemoryCinema — GitHub Issues Bootstrap
# Creates all 220 issues across 20 epics
set -e
REPO="UTA0619/memory-cinema"

issue() {
  local title="$1" body="$2" labels="$3" milestone="$4"
  gh issue create --repo "$REPO" --title "$title" --body "$body" --label "$labels" --milestone "$milestone"
  sleep 0.5
}

# ── EPIC 1: Core Platform ────────────────────────────────────────────────────
issue "[EPIC-001] Core Platform" \
"## Objective
Bootstrap the foundational monorepo architecture, authentication, database, and deployment pipeline.

## Success Metrics
- [ ] \`pnpm dev\` starts all apps from root
- [ ] Auth works end-to-end (sign up → sign in → protected route)
- [ ] CI passes on every PR
- [ ] Preview deployments created automatically

## Child Issues
- [ ] EPIC-001-01: Initialize monorepo with Turborepo
- [ ] EPIC-001-02: Configure Next.js 14 App Router
- [ ] EPIC-001-03: Set up Supabase with RLS
- [ ] EPIC-001-04: Implement auth (magic link + OAuth)
- [ ] EPIC-001-05: Build Cloudflare R2 adapter
- [ ] EPIC-001-06: Configure Vercel projects
- [ ] EPIC-001-07: Create shared packages/types
- [ ] EPIC-001-08: Environment variable management
- [ ] EPIC-001-09: Database migration pipeline
- [ ] EPIC-001-10: Error monitoring (Sentry)
- [ ] EPIC-001-11: CODEOWNERS + branch protection
- [ ] EPIC-001-12: ESLint + Prettier + Husky" \
"type: epic,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Initialize monorepo with Turborepo and pnpm workspaces" \
"## Description
Set up the foundational monorepo. Initialize \`pnpm-workspace.yaml\`, \`turbo.json\` with build/test/lint/dev pipelines. Configure path aliases and TypeScript project references.

## Acceptance Criteria
- [ ] \`pnpm install\` works from root
- [ ] \`turbo run build\` succeeds with zero packages
- [ ] All apps reference \`@memory-cinema/types\`
- [ ] \`packages/config\` exports shared ESLint + TypeScript configs

## Implementation Notes
Use \`turbo@2.x\`. Configure \`dependsOn: [\"^build\"]\` for correctness. Add \`.turbo\` to \`.gitignore\`.

## Dependencies
None — first issue

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Configure Next.js 14 App Router web app skeleton" \
"## Description
Create \`apps/web\` with App Router, Tailwind CSS, shadcn/ui base, route groups \`(marketing)\`, \`(auth)\`, \`(app)\`. Configure \`next.config.ts\` with image domains and env validation via \`@t3-oss/env-nextjs\`.

## Acceptance Criteria
- [ ] Dev server runs on :3000
- [ ] Route groups resolve correctly
- [ ] Env validation throws on missing required keys
- [ ] Tailwind dark mode configured (class strategy)

## Dependencies
EPIC-001-01

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: web" "M1: Foundation & Architecture"

issue "Set up Supabase project with Row Level Security baseline" \
"## Description
Create Supabase project, configure \`packages/database\` with typed client. Define core tables: \`users\`, \`memories\`, \`scenes\`, \`render_jobs\`, \`subscriptions\`. Enable RLS on all tables with authenticated-user policies. Generate TypeScript types from schema.

## Acceptance Criteria
- [ ] All tables created with correct schema
- [ ] RLS prevents cross-user data access (verified with test)
- [ ] TypeScript types auto-generated via \`supabase gen types\`
- [ ] \`packages/database\` exports typed client

## Dependencies
EPIC-001-01

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: database,tech: supabase" "M1: Foundation & Architecture"

issue "Implement Supabase Auth with magic link + Google + Apple OAuth" \
"## Description
Configure Supabase Auth in web app. Implement magic link, Google OAuth, and Apple Sign-In. Create auth middleware for protected routes. Store \`user_profile\` on first sign-in via database trigger.

## Acceptance Criteria
- [ ] Magic link auth works
- [ ] Google OAuth works
- [ ] Apple Sign-In works
- [ ] Protected routes redirect unauthenticated users
- [ ] User profile auto-created on first sign-in

## Dependencies
EPIC-001-03

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: auth,tech: supabase" "M1: Foundation & Architecture"

issue "Build Cloudflare R2 storage adapter in packages/storage" \
"## Description
Create typed storage adapter supporting upload, signed URL generation, deletion. Configure CORS for web + mobile origins. Set up buckets: \`raw-memories\`, \`rendered-videos\`, \`thumbnails\`.

## Acceptance Criteria
- [ ] Upload returns a signed URL
- [ ] Signed URLs expire correctly (1h default)
- [ ] CORS allows web and mobile origins
- [ ] Separate buckets configured

## Dependencies
EPIC-001-01

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: storage,tech: cloudflare" "M1: Foundation & Architecture"

issue "Configure Vercel monorepo projects with Preview deployments" \
"## Description
Link \`apps/web\` and \`apps/admin\` as separate Vercel projects. Configure build commands using Turbo. Set up Preview deployments per PR. Configure production domain.

## Acceptance Criteria
- [ ] Push to \`main\` deploys both apps
- [ ] PR creates preview URL comment on GitHub
- [ ] Preview and production environments have separate env vars

## Dependencies
EPIC-001-01, EPIC-001-02

## Priority / Complexity
P0 / S" \
"type: chore,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Create shared packages/types with domain models" \
"## Description
Define TypeScript interfaces for all domain models: Memory, Scene, RenderJob, EmotionalTimeline, FutureMemory, Subscription, UserProfile. Include Zod schemas for runtime validation.

## Acceptance Criteria
- [ ] All apps import from \`@memory-cinema/types\`
- [ ] No duplicate type definitions exist elsewhere
- [ ] Zod schemas validate at runtime boundaries

## Dependencies
EPIC-001-01

## Priority / Complexity
P0 / S" \
"type: feature,priority: P0,domain: web" "M1: Foundation & Architecture"

issue "Set up environment variable management with @t3-oss/env-nextjs" \
"## Description
Document all required env vars. Configure \`vercel env pull\` workflow. Create \`.env.example\`. Add schema validation. Ensure secrets are never committed.

## Acceptance Criteria
- [ ] New dev can onboard by running \`vercel env pull\`
- [ ] Missing vars cause build failure with descriptive error
- [ ] \`.env.example\` stays up to date with all vars

## Priority / Complexity
P0 / S" \
"type: chore,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Implement database migration pipeline with CI checks" \
"## Description
Set up Supabase CLI migration workflow. Migrations run in CI on PRs. Create seed script for development. Document rollback procedure.

## Acceptance Criteria
- [ ] \`supabase db push\` runs in CI
- [ ] Failed migrations block merge
- [ ] Seed populates dev DB with realistic test data

## Priority / Complexity
P1 / M" \
"type: chore,priority: P1,domain: database,tech: supabase" "M1: Foundation & Architecture"

issue "Integrate Sentry error monitoring + Vercel observability" \
"## Description
Integrate Sentry in \`apps/web\` and \`apps/mobile\`. Configure source maps upload in CI. Set up Vercel Speed Insights and Web Analytics. Create alerting rules for P0 error rates.

## Acceptance Criteria
- [ ] Errors appear in Sentry with source maps
- [ ] Vercel dashboard shows Core Web Vitals
- [ ] Alert fires when error rate exceeds threshold

## Priority / Complexity
P1 / M" \
"type: chore,priority: P1,domain: analytics,domain: devops" "M1: Foundation & Architecture"

issue "Create CODEOWNERS, PR template, and branch protection rules" \
"## Description
Define CODEOWNERS. Create PR template with checklist. Configure branch protection: require 1 approval, status checks must pass, no force-push to main.

## Acceptance Criteria
- [ ] PR template auto-populates
- [ ] CODEOWNERS auto-requested on relevant files
- [ ] Direct pushes to main blocked

## Priority / Complexity
P1 / XS" \
"type: chore,priority: P1,domain: devops" "M1: Foundation & Architecture"

issue "Configure ESLint, Prettier, and Husky pre-commit hooks" \
"## Description
Set up \`packages/config\` with shared ESLint config (Next.js rules + TypeScript strict). Configure Prettier. Add Husky + lint-staged to run lint + format on staged files before commit.

## Acceptance Criteria
- [ ] \`pnpm lint\` passes on clean repo
- [ ] Pre-commit hook runs lint-staged
- [ ] Prettier formats consistently across all packages

## Priority / Complexity
P1 / XS" \
"type: chore,priority: P1,domain: devops" "M1: Foundation & Architecture"

# ── EPIC 2: AI Memory Engine ─────────────────────────────────────────────────
issue "[EPIC-002] AI Memory Engine" \
"## Objective
Build the complete AI pipeline that ingests memories and transforms them into structured cinematic data: emotion scores, scenes, tags, embeddings, and narration.

## Child Issues
- [ ] EPIC-002-01: Memory ingestion API
- [ ] EPIC-002-02: Emotion classification (GPT-4o)
- [ ] EPIC-002-03: Scene decomposition engine
- [ ] EPIC-002-04: Replicate image generation
- [ ] EPIC-002-05: Async render job queue
- [ ] EPIC-002-06: Memory tagging (people, places, dates)
- [ ] EPIC-002-07: Memory deduplication (pgvector)
- [ ] EPIC-002-08: Privacy classifier
- [ ] EPIC-002-09: Memory relationship graph
- [ ] EPIC-002-10: AI memory enrichment (GPT-4V)
- [ ] EPIC-002-11: AI cost tracking + rate limiting" \
"type: epic,priority: P0,domain: ai-engine" "M2: AI Memory Engine Alpha"

issue "Design memory ingestion schema and multi-modal input API" \
"## Description
Define \`POST /api/memories\` endpoint accepting text, images, audio, video, dates, locations, and tagged people. Validate with Zod. Store raw assets in R2, metadata in Supabase. Return \`memory_id\` for async processing.

## Acceptance Criteria
- [ ] All input types accepted and validated
- [ ] Assets stored in R2 with correct bucket
- [ ] Memory record created with \`status: pending\`
- [ ] Returns memory_id immediately (async processing)

## Dependencies
EPIC-001-03, EPIC-001-05

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: ai-engine,tech: supabase" "M2: AI Memory Engine Alpha"

issue "Implement emotion classification with GPT-4o" \
"## Description
Build \`packages/ai-engine/emotion-classifier.ts\`. Given memory text + metadata, classify into: joy, melancholy, nostalgia, anticipation, grief, wonder, love. Return confidence scores and dominant emotion. Cache results in Supabase.

## Acceptance Criteria
- [ ] Classification returns in < 3s
- [ ] Confidence score > 0.7 for 90% of test cases
- [ ] Results cached — same memory not re-classified
- [ ] Returns both dominant emotion and full scores map

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: ai-engine,tech: openai" "M2: AI Memory Engine Alpha"

issue "Build memory scene decomposition engine (5-7 scenes per memory)" \
"## Description
Use GPT-4o to decompose a memory into 5-7 cinematic scenes. Each scene includes: visual description, emotional beat, camera angle, color palette, music mood. Output JSON matching Scene type.

## Acceptance Criteria
- [ ] Scene decomposition completes
- [ ] Each scene has all required fields
- [ ] Output validates against Scene schema
- [ ] 5-7 scenes generated per memory

## Dependencies
EPIC-002-02

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: ai-engine,tech: openai" "M2: AI Memory Engine Alpha"

issue "Integrate Replicate for AI image generation per scene" \
"## Description
Call SDXL via Replicate API for each scene. Implement retry logic, cost tracking, result caching. Store generated images in R2 with scene association.

## Acceptance Criteria
- [ ] Images generated for all scenes
- [ ] Retries handle transient failures (up to 3)
- [ ] Cost logged per job in Supabase
- [ ] Images stored in R2 linked to scene

## Dependencies
EPIC-002-03, EPIC-001-05

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: ai-engine,domain: rendering,tech: replicate" "M2: AI Memory Engine Alpha"

issue "Create async render job queue with Supabase Realtime status updates" \
"## Description
Implement \`render_jobs\` table with states: queued → processing → complete → failed. Use Supabase Realtime to push status updates to client. Web UI shows live progress bar. Implement job timeout and dead-letter handling.

## Acceptance Criteria
- [ ] Client receives status without polling
- [ ] Jobs auto-retry on failure (max 3x)
- [ ] Dead jobs visible in admin
- [ ] Timeout after 30 minutes

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: ai-engine,domain: database,tech: supabase" "M2: AI Memory Engine Alpha"

issue "Build memory tagging: people, places, dates, objects" \
"## Description
On memory ingestion, extract named entities using GPT-4o function calling. Identify people, locations, dates, and significant objects. Store as structured tags. Enable tag-based filtering.

## Acceptance Criteria
- [ ] Tags extracted from 95%+ of memories
- [ ] False positive rate < 5% on test set
- [ ] Searchable/filterable by tag in memory library

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: ai-engine,tech: openai" "M2: AI Memory Engine Alpha"

issue "Implement memory deduplication via pgvector embeddings" \
"## Description
Generate embeddings for each memory using \`text-embedding-3-small\`. Store in Supabase pgvector. On new memory ingestion, check cosine similarity. Warn user of potential duplicates above 0.92 threshold.

## Acceptance Criteria
- [ ] Embeddings generated for all memories
- [ ] Duplicates detected and user warned before save
- [ ] Similarity threshold configurable

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: ai-engine,tech: openai,tech: supabase" "M2: AI Memory Engine Alpha"

issue "Create memory privacy classifier" \
"## Description
Analyze memory content for sensitive categories: health, relationships, finances, trauma. Assign privacy level: public/friends/private. Default sensitive memories to private. User can override.

## Acceptance Criteria
- [ ] Sensitive content detected correctly
- [ ] Defaults applied on creation
- [ ] User can change privacy level
- [ ] Sharing blocked for private memories

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: ai-engine,domain: privacy,tech: openai" "M2: AI Memory Engine Alpha"

issue "Build memory relationship graph (shared people/places connections)" \
"## Description
Build graph structure linking memories through shared people, places, and time proximity. Expose graph query API. Use graph data to inform emotional timeline and documentary structure.

## Acceptance Criteria
- [ ] Related memories linked in DB
- [ ] API returns N-degree connections
- [ ] Timeline uses relationship data

## Priority / Complexity
P2 / XL" \
"type: feature,priority: P2,domain: ai-engine,domain: database" "M3: Cinematic Rendering Beta"

issue "Implement AI memory enrichment (fill sparse context via GPT-4V)" \
"## Description
When a memory has sparse context (e.g., just a photo), use GPT-4V to analyze the image and enrich with probable context: season, approximate decade, mood, setting. Present enrichment suggestions to user for acceptance.

## Acceptance Criteria
- [ ] Images analyzed by GPT-4V
- [ ] Enrichment suggestions accurate on test set
- [ ] User can accept/reject each suggestion individually

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: ai-engine,tech: openai" "M2: AI Memory Engine Alpha"

issue "Create AI API cost tracking and per-tier rate limiting" \
"## Description
Track OpenAI and Replicate costs per user per render. Enforce monthly cost limits per subscription tier. Alert when user approaches limit. Log all API calls in Supabase.

## Acceptance Criteria
- [ ] Costs tracked accurately per render
- [ ] Rate limits enforced by tier
- [ ] Admin dashboard shows cost by user
- [ ] Warning at 80%, hard block at 100%

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: ai-engine,domain: billing" "M4: Subscription & Monetization"

# ── EPIC 3: Cinematic Rendering Engine ───────────────────────────────────────
issue "[EPIC-003] Cinematic Rendering Engine" \
"## Objective
Build the FFmpeg-based rendering pipeline that transforms AI-generated scenes into shareable cinematic videos.

## Child Issues
- [ ] EPIC-003-01: Movie trailer renderer (60s)
- [ ] EPIC-003-02: Documentary renderer (5min)
- [ ] EPIC-003-03: 8 cinematography style presets
- [ ] EPIC-003-04: FFmpeg worker (Vercel Workflow)
- [ ] EPIC-003-05: Render preview system
- [ ] EPIC-003-06: Music library integration
- [ ] EPIC-003-07: Render job management API
- [ ] EPIC-003-08: Social media aspect ratio exports
- [ ] EPIC-003-09: Render history + version management
- [ ] EPIC-003-10: Collaborative memory cinema
- [ ] EPIC-003-11: Render cost estimation" \
"type: epic,priority: P0,domain: rendering" "M3: Cinematic Rendering Beta"

issue "Implement movie trailer renderer — 60s H.264 MP4 via FFmpeg" \
"## Description
Combine AI-generated scene images with ElevenLabs narration, royalty-free music, Ken Burns effect, scene transitions, title cards, and end card with app branding. Output H.264 MP4 1080p.

## Acceptance Criteria
- [ ] 60s trailer renders successfully
- [ ] Includes all elements (narration, music, Ken Burns, transitions, title cards)
- [ ] Output < 100MB
- [ ] Renders complete in < 5 minutes

## Dependencies
EPIC-002-04, EPIC-009-01

## Priority / Complexity
P0 / XL" \
"type: feature,priority: P0,domain: rendering,tech: ffmpeg,tech: elevenlabs" "M3: Cinematic Rendering Beta"

issue "Build documentary renderer — 5-minute long-form with chapters" \
"## Description
Extended format with chapter structure based on memory timeline, talking-head placeholder sections with narration, photo montage sequences, chapter title cards, full emotional arc, credits sequence.

## Acceptance Criteria
- [ ] Documentary renders with correct chapter structure
- [ ] All sections present
- [ ] Runtime 4-6 minutes
- [ ] Chapter titles match life chapter names

## Dependencies
EPIC-003-01

## Priority / Complexity
P1 / XL" \
"type: feature,priority: P1,domain: rendering,tech: ffmpeg,tech: elevenlabs" "M3: Cinematic Rendering Beta"

issue "Create 8 cinematography style presets" \
"## Description
Implement 8 distinct visual styles: Vintage Super 8, Modern Minimalist, Cinematic Epic, Dreamy Soft Focus, Black & White Noir, Vibrant Technicolor, Raw Documentary, Animated Watercolor. Each configures: color grading LUT, font, transition type, music mood, narration tone.

## Acceptance Criteria
- [ ] All 8 styles render visually distinct
- [ ] Style selection persists with render job
- [ ] User can switch style and re-render

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: rendering,domain: ai-engine" "M3: Cinematic Rendering Beta"

issue "Implement FFmpeg worker as durable Vercel Workflow (crash-safe)" \
"## Description
Create \`services/render-worker\` as a durable Vercel Workflow. Steps: fetch assets → generate narration → download music → assemble FFmpeg command → render → upload to R2 → update render_job status. Crash-safe checkpointing between steps.

## Acceptance Criteria
- [ ] Worker survives crashes mid-render
- [ ] Checkpointing resumes from last successful step
- [ ] Output uploaded to R2 with correct metadata
- [ ] render_job status updated throughout

## Priority / Complexity
P0 / XL" \
"type: feature,priority: P0,domain: rendering,domain: devops,tech: ffmpeg" "M3: Cinematic Rendering Beta"

issue "Build render preview system (10s preview + thumbnail before full render)" \
"## Description
Before full render, generate a 10-second preview clip and thumbnail. Preview renders in < 60 seconds. Gate full render on user approval of preview.

## Acceptance Criteria
- [ ] Preview renders in < 60s
- [ ] Thumbnail generated at correct dimensions
- [ ] User approves before full render starts
- [ ] Previews stored with short TTL (24h)

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: rendering,tech: ffmpeg" "M3: Cinematic Rendering Beta"

issue "Integrate royalty-free music library with emotion matching" \
"## Description
License or integrate a royalty-free music API. Match music to dominant emotion and style. Implement fade-in/fade-out, music ducking under narration via FFmpeg.

## Acceptance Criteria
- [ ] Music selected automatically by emotion
- [ ] Music ducking works correctly under narration
- [ ] No licensing violations
- [ ] Mood mapping covers all 7 emotion types

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: rendering,tech: ffmpeg" "M3: Cinematic Rendering Beta"

issue "Create render job management API (/api/render CRUD)" \
"## Description
POST /api/render to start. GET /api/render/[jobId] for status. DELETE /api/render/[jobId] to cancel. GET /api/render/[jobId]/download for signed URL. Rate-limit by subscription tier.

## Acceptance Criteria
- [ ] All endpoints functional
- [ ] Rate limits enforced per tier
- [ ] Download URL expires after 24h
- [ ] Cancel stops queued jobs

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: rendering" "M3: Cinematic Rendering Beta"

issue "Implement social media aspect ratio exports (9:16, 1:1, 16:9)" \
"## Description
After primary render, auto-generate: 9:16 vertical (TikTok/Reels), 1:1 square (Instagram), 16:9 landscape (YouTube). Each crop uses smart focal points from scene composition.

## Acceptance Criteria
- [ ] All three ratios generated
- [ ] Focal points correctly preserved in each crop
- [ ] Exports available in download UI

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: rendering,domain: sharing,tech: ffmpeg" "M6: Growth & Viral Systems"

issue "Build render history and version management" \
"## Description
Store all render attempts per memory. Allow user to view past renders, compare versions, restore a previous render. Retain 90 days on free, 1 year on premium.

## Acceptance Criteria
- [ ] History UI shows all versions with timestamps
- [ ] Restore sets version as current
- [ ] Retention policy enforced by cron job

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: rendering" "M3: Cinematic Rendering Beta"

issue "Implement collaborative memory cinema (invite co-contributors)" \
"## Description
Allow multiple users to contribute memories to a shared collaborative cinema. Invite via email link. Each contributor can add memories; AI combines them into a single render.

## Acceptance Criteria
- [ ] Invite via email link works
- [ ] Multiple contributors can add memories
- [ ] Combined render credits all contributors

## Priority / Complexity
P2 / L" \
"type: feature,priority: P2,domain: rendering,domain: sharing" "M3: Cinematic Rendering Beta"

issue "Add render cost estimation before job submission" \
"## Description
Before starting a render, show estimated cost (in credits or cents) based on: format, number of scenes, style, memory length. Show credit balance and warn if insufficient.

## Acceptance Criteria
- [ ] Estimate shown before render starts
- [ ] Estimate accurate within 20%
- [ ] Hard block if credit balance insufficient

## Priority / Complexity
P1 / S" \
"type: feature,priority: P1,domain: rendering,domain: billing" "M4: Subscription & Monetization"

echo ""
echo "✓ Epics 1-3 created. Run again with --continue flag for remaining epics."
echo "  (Split into multiple runs to avoid GitHub API rate limits)"
