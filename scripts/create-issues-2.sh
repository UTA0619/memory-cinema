#!/bin/bash
# MemoryCinema — GitHub Issues Bootstrap (Epics 4-10)
set -e
REPO="UTA0619/memory-cinema"
issue() {
  gh issue create --repo "$REPO" --title "$1" --body "$2" --label "$3" --milestone "$4"
  sleep 0.5
}

# ── EPIC 4: Future Memory System ─────────────────────────────────────────────
issue "[EPIC-004] Future Memory System" \
"## Objective
Build AI-powered future memory capsules: vision boards, letters to future self, goal unlocks on target dates.

## Child Issues
- [ ] Design Future Memory data model
- [ ] Build AI future scenario generation
- [ ] Implement unlock scheduler
- [ ] Letter-to-future-self narration
- [ ] Future memory capsule sharing
- [ ] Past prediction vs reality comparison render
- [ ] AI life coach prompts
- [ ] Vision board to trailer renderer
- [ ] Anniversary time capsule automation
- [ ] Goal tracking + emotional timeline integration" \
"type: epic,priority: P2,domain: ai-engine" "M3: Cinematic Rendering Beta"

issue "Design Future Memory data model (goals, intentions, dreams)" \
"## Description
Define the FutureMemory type with: goal description, target date, vision images, mood, privacy level, unlock status. Create DB table with RLS. Define unlock mechanism.

## Acceptance Criteria
- [ ] FutureMemory type defined in packages/types
- [ ] DB table created with RLS
- [ ] Unlock mechanism works correctly on target date

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: ai-engine,domain: database" "M3: Cinematic Rendering Beta"

issue "Build AI-powered future scenario generation with GPT-4o" \
"## Description
Given a goal/intention, generate a vivid cinematic visualization of that future: what it looks, feels, sounds like. Generate scenes using same pipeline as memory trailers. Store as FutureMemory.

## Acceptance Criteria
- [ ] Future scenario generated from goal text
- [ ] Uses same scene pipeline as memories
- [ ] Emotionally resonant output on test prompts

## Priority / Complexity
P2 / L" \
"type: feature,priority: P2,domain: ai-engine,tech: openai" "M3: Cinematic Rendering Beta"

issue "Implement future memory unlock scheduler (reveal on target date)" \
"## Description
Future memories are locked until their target date. On the target date, send push notification + email: \"Your future memory has unlocked\". Reveal the AI-generated visualization.

## Acceptance Criteria
- [ ] Memory stays locked before target date
- [ ] Unlocks automatically on target date (within 1 hour)
- [ ] Push + email notification sent on unlock

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: ai-engine" "M3: Cinematic Rendering Beta"

issue "Create letter-to-future-self narration generator" \
"## Description
Generate a personalized voiceover letter from the user's current self to their future self, incorporating their stated goal, current emotional state, and encouraging language. Use ElevenLabs for synthesis.

## Acceptance Criteria
- [ ] Letter personalized to user's goal and emotions
- [ ] Synthesized audio < 3 minutes
- [ ] Emotionally resonant on test prompts

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: ai-engine,tech: elevenlabs,tech: openai" "M3: Cinematic Rendering Beta"

issue "Build future memory capsule sharing (locked until date)" \
"## Description
Allow users to share a locked future memory capsule with a friend/family member. Recipient sees a locked UI with countdown. On unlock date, both parties receive notification.

## Acceptance Criteria
- [ ] Locked UI shows countdown timer
- [ ] Both creator and recipient notified on unlock
- [ ] Privacy settings respected

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: sharing" "M6: Growth & Viral Systems"

issue "Implement past prediction vs reality comparison render" \
"## Description
After a future memory unlocks, generate a side-by-side comparison render: the AI-predicted future next to actual memories from that time period. Narrate the contrast.

## Acceptance Criteria
- [ ] Comparison render triggers automatically after unlock
- [ ] Side-by-side format works in 16:9 and 9:16
- [ ] Narration highlights key similarities/differences

## Priority / Complexity
P3 / L" \
"type: feature,priority: P3,domain: rendering,domain: ai-engine" "M6: Growth & Viral Systems"

issue "Design AI life coach prompts from future memory patterns" \
"## Description
Analyze patterns across a user's future memories (recurring goals, themes, aspirations). Generate weekly AI life coach prompts based on these patterns. Surface in mobile app as gentle nudges.

## Acceptance Criteria
- [ ] Patterns extracted from 3+ future memories
- [ ] Weekly prompts generated and delivered
- [ ] User can dismiss or respond to prompts

