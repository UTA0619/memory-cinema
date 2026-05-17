#!/bin/bash
# MemoryCinema — GitHub Label Bootstrap
# Usage: ./scripts/create-labels.sh
set -e
REPO="UTA0619/memory-cinema"
create() {
  gh label create "$1" --color "$2" --description "$3" --repo "$REPO" --force
}

echo "Creating type labels..."
create "type: epic"        "3E4B9E" "Epic — groups related issues"
create "type: feature"     "0075CA" "New feature or capability"
create "type: bug"         "D73A4A" "Something is broken"
create "type: chore"       "E4E669" "Maintenance, config, housekeeping"
create "type: research"    "C5DEF5" "Investigation or spike"
create "type: design"      "F9D0C4" "UI/UX design work"
create "type: performance" "FEF2C0" "Speed, memory, or efficiency"
create "type: security"    "B60205" "Security vulnerability or hardening"
create "type: docs"        "0052CC" "Documentation"
create "type: test"        "1D76DB" "Testing coverage"

echo "Creating priority labels..."
create "priority: P0" "B60205" "Launch blocker — fix immediately"
create "priority: P1" "E4560B" "High — resolve this sprint"
create "priority: P2" "FBCA04" "Medium — resolve next sprint"
create "priority: P3" "CFD3D7" "Low — backlog, nice-to-have"

echo "Creating domain labels..."
create "domain: ai-engine"  "7057FF" "OpenAI / Replicate / ElevenLabs AI"
create "domain: rendering"  "1D76DB" "FFmpeg video generation pipeline"
create "domain: auth"       "E99695" "Authentication, sessions, identity"
create "domain: billing"    "28A745" "Stripe, subscriptions, payments"
create "domain: mobile"     "0D6EFD" "Expo / React Native specific"
create "domain: web"        "17A2B8" "Next.js web app specific"
create "domain: admin"      "6C757D" "Internal admin dashboard"
create "domain: database"   "343A40" "Supabase, schema, migrations"
create "domain: storage"    "6F42C1" "Cloudflare R2, Supabase Storage"
create "domain: analytics"  "20C997" "Telemetry, metrics, retention"
create "domain: devops"     "FD7E14" "CI/CD, infrastructure, deploy"
create "domain: sharing"    "E83E8C" "Viral share mechanics, social"
create "domain: onboarding" "198754" "First-run, FTUE, activation"
create "domain: privacy"    "6610F2" "GDPR, data handling, consent"

echo "Creating status labels..."
create "status: needs-design" "F4D03F" "Waiting on design specs or mockups"
create "status: needs-spec"   "E67E22" "Requires more definition before coding"
create "status: in-review"    "5DADE2" "PR open, awaiting review"
create "status: blocked"      "922B21" "Blocked by external dependency"
create "status: ready"        "1E8449" "Spec complete, ready to implement"
create "status: wont-fix"     "95A5A6" "Decided not to address"

echo "Creating tech labels..."
create "tech: openai"      "10A37F" "OpenAI API integration"
create "tech: replicate"   "007BFF" "Replicate model calls"
create "tech: elevenlabs"  "FF6B35" "ElevenLabs audio synthesis"
create "tech: ffmpeg"      "008000" "FFmpeg video processing"
create "tech: supabase"    "3ECF8E" "Supabase backend services"
create "tech: stripe"      "635BFF" "Stripe payment integration"
create "tech: cloudflare"  "F38020" "Cloudflare CDN / R2 / Workers"

echo "✓ All 41 labels created for $REPO"
