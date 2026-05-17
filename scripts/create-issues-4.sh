#!/bin/bash
# MemoryCinema — GitHub Issues Bootstrap (Epics 13-20)
set -e
REPO="UTA0619/memory-cinema"
issue() {
  gh issue create --repo "$REPO" --title "$1" --body "$2" --label "$3" --milestone "$4"
  sleep 0.5
}

# ── EPIC 13: Admin Dashboard ──────────────────────────────────────────────────
issue "[EPIC-013] Admin Dashboard" \
"## Objective
Build the internal admin dashboard for: user management, render monitoring, revenue analytics, content moderation, and platform health.

## Child Issues
- [ ] Admin app skeleton (apps/admin)
- [ ] User management table
- [ ] Render job monitoring
- [ ] Revenue dashboard
- [ ] AI cost monitoring
- [ ] Content moderation queue
- [ ] Platform health dashboard
- [ ] Announcement system" \
"type: epic,priority: P1,domain: admin" "M6: Growth & Viral Systems"

issue "Create admin app skeleton in apps/admin" \
"## Description
Create Next.js admin app at apps/admin with: admin-only auth (email allowlist), sidebar navigation, and basic dashboard layout. Accessible at admin.memorycinema.com. Only accessible to @memorycinema.com emails.

## Acceptance Criteria
- [ ] Admin app builds and deploys to Vercel
- [ ] Only allowlisted emails can access
- [ ] Sidebar with all planned sections
- [ ] Responsive layout

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: admin" "M6: Growth & Viral Systems"

issue "Build user management table (search, ban, impersonate, export)" \
"## Description
Full user table with: search by email/name, filter by tier/status, columns for join date/render count/revenue. Actions: ban/unban, impersonate (with audit log), export CSV. Paginated.

## Acceptance Criteria
- [ ] Search and filter work correctly
- [ ] Ban/unban works
- [ ] Impersonation creates audit log entry
- [ ] CSV export includes all fields

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: admin" "M6: Growth & Viral Systems"

issue "Implement render job monitoring with live queue status" \
"## Description
Admin view of all render jobs: queue depth, in-progress count, failure rate, average render time. Real-time updates via Supabase Realtime. Ability to cancel stuck jobs. Alert on failure rate > 5%.

## Acceptance Criteria
- [ ] Real-time queue status displayed
- [ ] Admin can cancel stuck jobs
- [ ] Alert fires on high failure rate
- [ ] Historical data available (last 30 days)

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: admin,domain: rendering" "M6: Growth & Viral Systems"

issue "Create revenue dashboard (MRR, churn, LTV, plan distribution)" \
"## Description
Revenue metrics dashboard: MRR, ARR, MoM growth, churn rate, LTV by plan, plan distribution chart, new/churned subscribers graph. Pull from Stripe via API.

## Acceptance Criteria
- [ ] MRR calculated correctly
- [ ] Churn rate calculated correctly
- [ ] Plan distribution chart accurate
- [ ] Data refreshed daily

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: admin,domain: billing" "M6: Growth & Viral Systems"

issue "Build AI cost monitoring dashboard (cost per user, per render type)" \
"## Description
Track AI API costs: total by day/week/month, cost per render by type (trailer/documentary), cost per user (top 10), cost per subscription tier. Alert if total daily cost exceeds budget.

## Acceptance Criteria
- [ ] Costs accurately tracked from ai_usage_logs
- [ ] Cost per render type shown
- [ ] Top 10 highest-cost users visible
- [ ] Budget alert fires correctly

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: admin,domain: ai-engine" "M6: Growth & Viral Systems"

issue "Implement content moderation queue for flagged memories" \
"## Description
Users can flag shared memories as inappropriate. Flagged memories enter moderation queue. Admin can: approve (clear flag), remove (delete render from share), ban user. SLA: review within 24h.

## Acceptance Criteria
- [ ] Flag button visible on share pages
- [ ] Flagged memories appear in moderation queue
- [ ] Admin actions work correctly
- [ ] 24h SLA trackable in queue UI

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: admin,domain: privacy" "M6: Growth & Viral Systems"

issue "Create platform health dashboard (error rates, p99 latency)" \
"## Description
Embed Sentry and Vercel analytics in admin dashboard. Show: error rate (24h), p99 API latency, render pipeline success rate, database query performance. Color-coded health indicators.

## Acceptance Criteria
- [ ] All health metrics visible in one view
- [ ] Color-coded: green/yellow/red status
- [ ] Clickthrough to Sentry for error details

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: admin,domain: analytics" "M6: Growth & Viral Systems"

issue "Build announcement system for in-app notifications" \
"## Description
Admin can create announcements (title, body, CTA, target: all/free/plus/pro). Published announcements appear as in-app banners or notification badges. Track open/dismiss rates.

## Acceptance Criteria
- [ ] Admin can create and publish announcements
- [ ] Targeting by subscription tier works
- [ ] Open/dismiss tracked per announcement

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: admin" "M6: Growth & Viral Systems"

# ── EPIC 14: Analytics & Retention ───────────────────────────────────────────
issue "[EPIC-014] Analytics & Retention" \
"## Objective
Build a complete product analytics system: event taxonomy, funnel analysis, retention cohorts, A/B testing, and churn prediction.