## Priority / Complexity
P3 / L" \
"type: feature,priority: P3,domain: ai-engine,tech: openai" "M6: Growth & Viral Systems"

issue "Create vision board to cinematic trailer renderer" \
"## Description
Allow user to create a vision board (drag-and-drop images, goals, intentions). AI transforms the vision board into a cinematic goal trailer with motivational narration.

## Acceptance Criteria
- [ ] Vision board builder UI functional
- [ ] AI generates trailer from board content
- [ ] Motivational narration style available

## Priority / Complexity
P3 / L" \
"type: feature,priority: P3,domain: rendering,domain: ai-engine" "M6: Growth & Viral Systems"

issue "Build anniversary time capsule automation" \
"## Description
On significant anniversaries (1 year, 5 years, 10 years), automatically create a time capsule comparing past memory to current state. Deliver as surprise push notification.

## Acceptance Criteria
- [ ] Anniversary detection works correctly
- [ ] Time capsule auto-generated overnight
- [ ] Surprise notification delivered on anniversary date

## Priority / Complexity
P3 / M" \
"type: feature,priority: P3,domain: ai-engine" "M6: Growth & Viral Systems"

issue "Integrate goal tracking with emotional timeline milestones" \
"## Description
When a future memory unlocks and the user marks a goal as achieved, create a milestone marker on their Emotional Timeline. Show goal achievement clusters over time.

## Acceptance Criteria
- [ ] Goal achievement creates timeline marker
- [ ] Markers visible on EmotionalTimeline component
- [ ] Achievement clusters detectable in life chapter analysis

## Priority / Complexity
P3 / M" \
"type: feature,priority: P3,domain: analytics,domain: ai-engine" "M6: Growth & Viral Systems"

# ── EPIC 5: Subscription Platform ────────────────────────────────────────────
issue "[EPIC-005] Subscription Platform" \
"## Objective
Build the complete monetization system: Stripe checkout, plan gates, subscription management, and revenue operations.

## Child Issues
- [ ] Stripe checkout (3 tiers)
- [ ] Stripe webhook handler
- [ ] Feature gate middleware
- [ ] Upgrade/downgrade flows
- [ ] Subscription management portal
- [ ] Payment failure recovery
- [ ] Usage analytics per tier
- [ ] Grandfathering logic
- [ ] Promo codes + referral discounts
- [ ] Annual plan + pause feature" \
"type: epic,priority: P0,domain: billing" "M4: Subscription & Monetization"

issue "Implement Stripe checkout with 3 subscription tiers (Free/Plus/Pro)" \
"## Description
Create Stripe Checkout sessions for Plus (\$9.99/mo) and Pro (\$24.99/mo) tiers. Free tier on sign-up. Display plan comparison on pricing page. Handle checkout success + cancel redirects.

## Acceptance Criteria
- [ ] Checkout sessions created correctly
- [ ] Subscription created in Stripe on success
- [ ] Supabase subscription record updated via webhook
- [ ] Pricing page shows plan comparison

## Dependencies
EPIC-001-04

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: billing,tech: stripe" "M4: Subscription & Monetization"

