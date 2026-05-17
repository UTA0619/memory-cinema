#!/bin/bash
# MemoryCinema — GitHub Milestones Bootstrap
set -e
REPO="UTA0619/memory-cinema"
BASE_DATE=$(date +%s)

milestone() {
  local title="$1" desc="$2" weeks="$3"
  local due=$(date -v +${weeks}w +%Y-%m-%dT00:00:00Z 2>/dev/null || date -d "+${weeks} weeks" +%Y-%m-%dT00:00:00Z)
  gh api "repos/$REPO/milestones" --method POST \
    -f title="$title" \
    -f description="$desc" \
    -f due_on="$due"
  echo "  ✓ $title (Week +$weeks)"
}

echo "Creating milestones..."
milestone "M1: Foundation & Architecture"    "Monorepo setup, design system, Supabase auth, database schema, CI/CD operational" 2
milestone "M2: AI Memory Engine Alpha"       "Memory ingestion, emotion classification, scene generation, narration — functional E2E in dev" 5
milestone "M3: Cinematic Rendering Beta"     "Movie trailer + documentary rendering via FFmpeg + Replicate; shareable link generation" 8
milestone "M4: Subscription & Monetization" "Stripe integration, plan gates, paywall UX, receipt emails, webhook reliability" 10
milestone "M5: Mobile MVP"                   "Expo app on TestFlight + Android internal track; parity with web core flows" 13
milestone "M6: Growth & Viral Systems"       "Shareable trailers, TikTok export, referral program, emotional timeline, analytics" 15
milestone "M7: App Store Launch"             "iOS + Android public release, marketing site live, admin dashboard, QA sign-off" 18

echo "✓ 7 milestones created"