## Child Issues
- [ ] PostHog analytics integration
- [ ] Event taxonomy (50+ events)
- [ ] Funnel analysis
- [ ] D7/D30 retention cohorts
- [ ] A/B testing framework
- [ ] DAU + engagement score
- [ ] Churn prediction model
- [ ] In-app NPS survey" \
"type: epic,priority: P1,domain: analytics" "M6: Growth & Viral Systems"

issue "Implement PostHog analytics (or Mixpanel) for product events" \
"## Description
Integrate PostHog in web and mobile apps. Configure: user identification on sign-in, session recording (with privacy masking on memory content), feature flags setup, group analytics for teams.

## Acceptance Criteria
- [ ] PostHog receiving events from web and mobile
- [ ] User identified on sign-in
- [ ] Session recording active with privacy masking
- [ ] Feature flags system operational

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: analytics" "M6: Growth & Viral Systems"

issue "Define event taxonomy (50+ product events with properties)" \
"## Description
Define and document all product events. Minimum 50 events covering: auth, memory lifecycle, render pipeline, sharing, subscription, onboarding, settings, admin. Each event has consistent property names.

## Acceptance Criteria
- [ ] 50+ events documented in ANALYTICS.md
- [ ] All events firing in production
- [ ] Consistent naming convention enforced
- [ ] Events verified in PostHog

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: analytics" "M6: Growth & Viral Systems"

issue "Build funnel analysis: sign-up → first memory → first render → share" \
"## Description
Configure PostHog funnels for the core activation funnel: landing page visit → sign up → first memory created → first render completed → first share. Track drop-off at each step. Alert if conversion drops > 10%.

## Acceptance Criteria
- [ ] All funnel steps tracked
- [ ] Funnel conversion visible in PostHog
- [ ] Drop-off alerts configured
- [ ] Weekly funnel review in team standup

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: analytics" "M6: Growth & Viral Systems"

issue "Create D7/D30 retention cohort views" \
"## Description
Configure PostHog retention analysis: D1, D7, D30 retention by sign-up cohort. Segment by: subscription tier, acquisition source, platform (web/mobile). Target: D30 retention > 25%.

## Acceptance Criteria
- [ ] Retention cohorts visible in PostHog
- [ ] Segmentation by tier/source/platform works
- [ ] D30 retention baseline established

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: analytics" "M6: Growth & Viral Systems"

issue "Implement A/B testing framework (feature flags with PostHog)" \
"## Description
Use PostHog feature flags for A/B testing. Initial tests: onboarding flow variants, pricing page layouts, CTA button copy. Implement flag evaluation in both web and mobile.

## Acceptance Criteria
- [ ] Feature flags evaluated in web and mobile
- [ ] A/B test results visible in PostHog
- [ ] First 3 tests running at launch

## Priority / Complexity
P2 / L" \
"type: feature,priority: P2,domain: analytics" "M6: Growth & Viral Systems"

issue "Build DAU + engagement score tracking" \
"## Description
Define engagement score: sum of weighted events (memory created × 3, render completed × 5, share × 4, login × 1). Calculate daily per user. Track DAU, WAU, MAU in admin dashboard.

## Acceptance Criteria
- [ ] Engagement score calculated daily per user
- [ ] DAU/WAU/MAU visible in admin
- [ ] Engagement score correlates with retention (validated)

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: analytics" "M6: Growth & Viral Systems"

issue "Create automated churn prediction model" \
"## Description
Build ML model or heuristic to identify at-risk users (disengaging before churn). Signals: declining login frequency, no renders in 14 days, support contact. Trigger re-engagement emails automatically.

## Acceptance Criteria
- [ ] At-risk users identified with > 70% precision
- [ ] Re-engagement email sent automatically
- [ ] Churn prediction accuracy tracked over time

## Priority / Complexity
P3 / XL" \
"type: feature,priority: P3,domain: analytics,domain: ai-engine" "M6: Growth & Viral Systems"

issue "Implement in-app NPS survey at 30-day mark" \
"## Description
Show NPS survey (0-10 scale + optional comment) to users at day 30. Segment results by: tier, acquisition source, platform. Follow up with detractors automatically. Target NPS > 50.

## Acceptance Criteria
- [ ] Survey appears at day 30 (not before)
- [ ] Results segmented correctly in dashboard
- [ ] Detractor follow-up email triggered < 12h
- [ ] Target NPS baseline established

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: analytics" "M6: Growth & Viral Systems"

# ── EPIC 15: Security & Privacy ───────────────────────────────────────────────
issue "[EPIC-015] Security & Privacy" \
"## Objective
Ensure complete security hardening and GDPR/CCPA compliance for all user data and AI-generated content.

## Child Issues
- [ ] RLS on 100% of tables
- [ ] GDPR data export
- [ ] Right to deletion
- [ ] Encrypted storage for sensitive content
- [ ] AI content moderation
- [ ] Audit log table
- [ ] Rate limiting + abuse detection
- [ ] CSAM detection
- [ ] Security incident response plan
- [ ] Dependency vulnerability scan in CI" \
"type: epic,priority: P0,domain: privacy" "M1: Foundation & Architecture"