issue "Build Stripe webhook handler with idempotency and retries" \
"## Description
Handle Stripe events: \`customer.subscription.created\`, \`updated\`, \`deleted\`, \`payment_failed\`. Verify signature. Idempotent processing (handle duplicate events). Update Supabase subscription table.

## Acceptance Criteria
- [ ] Signature verification works
- [ ] Duplicate events handled idempotently
- [ ] All subscription states reflected in Supabase
- [ ] Failed payment triggers dunning flow

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: billing,tech: stripe" "M4: Subscription & Monetization"

issue "Create feature gate middleware for subscription tier enforcement" \
"## Description
Build middleware that gates features by subscription tier. Free: 2 renders/mo. Plus: 10 renders/mo. Pro: unlimited. Block UI and API routes when limits exceeded. Show upgrade CTA.

## Acceptance Criteria
- [ ] API routes blocked at tier limits
- [ ] UI shows upgrade CTA on block
- [ ] Limits reset on subscription renewal
- [ ] Middleware works for both web and mobile API calls

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: billing" "M4: Subscription & Monetization"

issue "Implement plan upgrade/downgrade flows with proration" \
"## Description
Allow users to change plans mid-cycle. Stripe handles proration automatically. Show prorated charge preview before confirmation. Downgrade takes effect at end of billing period.

## Acceptance Criteria
- [ ] Upgrade takes effect immediately with proration
- [ ] Downgrade scheduled for end of period
- [ ] Prorated charge preview shown before confirmation

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: billing,tech: stripe" "M4: Subscription & Monetization"

issue "Build subscription management portal (Stripe Customer Portal embed)" \
"## Description
Embed Stripe Customer Portal for: viewing invoices, updating payment method, cancelling subscription. Redirect to portal via \`POST /api/billing/portal\`.

## Acceptance Criteria
- [ ] Portal opens correctly for authenticated users
- [ ] Invoice history accessible
- [ ] Payment method update works
- [ ] Cancel flow works

## Priority / Complexity
P1 / S" \
"type: feature,priority: P1,domain: billing,tech: stripe" "M4: Subscription & Monetization"

issue "Create payment failure recovery flow (dunning emails)" \
"## Description
When payment fails, send: Day 1 email (soft reminder), Day 4 email (action required), Day 7 email (final warning + cancel). Restrict renders during dunning period. Restore on payment success.

## Acceptance Criteria
- [ ] Emails send on correct days
- [ ] Renders restricted during dunning
- [ ] Access restored on payment success
- [ ] Subscription cancelled after Day 7 if not resolved

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: billing,tech: stripe" "M4: Subscription & Monetization"

issue "Implement usage analytics per subscription tier" \
"## Description
Track renders used per user per billing period. Show usage meter in account settings. Track tier distribution across user base. Show MRR, churn, LTV in admin dashboard.

## Acceptance Criteria
- [ ] Usage meter visible in settings
- [ ] Admin dashboard shows tier distribution
- [ ] MRR calculated correctly

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: billing,domain: analytics" "M4: Subscription & Monetization"

issue "Build grandfathering logic for pricing changes" \
"## Description
When pricing changes, existing subscribers keep their current rate. Track original subscription price in Supabase. Apply grandfathered price via Stripe price ID mapping.

## Acceptance Criteria
- [ ] Grandfathered users keep original price
- [ ] New users get new pricing
- [ ] Admin can view grandfathered user list

## Priority / Complexity
P2 / S" \
"type: feature,priority: P2,domain: billing,tech: stripe" "M4: Subscription & Monetization"

issue "Create promo code and referral discount system" \
"## Description
Support Stripe promo codes for discounts. Referral codes give referrer 1 free month when referee upgrades. Referee gets 7-day trial extension. Track redemptions.

## Acceptance Criteria
- [ ] Promo codes work at checkout
- [ ] Referral rewards delivered automatically
- [ ] Abuse prevention (one referral per user pair)

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: billing,domain: sharing,tech: stripe" "M6: Growth & Viral Systems"

issue "Implement annual plan with pause feature" \
"## Description
Offer annual plans at 2 months free. Allow subscribers to pause subscription for up to 3 months (preserves data, disables rendering). Implement via Stripe subscription schedules.

## Acceptance Criteria
- [ ] Annual plan available at checkout
- [ ] Pause/resume works correctly
- [ ] Data preserved during pause
- [ ] Renders disabled during pause period

## Priority / Complexity
P3 / M" \
"type: feature,priority: P3,domain: billing,tech: stripe" "M6: Growth & Viral Systems"

# ── EPIC 6: Mobile Experience ─────────────────────────────────────────────────
issue "[EPIC-006] Mobile Experience" \
"## Objective
Ship a high-quality Expo React Native app on iOS and Android with native memory capture, offline support, and RevenueCat IAP.

## Child Issues
- [ ] Initialize Expo app
- [ ] Native memory capture
- [ ] Offline memory library
- [ ] Push notifications
- [ ] Native video player
- [ ] RevenueCat IAP
- [ ] Haptics + micro-animations
- [ ] iOS widget
- [ ] Dynamic Island
- [ ] Performance audit" \
"type: epic,priority: P0,domain: mobile" "M5: Mobile MVP"

issue "Initialize Expo React Native app with Expo Router + NativeWind" \
"## Description
Create \`apps/mobile\` with Expo, Expo Router, TypeScript, NativeWind. Share auth logic with web via \`packages/database\` client. Configure EAS Build for iOS + Android.

## Acceptance Criteria
- [ ] App builds via EAS
- [ ] Expo Router navigation works
- [ ] Auth shared from packages/database
- [ ] NativeWind styles apply correctly

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: mobile" "M5: Mobile MVP"

issue "Implement native memory capture (camera, voice, photo library)" \
"## Description
Use expo-camera, expo-av for audio recording, expo-image-picker for photos. Implement quick-capture flow: < 3 taps to create a memory. Compress media before upload. Show upload progress.

## Acceptance Criteria
- [ ] Camera capture works on iOS + Android
- [ ] Audio recording works
- [ ] Photo library picker works
- [ ] Upload progress shown
- [ ] < 3 taps to submit a memory

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: mobile" "M5: Mobile MVP"

issue "Build mobile memory library with offline support (expo-sqlite)" \
"## Description
Cache memories list and thumbnails locally with expo-sqlite. Enable offline browsing. Queue new submissions when offline, sync on reconnect. Show sync status indicator.

## Acceptance Criteria
- [ ] Memory library browses offline
- [ ] New memories queue when offline
- [ ] Sync completes on reconnect
- [ ] Sync status indicator visible

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: mobile,domain: database" "M5: Mobile MVP"

issue "Implement push notifications for render completion" \
"## Description
Use Expo Push Notifications + Supabase Edge Functions to send push when render completes. Notification deep-links to completed video. Handle permissions request on first run.

## Acceptance Criteria
- [ ] Push sent on render complete
- [ ] Deep-link navigates to correct render
- [ ] Permission request non-intrusive
- [ ] Works on both iOS and Android

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: mobile" "M5: Mobile MVP"

issue "Create native video player with cinematic letterbox + share sheet" \
"## Description
Custom video player using expo-video with cinematic letterbox on wider scenes, full-screen support, progress scrubbing, share sheet integration, animated controls via reanimated.

## Acceptance Criteria
- [ ] Video plays without jitter
- [ ] Full-screen mode works
- [ ] Share sheet triggers native OS share
- [ ] Controls animate in/out smoothly

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: mobile" "M5: Mobile MVP"

issue "Build mobile subscription flow with RevenueCat IAP" \
"## Description
Use RevenueCat for iOS App Store + Google Play IAP. Sync entitlements to Supabase. Handle restore purchases. Show platform-native subscription management.

## Acceptance Criteria
- [ ] IAP works on both platforms
- [ ] Entitlements sync to Supabase
- [ ] Restore purchases works
- [ ] No double-billing on plan changes

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: mobile,domain: billing" "M5: Mobile MVP"

issue "Implement haptic feedback and micro-animations" \
"## Description
Add expo-haptics on: memory saved, render started, render completed, share triggered. Use reanimated for: card flip on memory creation, shimmer loading, confetti on first render complete.

## Acceptance Criteria
- [ ] Haptics fire at correct moments
- [ ] Animations run at 60fps
- [ ] Confetti appears on first render completion

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: mobile,type: design" "M5: Mobile MVP"

issue "Create iOS widget for 'Today in Your Memories'" \
"## Description
Expo widget extension showing a random memory from this day in past years. Tapping deep-links into the memory. Widget updates daily at midnight. Small and medium sizes.

## Acceptance Criteria
- [ ] Widget displays correctly in both sizes
- [ ] Updates daily at midnight
- [ ] Deep-link works on tap
- [ ] Shows memories from matching date in past years

## Priority / Complexity
P3 / L" \
"type: feature,priority: P3,domain: mobile" "M6: Growth & Viral Systems"

issue "Implement Dynamic Island + Live Activity for render progress" \
"## Description
On iOS 16+, show render progress in Dynamic Island and as Live Activity. Update progress percentage as render advances. Pulse on completion.

## Acceptance Criteria
- [ ] Dynamic Island shows render progress
- [ ] Live Activity visible on lock screen
- [ ] Completion pulse triggers notification
- [ ] Gracefully degrades on older iOS

## Priority / Complexity
P3 / L" \
"type: feature,priority: P3,domain: mobile" "M6: Growth & Viral Systems"

issue "Mobile performance audit: cold start <2s, crash-free 99.5%" \
"## Description
Profile startup time (target < 2s), memory usage (target < 200MB), crash-free rate (target 99.5%). Fix top 5 performance issues found in profiling before App Store submission.

## Acceptance Criteria
- [ ] Cold start < 2s on mid-range Android
- [ ] Crash-free rate 99.5%+ on Sentry
- [ ] Memory usage < 200MB during render progress view
- [ ] Top 5 issues documented and fixed

## Priority / Complexity
P1 / L" \
"type: performance,priority: P1,domain: mobile" "M7: App Store Launch"

# ── EPIC 7: Viral Sharing System ─────────────────────────────────────────────
issue "[EPIC-007] Viral Sharing System" \
"## Objective
Build the complete viral loop: public share links, TikTok export, referral program, and social mechanics that drive organic growth.

## Child Issues
- [ ] Public shareable link per render
- [ ] Open Graph + Twitter Card
- [ ] TikTok Share SDK
- [ ] Referral program
- [ ] Gift a Memory Cinema flow
- [ ] Viral loop CTA on share page
- [ ] Per-share analytics
- [ ] Anniversary auto-share prompts" \
"type: epic,priority: P1,domain: sharing" "M6: Growth & Viral Systems"

issue "Generate public shareable link per render (no login required to view)" \
"## Description
Create unique nanoid share URL: memorycinema.com/share/[token]. Serve public page with: video player, memory title, creator attribution, App Store download CTA. Privacy-gating respected.

## Acceptance Criteria
- [ ] Share URL works without login
- [ ] Privacy gating enforced (private memories not shareable)
- [ ] App Store CTA visible
- [ ] Open Graph tags set correctly

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: sharing,domain: web" "M6: Growth & Viral Systems"

issue "Implement Open Graph + Twitter Card with dynamic OG image" \
"## Description
Dynamic OG image via @vercel/og showing: video thumbnail, title, emotional tone badge, 'Made with MemoryCinema' branding. Set og:video for Facebook autoplay. Twitter card with video.

## Acceptance Criteria
- [ ] OG image renders correctly per render
- [ ] Twitter card shows video
- [ ] Facebook shows video preview
- [ ] Title and description set correctly

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: sharing,domain: web" "M6: Growth & Viral Systems"

issue "Build TikTok-optimized export with TikTok Share SDK" \
"## Description
One-tap share to TikTok using TikTok Share SDK. Pre-configure: 9:16 format, auto-suggest captions with hashtags (#MemoryCinema), add watermark. Track TikTok installs attributed to shares.

## Acceptance Criteria
- [ ] TikTok Share SDK integrated and tested
- [ ] 9:16 video pre-loaded
- [ ] Hashtags suggested
- [ ] Install attribution tracked

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: sharing,domain: mobile" "M6: Growth & Viral Systems"

issue "Implement referral program (1 free month on upgrade conversion)" \
"## Description
Each user gets a unique referral link. Track: click, sign-up, upgrade per referral. Referrer earns 1 free month when referee upgrades. Referee gets 7-day extended trial. Dashboard shows stats.

## Acceptance Criteria
- [ ] Referral tracking works end-to-end
- [ ] Rewards delivered automatically on upgrade
- [ ] Dashboard shows clicks, sign-ups, conversions

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: sharing,domain: billing" "M6: Growth & Viral Systems"

issue "Create 'Gift a Memory Cinema' flow with scheduled delivery" \
"## Description
Create a render as a gift: choose recipient, add personalized message, set delivery date. Recipient receives email with video + invitation to join. Gift sender gets attribution on share page.

## Acceptance Criteria
- [ ] Gift creation flow complete
- [ ] Email delivered on correct date
- [ ] Recipient attribution shown on share page
- [ ] CTA to sign up visible for recipients

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: sharing" "M6: Growth & Viral Systems"

issue "Build viral loop CTA: 'Add your memory of [event]' on share page" \
"## Description
On a shared trailer, show CTA for viewers: 'Do you remember [event]? Add your perspective.' Creates prompt to generate their own render. Auto-populates event context from original memory.

## Acceptance Criteria
- [ ] CTA shown on share page
- [ ] Context pre-populated from original memory
- [ ] New memory creation flow initiated on click

## Priority / Complexity
P2 / L" \
"type: feature,priority: P2,domain: sharing,domain: ai-engine" "M6: Growth & Viral Systems"

issue "Implement per-share analytics (views, watch time, K-factor)" \
"## Description
Track per-share: views, unique viewers, watch time percentage, App Store click-through, sign-ups attributed to share. Admin dashboard shows top-performing shares and viral K-factor.

## Acceptance Criteria
- [ ] All events tracked
- [ ] K-factor calculated correctly
- [ ] Admin dashboard shows top shares

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: sharing,domain: analytics" "M6: Growth & Viral Systems"

issue "Create anniversary auto-share prompts with overnight pre-render" \
"## Description
On memory anniversary dates (1y, 5y, 10y), send push: 'One year ago today...' Pre-generate trailer overnight. One-tap to share. Premium exclusive.

## Acceptance Criteria
- [ ] Anniversary detected correctly
- [ ] Overnight pre-render succeeds
- [ ] Push sent in morning
- [ ] One-tap share functional

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: sharing,domain: mobile" "M6: Growth & Viral Systems"

echo "✓ Epics 4-7 created."
