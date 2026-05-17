# Environment Setup

## First-Time Setup (New Engineer)

### 1. Prerequisites

```bash
# Install Node.js 20 via nvm
nvm install 20 && nvm use 20

# Install pnpm
npm install -g pnpm@9

# Install Vercel CLI
npm install -g vercel

# Install Supabase CLI
brew install supabase/tap/supabase

# Install EAS CLI (mobile)
npm install -g eas-cli
```

### 2. Clone and Install

```bash
git clone https://github.com/UTA0619/memory-cinema.git
cd memory-cinema
pnpm install
```

### 3. Environment Variables

```bash
# Link to Vercel project (get credentials from team lead)
vercel link

# Pull all environment variables
vercel env pull .env.local
```

This creates `.env.local` with all required secrets. Never commit this file.

### 4. Database Setup

```bash
# Start local Supabase (Docker required)
supabase start

# Apply all migrations
supabase db push

# Seed development data
pnpm db:seed
```

Supabase Studio will be available at `http://localhost:54323`.

### 5. Start Development

```bash
# Start all apps (web on :3000, admin on :3001)
pnpm dev

# Or start a specific app
pnpm --filter @memory-cinema/web dev
```

## Required Secrets (get from team lead)

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role (server only) |
| `OPENAI_API_KEY` | OpenAI GPT-4o + embeddings |
| `REPLICATE_API_TOKEN` | Replicate image generation |
| `ELEVENLABS_API_KEY` | ElevenLabs voice synthesis |
| `STRIPE_SECRET_KEY` | Stripe payments (use test key locally) |
| `CLOUDFLARE_R2_*` | Cloudflare R2 storage |

## Troubleshooting

**`pnpm install` fails:** Ensure pnpm version is 9+: `pnpm --version`

**Supabase won't start:** Ensure Docker Desktop is running

**Type errors after `git pull`:** Run `pnpm install && pnpm type-check`

**Missing env vars at startup:** Run `vercel env pull .env.local` again