issue "Implement Row Level Security on 100% of Supabase tables" \
"## Description
Audit every table to confirm RLS is enabled and policies are correct. Write automated test that verifies cross-user data isolation: user A cannot read user B's memories/renders/subscriptions.

## Acceptance Criteria
- [ ] All tables have RLS enabled (confirmed by supabase inspect)
- [ ] Automated cross-user isolation test passes
- [ ] Service role key only used in server-side code

## Priority / Complexity
P0 / L" \
"type: security,priority: P0,domain: privacy,domain: database" "M1: Foundation & Architecture"

issue "Set up GDPR data export (user-initiated, 72h delivery)" \
"## Description
User can request full data export from Settings → Privacy → Export My Data. Export includes: all memories (text + metadata), renders (links), account data, AI analysis results. Delivered via email link within 72h.

## Acceptance Criteria
- [ ] Export request initiates correctly
- [ ] Export contains all user data
- [ ] Delivered via secure email link within 72h
- [ ] Link expires after 7 days

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: privacy" "M7: App Store Launch"

issue "Implement right-to-deletion with cascading AI artifact cleanup" \
"## Description
Account deletion cascades: delete memories → delete scenes → delete render jobs → delete R2 assets → delete subscription (cancel in Stripe) → delete user profile → delete auth user. Confirm in 24h email.

## Acceptance Criteria
- [ ] Deletion cascade completes for all data types
- [ ] R2 assets deleted (not just unlinked)
- [ ] Stripe subscription cancelled
- [ ] Confirmation email sent within 24h
- [ ] Account fully inaccessible after deletion

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: privacy" "M7: App Store Launch"

issue "Configure encrypted storage for sensitive memory content (at-rest)" \
"## Description
Ensure all R2 buckets have server-side encryption enabled. Verify Supabase database encryption at rest. Document encryption standard used. Implement client-side encryption for ultra-sensitive content (optional, pro-tier).

## Acceptance Criteria
- [ ] R2 SSE confirmed enabled on all buckets
- [ ] Supabase encryption at rest confirmed
- [ ] Encryption documented in SECURITY.md

## Priority / Complexity
P0 / M" \
"type: security,priority: P0,domain: privacy,domain: storage" "M1: Foundation & Architecture"

issue "Implement AI content moderation on memory uploads" \
"## Description
Run all uploaded images through OpenAI content moderation API before storing. Flag: explicit content, violence, dangerous content. Reject flagged uploads with clear user message. Log moderation decisions.

## Acceptance Criteria
- [ ] All image uploads moderated before storage
- [ ] Flagged uploads rejected with clear message
- [ ] Moderation decisions logged for audit
- [ ] < 1% false positive rate on test dataset

## Priority / Complexity
P1 / M" \
"type: security,priority: P1,domain: privacy,domain: ai-engine" "M3: Cinematic Rendering Beta"

issue "Create audit log table for all data access events" \
"## Description
Log to audit_logs: admin impersonations, data exports, account deletions, subscription changes, content moderation decisions. Immutable (append-only via RLS). Retained 2 years.

## Acceptance Criteria
- [ ] All listed events logged
- [ ] Audit log is append-only (no update/delete via user API)
- [ ] 2-year retention enforced
- [ ] Admin can query audit log by user/date/event type

## Priority / Complexity
P1 / M" \
"type: security,priority: P1,domain: privacy,domain: database" "M3: Cinematic Rendering Beta"

issue "Set up abuse detection and rate limiting (per-IP + per-user)" \
"## Description
Implement per-IP rate limiting on unauthenticated endpoints (10 req/min). Per-user rate limiting on authenticated endpoints (tier-based). Block IPs with > 5 failed auth attempts in 5 minutes.

## Acceptance Criteria
- [ ] Per-IP limits enforced on public endpoints
- [ ] Auth brute force protection works
- [ ] Rate limit logs available for review
- [ ] Legitimate users not impacted

## Priority / Complexity
P0 / M" \
"type: security,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Implement CSAM detection on image uploads" \
"## Description
Integrate PhotoDNA or equivalent CSAM detection service for all user image uploads. Automatic upload rejection and account suspension on detection. Report to NCMEC as legally required.

## Acceptance Criteria
- [ ] Detection service integrated
- [ ] Detected uploads immediately rejected
- [ ] Account auto-suspended on detection
- [ ] NCMEC reporting process documented

## Priority / Complexity
P0 / M" \
"type: security,priority: P0,domain: privacy" "M2: AI Memory Engine Alpha"

issue "Create security incident response plan" \
"## Description
Document: severity classification, escalation tree, communication templates (internal + user-facing), legal notification thresholds (72h GDPR), forensics checklist, post-mortem template.

## Acceptance Criteria
- [ ] Plan reviewed by team
- [ ] Escalation contacts current
- [ ] Legal notification thresholds documented
- [ ] Tabletop exercise conducted

## Priority / Complexity
P1 / S" \
"type: chore,priority: P1,domain: devops" "M7: App Store Launch"

issue "Run dependency vulnerability scan (npm audit) in CI" \
"## Description
Add pnpm audit to CI pipeline. Fail build on high or critical severity vulnerabilities. Configure Dependabot for weekly updates. Set up GitHub Security Advisories alerts.

## Acceptance Criteria
- [ ] pnpm audit runs in CI
- [ ] High/critical vulnerabilities fail the build
- [ ] Dependabot configured for weekly updates
- [ ] GitHub Security Advisories enabled

## Priority / Complexity
P1 / XS" \
"type: security,priority: P1,domain: devops" "M1: Foundation & Architecture"

# ── EPIC 16: Onboarding Flow ──────────────────────────────────────────────────
issue "[EPIC-016] Onboarding Flow" \
"## Objective
Design and build an onboarding experience that guides new users from sign-up to their first cinematic render in under 5 minutes.

## Child Issues
- [ ] Welcome + value prop screens (3-step)
- [ ] First memory guided creation
- [ ] First render celebration screen
- [ ] Permission request flows (mobile)
- [ ] Progressive profiling
- [ ] Empty state designs
- [ ] Onboarding email sequence (5 emails)
- [ ] Onboarding completion tracking" \
"type: epic,priority: P0,domain: onboarding" "M2: AI Memory Engine Alpha"

issue "Design and build welcome / value proposition screens (3-step)" \
"## Description
3-screen onboarding carousel: Screen 1 'Transform your memories into cinema' (show render example), Screen 2 'AI does the work' (show pipeline), Screen 3 'Your story, your way' (show styles). Skip button visible.

## Acceptance Criteria
- [ ] 3 screens render correctly on all screen sizes
- [ ] Skip button works
- [ ] Cinematically designed (dark, dramatic, high-quality)
- [ ] Example render plays inline on Screen 1

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: onboarding,status: needs-design" "M2: AI Memory Engine Alpha"

issue "Implement 'first memory' guided creation flow" \
"## Description
Step-by-step wizard for first memory creation: Step 1 choose input type (photo/video/text/voice), Step 2 add details (date, location, description), Step 3 preview AI scene decomposition, Step 4 confirm and start render.

## Acceptance Criteria
- [ ] 4-step wizard works end-to-end
- [ ] AI scene preview generates in step 3
- [ ] Render starts automatically on completion
- [ ] Exit without completing saves draft

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: onboarding" "M2: AI Memory Engine Alpha"

issue "Build first render celebration screen with confetti + share prompt" \
"## Description
When first render completes, show full-screen celebration: confetti animation, render plays, 'Your first cinematic memory!' heading, prominent share button. Log 'first_render_completed' event.

## Acceptance Criteria
- [ ] Celebration screen appears on first render only
- [ ] Confetti animation runs at 60fps
- [ ] Render plays correctly in celebration player
- [ ] Share prompt visible

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: onboarding,type: design" "M2: AI Memory Engine Alpha"

issue "Create permission request flows (camera, notifications, photos) for mobile" \
"## Description
Request permissions at the right moment with context: camera on first memory create, photos on photo picker open, notifications on first render start. Never request all at once on launch.

## Acceptance Criteria
- [ ] Permissions requested contextually (not all at once)
- [ ] Custom pre-permission explanation screen before system prompt
- [ ] Denied state handled gracefully with re-request option in settings

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: mobile,domain: onboarding" "M5: Mobile MVP"

issue "Implement progressive profiling (collect context over time, not upfront)" \
"## Description
Don't ask for profile details at sign-up. Collect: display name after first memory, notification preferences after first render, age range on first subscription attempt. Surface in-context only.

## Acceptance Criteria
- [ ] Sign-up requires only email (or OAuth)
- [ ] Profile details collected in 3 separate moments
- [ ] Prompts appear in correct contexts

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: onboarding" "M2: AI Memory Engine Alpha"

issue "Build empty state designs for all zero-data screens" \
"## Description
Design cinematic empty states for: memories list (no memories yet), timeline (no data), share history (no shares), render history. Each empty state has: illustration, headline, CTA to add first item.

## Acceptance Criteria
- [ ] All 4 screens have empty states
- [ ] Illustrations are cinematic in style
- [ ] CTA clearly explains what to do next
- [ ] Empty states feel inspiring, not empty

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: web,domain: onboarding,status: needs-design" "M2: AI Memory Engine Alpha"

issue "Create onboarding email sequence (5 emails, Day 0 to Day 7)" \
"## Description
Day 0: Welcome + create first memory CTA. Day 1: 'Did you know?' tips. Day 3: Feature spotlight (emotional timeline). Day 5: If no render: reminder + offer help. Day 7: If no render: free render credit offer.

## Acceptance Criteria
- [ ] All 5 emails designed and written
- [ ] Triggered by correct conditions
- [ ] Unsubscribe works
- [ ] Open rate tracking via SendGrid/Resend

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: onboarding" "M2: AI Memory Engine Alpha"

issue "Implement onboarding completion tracking and drop-off analysis" \
"## Description
Track each step of onboarding funnel: account_created → welcome_completed → first_memory_created → first_render_started → first_render_completed → first_share. Alert when step drop-off exceeds 30%.

## Acceptance Criteria
- [ ] All steps tracked in PostHog
- [ ] Funnel visible in analytics
- [ ] Alert fires on high drop-off
- [ ] A/B test variants supported

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: analytics,domain: onboarding" "M2: AI Memory Engine Alpha"

# ── EPIC 17: Design System ────────────────────────────────────────────────────
issue "[EPIC-017] Design System" \
"## Objective
Build a production-grade cinematic design system in packages/ui: tokens, components, animations, and Storybook documentation.

## Child Issues
- [ ] Tailwind design tokens (colors, type, spacing)
- [ ] Component library (packages/ui)
- [ ] Cinematic animation library
- [ ] Emotion color system
- [ ] Storybook setup
- [ ] Dark mode
- [ ] Icon library
- [ ] Responsive grid system" \
"type: epic,priority: P0,domain: web" "M1: Foundation & Architecture"

issue "Configure Tailwind design tokens (colors, typography, spacing)" \
"## Description
Define all design tokens in tailwind.config.ts: cinematic color palette (near-black backgrounds, gold accent, cream text), emotion colors (7 emotions), typography (Playfair Display + Inter), spacing (4px base grid).

## Acceptance Criteria
- [ ] All tokens defined in tailwind.config.ts
- [ ] Emotion colors map to all 7 emotion types
- [ ] Custom fonts configured and loading correctly
- [ ] Tokens exported for Figma

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: web" "M1: Foundation & Architecture"

issue "Build component library in packages/ui (shadcn/ui base + custom)" \
"## Description
Scaffold packages/ui with shadcn/ui components styled to MemoryCinema aesthetic. Custom components: CinematicCard, VideoPlayer, EmotionBadge, RenderProgress, MemoryLibraryGrid. All components typed with TypeScript.

## Acceptance Criteria
- [ ] shadcn/ui components themed correctly
- [ ] Custom components functional
- [ ] All components exported from packages/ui index
- [ ] Zero TypeScript errors

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: web" "M1: Foundation & Architecture"

issue "Create cinematic animation library (film grain, letterbox, fade transitions)" \
"## Description
Build reusable animations: film grain noise overlay (CSS), letterbox bars (black bars on 16:9 content), page transitions (fade to black between routes), memory card reveal (curtain lift effect).

## Acceptance Criteria
- [ ] Film grain overlay component works
- [ ] Letterbox bars apply correctly to video
- [ ] Page transitions run at 60fps
- [ ] Memory card reveal animates correctly

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: web,type: design" "M1: Foundation & Architecture"

issue "Build emotion color system (7 emotions → color palettes)" \
"## Description
Define 7 emotion color palettes: primary, gradient, glow effect, text color. Apply dynamically to UI based on memory's dominant emotion. Test color contrast meets WCAG AA on dark backgrounds.

## Acceptance Criteria
- [ ] All 7 palettes defined
- [ ] Color contrast meets WCAG AA
- [ ] Dynamic application works in CinematicCard and VideoPlayer

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: web" "M1: Foundation & Architecture"

issue "Create Storybook stories for all design system components" \
"## Description
Set up Storybook in packages/ui. Write stories for every component with: default state, all variants, emotion-mapped examples, dark/light mode. Deploy Storybook to Chromatic for visual regression.

## Acceptance Criteria
- [ ] Storybook runs locally
- [ ] All components have stories with variants
- [ ] Deployed to Chromatic
- [ ] Visual regression baseline established

## Priority / Complexity
P2 / M" \
"type: chore,priority: P2,domain: web" "M3: Cinematic Rendering Beta"

issue "Implement dark mode (cinematic-first, light mode secondary)" \
"## Description
Dark mode is the primary design. Light mode is available as an option. Use Tailwind's class strategy. Store preference in localStorage + user profile. Default to dark mode.

## Acceptance Criteria
- [ ] Dark mode is default
- [ ] Light mode toggle works
- [ ] Preference persisted between sessions
- [ ] All components look correct in both modes

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: web" "M1: Foundation & Architecture"

issue "Create icon library (custom SVG icons + Lucide base)" \
"## Description
Use Lucide React as base. Create custom SVG icons for: film reel, memory capsule, emotion wave, cinematic clapperboard, timeline scrubber. Export all as React components from packages/ui.

## Acceptance Criteria
- [ ] All custom icons created in correct style
- [ ] Lucide icons themed to design system
- [ ] All icons exported from packages/ui

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: web" "M3: Cinematic Rendering Beta"

issue "Build responsive grid system for memory card layouts" \
"## Description
Memory library grid: masonry layout on desktop (3-4 columns), 2-column on tablet, 1-column on mobile. Cards show: thumbnail, title, date, emotion badge, duration badge. Virtualized for 1000+ memories.

## Acceptance Criteria
- [ ] Grid renders correctly at all breakpoints
- [ ] Virtualization works for 1000+ memories
- [ ] Card hover/tap states work
- [ ] Smooth scroll performance

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: web" "M2: AI Memory Engine Alpha"

# ── EPIC 18: DevOps & CI/CD ───────────────────────────────────────────────────
issue "[EPIC-018] DevOps & CI/CD" \
"## Objective
Build reliable CI/CD pipelines, Docker images for rendering services, and all infrastructure automation.

## Child Issues
- [ ] GitHub Actions CI workflow
- [ ] Automated deployment workflow
- [ ] EAS Build workflow (mobile)
- [ ] Database migration CI check
- [ ] Dependabot configuration
- [ ] Secret scanning
- [ ] Bundle size monitoring
- [ ] Docker image for render-worker
- [ ] Automated changelog" \
"type: epic,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Create GitHub Actions CI workflow (lint + type-check + test on PR)" \
"## Description
CI runs on every PR: pnpm lint, pnpm type-check, pnpm test (Vitest), build check. Parallel jobs for speed. Fail-fast on lint errors. Cache pnpm store and turbo artifacts.

## Acceptance Criteria
- [ ] CI runs on all PRs
- [ ] Jobs run in parallel where possible
- [ ] pnpm store cached between runs
- [ ] Turbo remote cache used

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Build automated deployment workflow (Preview on PR, Production on main)" \
"## Description
Preview: deploy web + admin apps on every PR, comment with URL. Production: deploy all apps on push to main. Use Turborepo's --filter to only rebuild changed apps.

## Acceptance Criteria
- [ ] Preview URL commented on every PR
- [ ] Production deploys on merge to main
- [ ] Only changed apps rebuilt (Turbo filter)

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Implement EAS Build workflow for iOS + Android on tag push" \
"## Description
GitHub Actions workflow triggers EAS Build on release/* tags. Builds iOS (distribution) and Android (AAB). Auto-submits to TestFlight (iOS) and Play Internal Track (Android).

## Acceptance Criteria
- [ ] Workflow triggers on release/* tags
- [ ] Both platforms build and submit
- [ ] Build artifacts downloadable from GitHub Actions

## Priority / Complexity
P1 / L" \
"type: chore,priority: P1,domain: devops,domain: mobile" "M5: Mobile MVP"

issue "Create database migration CI check (dry-run against test Supabase project)" \
"## Description
On PRs that touch packages/database/migrations/**, run supabase db push --dry-run against a dedicated CI Supabase project. Block merge if migration fails.

## Acceptance Criteria
- [ ] CI Supabase project configured
- [ ] Migration dry-run runs on relevant PRs
- [ ] Failed migrations block merge
- [ ] CI project reset before each run

## Priority / Complexity
P1 / M" \
"type: chore,priority: P1,domain: devops,domain: database" "M1: Foundation & Architecture"

issue "Configure Dependabot for weekly dependency updates" \
"## Description
Configure Dependabot to open PRs for outdated packages weekly. Group minor/patch updates into single PRs per ecosystem. Set reviewers and labels. Ignore major updates (handled manually).

## Acceptance Criteria
- [ ] Dependabot PRs open weekly
- [ ] Minor/patch updates grouped
- [ ] Major updates ignored (flagged separately)

## Priority / Complexity
P2 / XS" \
"type: chore,priority: P2,domain: devops" "M1: Foundation & Architecture"

issue "Set up GitHub Advanced Security secret scanning" \
"## Description
Enable GitHub Secret Scanning on the repository. Add custom patterns for: OpenAI keys, Replicate tokens, ElevenLabs keys, Stripe keys. Alert on push if any secret detected.

## Acceptance Criteria
- [ ] Secret scanning enabled
- [ ] Custom patterns configured
- [ ] Alert fires when test secret pushed (verify in staging)

## Priority / Complexity
P1 / S" \
"type: security,priority: P1,domain: devops" "M1: Foundation & Architecture"

issue "Implement bundle size monitoring (fail PR if >10% regression)" \
"## Description
Use compressed-size-action to compare bundle sizes on every PR. Comment with size diff table. Fail PR if any bundle increases by > 10%. Track historical bundle sizes.

## Acceptance Criteria
- [ ] Bundle sizes compared on every PR
- [ ] PR comment shows size diff
- [ ] > 10% increase fails PR
- [ ] Historical data tracked

## Priority / Complexity
P2 / M" \
"type: chore,priority: P2,domain: devops" "M3: Cinematic Rendering Beta"

issue "Create Docker image for render-worker service" \
"## Description
Build Docker image for services/render-worker with: Node.js 20, FFmpeg (full build with codecs), ElevenLabs dependencies. Publish to GitHub Container Registry. Used by Vercel Workflow runner.

## Acceptance Criteria
- [ ] Docker image builds successfully
- [ ] FFmpeg renders correctly in container
- [ ] Image published to GHCR on release
- [ ] Image size < 500MB

## Priority / Complexity
P1 / M" \
"type: chore,priority: P1,domain: devops,domain: rendering" "M3: Cinematic Rendering Beta"

issue "Build automated changelog generation on release" \
"## Description
Use release-please or similar to auto-generate changelogs from conventional commits. Create GitHub Release with categorized changes on release/* tag merge. Notify team in Slack.

## Acceptance Criteria
- [ ] Changelog auto-generated from commits
- [ ] GitHub Release created with categorized notes
- [ ] Team notified on release

## Priority / Complexity
P2 / S" \
"type: chore,priority: P2,domain: devops" "M7: App Store Launch"

# ── EPIC 19: API Architecture ──────────────────────────────────────────────────
issue "[EPIC-019] API Architecture" \
"## Objective
Design and build a clean, well-documented, type-safe API layer that supports web, mobile, and future third-party integrations.

## Child Issues
- [ ] RESTful API conventions + error schema
- [ ] packages/api-client typed fetch wrapper
- [ ] API authentication middleware
- [ ] Rate limiting (Upstash Redis)
- [ ] OpenAPI spec (auto-generated)
- [ ] Request logging middleware
- [ ] API versioning strategy
- [ ] Webhook infrastructure" \
"type: epic,priority: P0,domain: web" "M1: Foundation & Architecture"

issue "Design RESTful API conventions and error response schema" \
"## Description
Document: URL patterns (/api/v1/...), HTTP methods, pagination (cursor-based), error response format {error: {code, message, status}}, standard success shape. Create API_SPEC.md from template.

## Acceptance Criteria
- [ ] Conventions documented in docs/API_SPEC.md
- [ ] All existing routes conform to conventions
- [ ] Error response schema consistent across all routes

## Priority / Complexity
P0 / S" \
"type: chore,priority: P0,domain: web" "M1: Foundation & Architecture"

issue "Create packages/api-client typed fetch wrapper" \
"## Description
Build typed API client in packages/api-client. All API calls go through this client. Handles: JWT injection, error parsing, retry on 429, TypeScript return types inferred from route definitions.

## Acceptance Criteria
- [ ] All API routes accessible via typed client
- [ ] JWT injected automatically
- [ ] 429 retried with exponential backoff
- [ ] TypeScript errors if incorrect response type used

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: web" "M1: Foundation & Architecture"

issue "Implement API authentication middleware (Supabase JWT validation)" \
"## Description
Create Next.js middleware that validates Supabase JWT on all /api/** routes (except public endpoints like /api/share/*). Attach user to request context. Return 401 on invalid/expired token.

## Acceptance Criteria
- [ ] All protected routes require valid JWT
- [ ] Public routes (share, webhooks) excluded
- [ ] Expired tokens return 401 with clear message
- [ ] User attached to request context correctly

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: auth" "M1: Foundation & Architecture"

issue "Build API rate limiting with Upstash Redis sliding window" \
"## Description
Implement sliding window rate limiting using Upstash Redis. Apply per-user limits based on subscription tier. Return 429 with Retry-After header. Track rate limit hits in analytics.

## Acceptance Criteria
- [ ] Rate limits enforced per tier (60/120/300 req/min)
- [ ] 429 returned with correct Retry-After
- [ ] Rate limit events tracked
- [ ] Works across multiple Vercel instances (Redis shared)

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: devops" "M1: Foundation & Architecture"

issue "Create OpenAPI spec (auto-generated from Zod schemas)" \
"## Description
Use zod-to-openapi or similar to auto-generate OpenAPI 3.1 spec from Zod validation schemas. Serve spec at /api/openapi.json. Render Swagger UI at /api/docs (admin only).

## Acceptance Criteria
- [ ] OpenAPI spec auto-generated from Zod schemas
- [ ] Spec accessible at /api/openapi.json
- [ ] Swagger UI renders correctly
- [ ] Spec stays in sync with actual implementation

## Priority / Complexity
P1 / M" \
"type: chore,priority: P1,domain: web" "M3: Cinematic Rendering Beta"

issue "Implement request logging middleware (structured JSON logs)" \
"## Description
Log all API requests: method, path, status, duration, user_id, request_id. Structured JSON format. Send to Vercel Log Drains. Exclude sensitive fields (passwords, tokens). Correlation ID in response headers.

## Acceptance Criteria
- [ ] All requests logged in structured JSON
- [ ] No sensitive data in logs
- [ ] Correlation ID in X-Request-ID response header
- [ ] Logs visible in Vercel dashboard

## Priority / Complexity
P1 / S" \
"type: chore,priority: P1,domain: devops" "M1: Foundation & Architecture"

issue "Build API versioning strategy (v1 prefix, deprecation headers)" \
"## Description
All routes prefixed with /api/v1/. When breaking changes needed: add v2 route, keep v1 with Deprecation header and Sunset date. Document versioning policy in API_SPEC.md.

## Acceptance Criteria
- [ ] All routes use /api/v1/ prefix
- [ ] Deprecation headers added when v1 routes sunset
- [ ] Versioning policy documented

## Priority / Complexity
P2 / S" \
"type: chore,priority: P2,domain: web" "M3: Cinematic Rendering Beta"

issue "Create webhook infrastructure for Stripe + third-party events" \
"## Description
Build generic webhook handler infrastructure: signature verification per provider, idempotency key checking, retry queue for failed handlers, dead letter queue for permanently failed events.

## Acceptance Criteria
- [ ] Stripe webhooks verified and processed
- [ ] Idempotency prevents double processing
- [ ] Failed handlers retried up to 3 times
- [ ] Dead letter queue alerts on permanent failures

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: billing" "M4: Subscription & Monetization"

# ── EPIC 20: Testing & QA ─────────────────────────────────────────────────────
issue "[EPIC-020] Testing & QA" \
"## Objective
Build a comprehensive test suite: unit tests, E2E tests, AI pipeline integration tests, render pipeline tests, and a QA process for every release.

## Child Issues
- [ ] Vitest unit testing setup
- [ ] Playwright E2E tests
- [ ] AI pipeline integration tests
- [ ] Render pipeline integration tests
- [ ] Visual regression testing
- [ ] k6 load testing suite
- [ ] Detox mobile E2E tests
- [ ] QA release checklist
- [ ] Contract testing" \
"type: epic,priority: P1,domain: devops" "M1: Foundation & Architecture"

issue "Configure Vitest for unit testing across all packages" \
"## Description
Set up Vitest in each package with: jsdom for component tests, TypeScript support, coverage reporting (v8). Configure turbo to run tests. Add pnpm test script to all packages.

## Acceptance Criteria
- [ ] Vitest runs in all packages
- [ ] Coverage report generated
- [ ] turbo run test works from root
- [ ] Initial coverage > 60% on packages/ai-engine

## Priority / Complexity
P1 / M" \
"type: test,priority: P1,domain: devops" "M1: Foundation & Architecture"

issue "Set up Playwright for E2E testing on web critical paths" \
"## Description
Playwright tests for: sign up flow, create first memory, start render, view completed render, share render, subscription upgrade. Run in CI against preview deployments.

## Acceptance Criteria
- [ ] All 6 critical paths have E2E tests
- [ ] Tests run against preview deployments in CI
- [ ] Tests pass consistently (< 1% flakiness)
- [ ] Test results uploaded to Playwright Trace Viewer

## Priority / Complexity
P1 / L" \
"type: test,priority: P1,domain: devops,domain: web" "M2: AI Memory Engine Alpha"

issue "Create AI pipeline integration test suite (mock external APIs)" \
"## Description
Integration tests for packages/ai-engine: mock OpenAI and Replicate APIs with realistic responses, test emotion classifier, scene decomposer, narration generator. Verify correct API calls, error handling, retry logic.

## Acceptance Criteria
- [ ] All AI engine functions have integration tests
- [ ] External APIs mocked with nock/msw
- [ ] Retry logic tested
- [ ] Error handling tested for all failure modes

## Priority / Complexity
P1 / L" \
"type: test,priority: P1,domain: devops,domain: ai-engine" "M2: AI Memory Engine Alpha"

issue "Build render pipeline integration tests (verify FFmpeg output)" \
"## Description
Integration tests for services/render-worker: provide sample assets, run FFmpeg pipeline, verify: output duration, resolution, file size, audio presence. Run on each CI build.

## Acceptance Criteria
- [ ] Render pipeline test runs in CI (using FFmpeg in Docker)
- [ ] Output duration/resolution/filesize verified
- [ ] Audio presence verified
- [ ] Tests complete in < 5 minutes

## Priority / Complexity
P1 / L" \
"type: test,priority: P1,domain: devops,domain: rendering" "M3: Cinematic Rendering Beta"

issue "Implement visual regression testing with Playwright screenshots" \
"## Description
Capture baseline screenshots of all major UI states: memory card, video player, emotional timeline, onboarding screens. Compare on each PR. Block merge on visual regressions > 1% diff.

## Acceptance Criteria
- [ ] Baseline screenshots captured for all major UI states
- [ ] Comparison runs on PRs
- [ ] > 1% diff blocks merge
- [ ] Easy way to update baselines when intentionally changed

## Priority / Complexity
P2 / M" \
"type: test,priority: P2,domain: devops" "M3: Cinematic Rendering Beta"

issue "Create load testing suite with k6 (1000 concurrent users)" \
"## Description
k6 load tests for: memory ingestion API, render job queue, share page (public), authentication flow. Ramping VUs from 100 to 1000. Run before each major release.

## Acceptance Criteria
- [ ] k6 scripts for all 4 scenarios
- [ ] 1000 VU test runs without errors
- [ ] p99 latency < 2s at 1000 VUs
- [ ] Results saved as artifacts

## Priority / Complexity
P1 / M" \
"type: test,priority: P1,domain: devops" "M7: App Store Launch"

issue "Build mobile E2E tests with Detox" \
"## Description
Detox tests for mobile critical paths: sign in, create memory (camera flow), view memory library, view render. Run on iOS Simulator and Android Emulator in CI.

## Acceptance Criteria
- [ ] Detox configured for Expo app
- [ ] Tests run on both iOS Simulator and Android Emulator
- [ ] Critical paths covered
- [ ] Tests run in EAS Build CI

## Priority / Complexity
P2 / L" \
"type: test,priority: P2,domain: devops,domain: mobile" "M5: Mobile MVP"

issue "Create QA checklist for every release (manual + automated)" \
"## Description
Define the QA checklist used before every release: automated checks (CI must pass, coverage threshold), manual checks (smoke test on staging, memory create flow, render flow, subscription flow, share flow).

## Acceptance Criteria
- [ ] Checklist documented in docs/QA_CHECKLIST.md
- [ ] Automated checks run in CI
- [ ] Manual checks completed before every release
- [ ] QA sign-off required before production deploy

## Priority / Complexity
P1 / M" \
"type: chore,priority: P1,domain: devops" "M7: App Store Launch"

issue "Implement contract testing between web and API packages" \
"## Description
Use Pact or similar to define and verify contracts between packages/api-client (consumer) and API routes (provider). Run consumer tests in packages/api-client, provider tests in apps/web.

## Acceptance Criteria
- [ ] Pact contracts defined for all API routes
- [ ] Consumer tests run in CI
- [ ] Provider tests run in CI
- [ ] Contracts block deploy on mismatch

## Priority / Complexity
P2 / M" \
"type: test,priority: P2,domain: devops" "M3: Cinematic Rendering Beta"

echo "✓ All 220 issues created across 20 epics."
