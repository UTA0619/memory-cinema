#!/bin/bash
# MemoryCinema — GitHub Issues Bootstrap (Epics 8-14)
set -e
REPO="UTA0619/memory-cinema"
issue() {
  gh issue create --repo "$REPO" --title "$1" --body "$2" --label "$3" --milestone "$4"
  sleep 0.5
}

# ── EPIC 8: Emotional Timeline ────────────────────────────────────────────────
issue "[EPIC-008] Emotional Timeline Engine" \
"## Objective
Build the interactive emotional timeline: SVG visualization of a user's emotional life story, life chapter detection, and automated year-in-review renders.

## Child Issues
- [ ] Emotional timeline data model + visualization spec
- [ ] Nightly emotion aggregation service
- [ ] Interactive timeline UI (SVG, horizontal scroll)
- [ ] Life chapter detection algorithm
- [ ] Year in Review automated render
- [ ] Weekly/monthly insights email
- [ ] Mood-based memory discovery (mobile)
- [ ] Timeline export to PDF" \
"type: epic,priority: P1,domain: ai-engine" "M3: Cinematic Rendering Beta"

issue "Design emotional timeline data model and visualization spec" \
"## Description
Define EmotionalTimeline type: chronological array of memories with emotion scores, life chapters, emotional peaks and valleys. Design horizontal scroll timeline with SVG emotion graph overlay. Requires design sign-off.

## Acceptance Criteria
- [ ] Data model defined in packages/types
- [ ] Design mockup approved
- [ ] Visualization spec documented
- [ ] API shape defined

## Priority / Complexity
P1 / M" \
"type: research,priority: P1,domain: ai-engine,status: needs-design" "M3: Cinematic Rendering Beta"

issue "Build nightly emotion aggregation service with life chapter detection" \
"## Description
Aggregate per-memory emotion scores across user's full library. Calculate life chapters (clusters of thematic memories), emotional peaks, 30-day trends. Run nightly via Vercel Cron. Store in emotional_timelines table.

## Acceptance Criteria
- [ ] Aggregation runs nightly
- [ ] Life chapters detected
- [ ] Trend data available via API
- [ ] Completes in < 60s for 1000 memories

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: ai-engine,tech: openai" "M3: Cinematic Rendering Beta"

issue "Create interactive emotional timeline UI (SVG, horizontal scroll, 10k+ perf)" \
"## Description
Build EmotionalTimeline component: horizontally scrollable canvas, SVG emotion graph, thumbnail popups on hover, zoom levels (decade/year/month), life chapter labels, click-to-play render. Performant with 10,000+ data points.

## Acceptance Criteria
- [ ] Renders 10k data points at 60fps
- [ ] Zoom levels work (decade/year/month)
- [ ] Hover popups appear correctly
- [ ] Click-to-play navigates to memory

## Dependencies
EPIC-008-01, EPIC-008-02

## Priority / Complexity
P1 / XL" \
"type: feature,priority: P1,domain: web,type: design" "M3: Cinematic Rendering Beta"

issue "Implement life chapter detection algorithm (clustering + GPT-4o)" \
"## Description
Use clustering to identify distinct life chapters from memory graph. Each chapter: name, date range, dominant emotion, representative memory. User can rename chapters.

## Acceptance Criteria
- [ ] Chapters detected with > 80% accuracy on test dataset
- [ ] User can rename chapters
- [ ] Chapters update when new memories added

## Priority / Complexity
P1 / L" \
"type: feature,priority: P1,domain: ai-engine,tech: openai" "M3: Cinematic Rendering Beta"

issue "Build 'Year in Review' automated render (Dec 31, premium)" \
"## Description
Every Dec 31, auto-generate year-in-review trailer covering user's memories from that year. Highlight: emotional peaks, milestones, people who appeared most. Deliver as notification. Premium exclusive.

## Acceptance Criteria
- [ ] Year-in-review renders automatically
- [ ] Delivered Dec 31 morning
- [ ] Premium gate enforced
- [ ] Notification sent on completion

## Priority / Complexity
P2 / L" \
"type: feature,priority: P2,domain: rendering,domain: ai-engine,domain: billing" "M6: Growth & Viral Systems"

issue "Create weekly/monthly emotional insights email digest" \
"## Description
Weekly email: emotional trend, memories added, dominant emotion, reflection prompt. Monthly: deeper insights, life chapter progress, comparison to previous month. Personalized by GPT-4o.

## Acceptance Criteria
- [ ] Emails send on schedule (Mon morning weekly)
- [ ] Insights personalized to user's actual data
- [ ] Reflection prompts unique each week
- [ ] Unsubscribe works

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: ai-engine,domain: analytics" "M6: Growth & Viral Systems"

issue "Implement mood-based memory discovery in mobile app" \
"## Description
'How are you feeling?' prompt in mobile app. Select emotion, get surfaced memories tagged with that emotion or contrasting memories for perspective. UI adapts to selected mood with matching color palette.

## Acceptance Criteria
- [ ] Mood selection surfaces relevant memories
- [ ] UI color palette adapts to selected mood
- [ ] Ambient music plays matching selected mood

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: mobile,domain: ai-engine" "M5: Mobile MVP"

issue "Build timeline export to PDF and print-on-demand upsell" \
"## Description
Allow user to export emotional timeline as high-res PDF or printable photo book. Include photos, dates, emotion markers, captions. Integrate print-on-demand service as upsell.

## Acceptance Criteria
- [ ] PDF exports at 300dpi correctly
- [ ] Print service integration works
- [ ] Upsell CTA shown after export

## Priority / Complexity
P3 / L" \
"type: feature,priority: P3,domain: web,domain: billing" "M7: App Store Launch"

# ── EPIC 9: AI Narration System ──────────────────────────────────────────────
issue "[EPIC-009] AI Narration System" \
"## Objective
Build the complete AI voice narration system: ElevenLabs integration, script generation, voice selection, audio timing, and multi-language support.

## Child Issues
- [ ] ElevenLabs voice synthesis integration
- [ ] Narration script generator (GPT-4o)
- [ ] Voice selection engine
- [ ] Audio timing synchronizer
- [ ] Narration preview
- [ ] Multi-language narration
- [ ] Custom voice cloning
- [ ] Narrator persona library" \
"type: epic,priority: P0,domain: ai-engine" "M2: AI Memory Engine Alpha"

issue "Integrate ElevenLabs for voice synthesis in packages/ai-engine" \
"## Description
Create narration-engine.ts. Select voice based on: memory emotion, style preset, user preference. Implement streaming audio synthesis. Store narration audio in R2.

## Acceptance Criteria
- [ ] Narration generated for all cinematic styles
- [ ] Audio stored in R2 linked to render job
- [ ] Synthesis completes in < 15s for 60s of audio
- [ ] Voice matched to emotion

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: ai-engine,tech: elevenlabs" "M2: AI Memory Engine Alpha"

issue "Build narration script generator with GPT-4o (3 style variants)" \
"## Description
Generate voiceover script from memory scenes. Styles: poetic/literary (trailer), journalistic (documentary), intimate/personal (emotional timeline). Match tone to cinematography style preset.

## Acceptance Criteria
- [ ] All 3 script styles generated correctly
- [ ] Script length matches target duration (±10%)
- [ ] Tone matched to cinematography style

## Priority / Complexity
P0 / L" \
"type: feature,priority: P0,domain: ai-engine,tech: openai" "M2: AI Memory Engine Alpha"

issue "Implement voice selection engine (emotion-matched + user preference)" \
"## Description
Map dominant emotions to ElevenLabs voice profiles: warm voices for joy/love, grave voices for melancholy/grief, energetic voices for anticipation. User can override and save preference.

## Acceptance Criteria
- [ ] Voice selected automatically by emotion
- [ ] User preference saved and applied
- [ ] All 7 emotions mapped to voice profiles

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: ai-engine,tech: elevenlabs" "M2: AI Memory Engine Alpha"

issue "Build audio timing synchronizer (narration + music ducking via FFmpeg)" \
"## Description
Synchronize narration audio with scene timings. Implement music ducking (lower music volume under narration). Ensure narration ends before video ends. FFmpeg audio filter graph.

## Acceptance Criteria
- [ ] Narration synchronized to scene timings
- [ ] Music ducking works correctly (-12dB under narration)
- [ ] No audio clipping or abrupt cuts

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: rendering,tech: ffmpeg" "M2: AI Memory Engine Alpha"

issue "Create narration preview before full render commitment" \
"## Description
Generate and play narration audio before committing to full render. Allow user to: preview narration, switch voice, regenerate script. Only start image generation after narration approval.

## Acceptance Criteria
- [ ] Narration preview available in < 20s
- [ ] Voice switching works
- [ ] Script regeneration works
- [ ] Full pipeline starts only after approval

## Priority / Complexity
P1 / S" \
"type: feature,priority: P1,domain: ai-engine,tech: elevenlabs" "M2: AI Memory Engine Alpha"

issue "Implement multi-language narration support (10 languages)" \
"## Description
Support narration in: English, Spanish, French, Portuguese, German, Japanese, Korean, Italian, Dutch, Chinese. Detect user's language from browser/device. Allow manual override.

## Acceptance Criteria
- [ ] All 10 languages produce natural narration
- [ ] Auto-detection works for web and mobile
- [ ] Language preference saved to user profile

## Priority / Complexity
P2 / L" \
"type: feature,priority: P2,domain: ai-engine,tech: elevenlabs,tech: openai" "M6: Growth & Viral Systems"

issue "Build custom voice cloning integration (ElevenLabs voice clone)" \
"## Description
Pro tier feature: user records 1 minute of their voice. ElevenLabs clones it. Future narrations use their own voice. Voice model stored securely, deletable on request.

## Acceptance Criteria
- [ ] Voice cloning works via ElevenLabs API
- [ ] Pro gate enforced
- [ ] Voice model deletable
- [ ] 1-minute recording sufficient for quality clone

## Priority / Complexity
P3 / L" \
"type: feature,priority: P3,domain: ai-engine,domain: billing,tech: elevenlabs" "M6: Growth & Viral Systems"

issue "Create narrator persona library (8 distinct AI narrator personalities)" \
"## Description
Define 8 narrator personas beyond voice: Ken Burns Documentary, Hollywood Trailer Voiceover, Intimate Podcast Host, Poetic Spoken Word, BBC Nature Documentary, Romantic Film Narrator, True Crime Storyteller, Children's Storybook. Each has distinct pacing, vocabulary, and tone.

## Acceptance Criteria
- [ ] All 8 personas produce distinctly different narration
- [ ] Persona selection available in render settings
- [ ] Persona descriptions shown in UI

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: ai-engine,tech: openai" "M3: Cinematic Rendering Beta"

# ── EPIC 10: Launch Readiness ─────────────────────────────────────────────────
issue "[EPIC-010] Launch Readiness" \
"## Objective
Ensure the platform is production-ready: security hardened, load tested, monitored, and operationally sound for App Store launch.

## Child Issues
- [ ] Production deployment checklist + runbook
- [ ] Rate limiting on all public APIs
- [ ] Full security audit (OWASP)
- [ ] Production monitoring dashboards
- [ ] Database backup + PITR
- [ ] Incident response playbook
- [ ] Load test (1000 concurrent renders)
- [ ] Cloudflare WAF + DDoS protection
- [ ] Accessibility audit (WCAG 2.1 AA)
- [ ] Status page" \
"type: epic,priority: P0,domain: devops" "M7: App Store Launch"

issue "Create production deployment checklist and runbook" \
"## Description
Document the complete pre-launch checklist: all env vars set in prod, Stripe in live mode, Supabase in production project, R2 production buckets, Sentry project configured, monitoring active. Runbook for common operational tasks.

## Acceptance Criteria
- [ ] Checklist reviewed and signed off by team
- [ ] All runbook procedures tested
- [ ] Runbook accessible to all team members

## Priority / Complexity
P0 / S" \
"type: chore,priority: P0,domain: devops" "M7: App Store Launch"

issue "Implement rate limiting on all public API endpoints" \
"## Description
Use Upstash Redis with sliding window algorithm. Limits: 60 req/min (free), 120 req/min (plus), 300 req/min (pro). Return 429 with Retry-After header. Log rate limit hits in analytics.

## Acceptance Criteria
- [ ] All public endpoints rate limited
- [ ] 429 returned with correct headers
- [ ] Rate limits per tier enforced correctly
- [ ] Logs rate limit events

## Priority / Complexity
P0 / M" \
"type: feature,priority: P0,domain: devops" "M7: App Store Launch"

issue "Run full security audit (OWASP Top 10 review)" \
"## Description
Review all API routes against OWASP Top 10. Check: SQL injection (parameterized queries), XSS (CSP headers), CSRF (SameSite cookies), auth bypass (JWT verification), IDOR (RLS verification), sensitive data exposure.

## Acceptance Criteria
- [ ] All OWASP Top 10 categories reviewed
- [ ] No critical or high findings open at launch
- [ ] Audit report documented
- [ ] Penetration test by external party (if budget allows)

## Priority / Complexity
P0 / L" \
"type: security,priority: P0,domain: devops" "M7: App Store Launch"

issue "Set up production monitoring dashboards" \
"## Description
Configure: Sentry alerts (error rate > 1%), Vercel dashboard (p99 latency, Core Web Vitals), Supabase dashboard (DB connections, slow queries), R2 (bandwidth, request errors). Define SLOs.

## Acceptance Criteria
- [ ] All dashboards configured
- [ ] Alerts fire on threshold breach
- [ ] SLOs defined (99.9% uptime, p99 < 2s)
- [ ] On-call rotation documented

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: analytics,domain: devops" "M7: App Store Launch"

issue "Implement database backup and point-in-time recovery" \
"## Description
Configure Supabase PITR (Pro plan required). Test restore procedure. Document recovery time objective (RTO) and recovery point objective (RPO). Schedule weekly backup verification.

## Acceptance Criteria
- [ ] PITR configured on production Supabase project
- [ ] Restore procedure tested successfully
- [ ] RTO < 1 hour, RPO < 5 minutes documented

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: database,domain: devops" "M7: App Store Launch"

issue "Create incident response playbook" \
"## Description
Document: severity levels (P0-P3), escalation contacts, communication templates, rollback procedures, post-mortem template. Store in docs/INCIDENT_RESPONSE.md.

## Acceptance Criteria
- [ ] Playbook covers all severity levels
- [ ] Escalation contacts up to date
- [ ] Team has run a tabletop exercise

## Priority / Complexity
P1 / S" \
"type: chore,priority: P1,domain: devops" "M7: App Store Launch"

issue "Load test: simulate 1000 concurrent render jobs" \
"## Description
Use k6 to simulate 1000 concurrent users each submitting a render job. Measure: queue depth, worker throughput, DB connection pool usage, memory usage. Define pass criteria before test.

## Acceptance Criteria
- [ ] 1000 concurrent jobs queued without errors
- [ ] All jobs complete within SLA (< 10 min each)
- [ ] DB connections stay within pool limits
- [ ] No OOM crashes in render worker

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: devops,domain: rendering" "M7: App Store Launch"

issue "Configure Cloudflare WAF rules and DDoS protection" \
"## Description
Set up Cloudflare WAF managed rules. Add custom rules: block known bad user agents, rate limit by IP, challenge suspicious traffic patterns. Enable DDoS protection on all endpoints.

## Acceptance Criteria
- [ ] WAF rules active in production
- [ ] DDoS protection enabled
- [ ] Custom rules tested in staging
- [ ] False positive rate < 0.1%

## Priority / Complexity
P0 / M" \
"type: security,priority: P0,domain: devops,tech: cloudflare" "M7: App Store Launch"

issue "Complete accessibility audit (WCAG 2.1 AA)" \
"## Description
Run axe-core audit on all pages. Fix: keyboard navigation, screen reader labels, color contrast ratios, focus indicators, alt text for all images. Target WCAG 2.1 AA compliance.

## Acceptance Criteria
- [ ] axe-core reports zero critical violations
- [ ] Keyboard navigation works on all interactive elements
- [ ] Color contrast meets AA standards
- [ ] Screen reader can navigate core flows

## Priority / Complexity
P1 / M" \
"type: chore,priority: P1,domain: web" "M7: App Store Launch"

issue "Create status page (statuspage.io or equivalent)" \
"## Description
Set up public status page at status.memorycinema.com showing: API uptime, render pipeline status, database status. Configure automatic incident detection from monitoring. Allow users to subscribe to updates.

## Acceptance Criteria
- [ ] Status page publicly accessible
- [ ] All services monitored
- [ ] Incident creation automated on threshold breach
- [ ] Subscriber notifications work

## Priority / Complexity
P2 / S" \
"type: chore,priority: P2,domain: devops" "M7: App Store Launch"

# ── EPIC 11: App Store Submission ─────────────────────────────────────────────
issue "[EPIC-011] App Store Submission" \
"## Objective
Complete all requirements for iOS App Store and Google Play Store submission and approval.

## Child Issues
- [ ] App Store listing (iOS)
- [ ] Google Play listing
- [ ] App Store Connect capabilities
- [ ] EAS Build production pipeline
- [ ] App Store Review guidelines compliance
- [ ] Privacy policy + terms of service
- [ ] ATT prompt (iOS)
- [ ] TestFlight beta (100 users)
- [ ] App Store rating prompt" \
"type: epic,priority: P0,domain: mobile" "M7: App Store Launch"

issue "Create App Store listing: screenshots, preview video, description" \
"## Description
Create all App Store Connect assets: 6.7\" screenshots (6 required), App Preview video (30s, 1080x1920), app description (4000 char), subtitle (30 char), keywords (100 char), support URL, privacy policy URL.

## Acceptance Criteria
- [ ] All screenshot sizes submitted (6.7\", 6.1\", 5.5\", 12.9\" iPad)
- [ ] App Preview video passes App Review
- [ ] Description highlights cinematic value proposition
- [ ] Keywords optimized for ASO

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: mobile" "M7: App Store Launch"

issue "Create Google Play Store listing: screenshots, feature graphic, description" \
"## Description
Create all Google Play Console assets: screenshots (at least 4 per device type), feature graphic (1024x500), app description, short description (80 char), content rating questionnaire.

## Acceptance Criteria
- [ ] All asset requirements met
- [ ] Content rating questionnaire completed
- [ ] Description translated to top 5 markets

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: mobile" "M7: App Store Launch"

issue "Configure App Store Connect capabilities (IAP, Push, Sign in with Apple)" \
"## Description
Enable: In-App Purchases, Push Notifications, Sign in with Apple, HealthKit (if applicable). Configure IAP products matching RevenueCat offerings. Enable Background App Refresh for pre-rendering.

## Acceptance Criteria
- [ ] All capabilities enabled in App Store Connect
- [ ] IAP products match RevenueCat configuration
- [ ] Background App Refresh works for overnight pre-renders

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: mobile" "M7: App Store Launch"

issue "Build EAS Build production pipeline for iOS + Android" \
"## Description
Configure EAS Build with production profiles: iOS distribution certificate, provisioning profile, Android keystore. Set up EAS Submit for auto-submission. Configure build number auto-increment.

## Acceptance Criteria
- [ ] Production builds succeed on EAS
- [ ] Auto-submission to TestFlight works
- [ ] Auto-submission to Play Internal Track works
- [ ] Build numbers increment correctly

## Priority / Complexity
P0 / L" \
"type: chore,priority: P0,domain: devops,domain: mobile" "M7: App Store Launch"

issue "Implement App Store Review guidelines compliance checklist" \
"## Description
Review Apple's App Review Guidelines against our app. Common pitfalls: web-only content, mandatory account creation, missing privacy disclosures, broken IAP. Fix all violations before submission.

## Acceptance Criteria
- [ ] All guidelines reviewed section by section
- [ ] No violations found
- [ ] Compliance documented
- [ ] First submission approved (no rejection)

## Priority / Complexity
P0 / M" \
"type: chore,priority: P0,domain: mobile" "M7: App Store Launch"

issue "Create privacy policy and terms of service pages" \
"## Description
Write and publish privacy policy (GDPR, CCPA compliant) and terms of service at memorycinema.com/privacy and /terms. Include: data collected, how it's used, retention periods, user rights, contact info.

## Acceptance Criteria
- [ ] Privacy policy GDPR compliant
- [ ] CCPA section included
- [ ] Terms of service covers AI-generated content ownership
- [ ] Accessible from app onboarding and App Store listing

## Priority / Complexity
P0 / S" \
"type: chore,priority: P0,domain: privacy" "M7: App Store Launch"

issue "Configure App Tracking Transparency (ATT) prompt for iOS 14.5+" \
"## Description
Implement ATT prompt with clear value explanation: 'We use this to show you relevant suggestions.' Trigger after first render complete (not on first launch). Handle denied state gracefully.

## Acceptance Criteria
- [ ] ATT prompt appears after first render
- [ ] Denied state handled (no crashes, degraded analytics only)
- [ ] Prompt copy approved by team

## Priority / Complexity
P0 / S" \
"type: chore,priority: P0,domain: mobile,domain: privacy" "M7: App Store Launch"

issue "Submit TestFlight beta to external testers (100 users)" \
"## Description
Set up external TestFlight group. Recruit 100 beta testers from waitlist. Collect structured feedback via TestFlight + in-app survey after first render. Fix top 10 bugs before public launch.

## Acceptance Criteria
- [ ] 100 external testers onboarded
- [ ] Feedback survey responses collected
- [ ] Top 10 bugs identified and fixed
- [ ] Crash-free rate > 99.5% in beta

## Priority / Complexity
P1 / M" \
"type: chore,priority: P1,domain: mobile" "M7: App Store Launch"

issue "Implement App Store rating prompt (after 3rd render completion)" \
"## Description
Use SKStoreReviewRequest (iOS) and In-App Review API (Android) to prompt rating. Trigger after user completes their 3rd render (high satisfaction moment). Respect Apple's rate limiting (max 3x per year).

## Acceptance Criteria
- [ ] Rating prompt appears after 3rd render
- [ ] Works on both iOS and Android
- [ ] Respects platform rate limiting
- [ ] Does not interrupt critical user flows

## Priority / Complexity
P2 / S" \
"type: feature,priority: P2,domain: mobile" "M7: App Store Launch"

# ── EPIC 12: TikTok Growth ─────────────────────────────────────────────────
issue "[EPIC-012] TikTok Growth Systems" \
"## Objective
Build TikTok-specific features and growth mechanics to drive viral acquisition through the platform.

## Child Issues
- [ ] TikTok-native 60s vertical format
- [ ] In-app TikTok trend detector
- [ ] MemoryCinema watermark system
- [ ] Challenge feature (themed campaigns)
- [ ] Shareable emotional score card
- [ ] TikTok Pixel attribution
- [ ] Creator program
- [ ] TikTok duet-compatible format" \
"type: epic,priority: P1,domain: sharing" "M6: Growth & Viral Systems"

issue "Build TikTok-native 60s vertical trailer format" \
"## Description
Render specifically for TikTok: 9:16 ratio, large text overlays, bold cuts (avg 2s per scene), hook in first 2 seconds. Separate FFmpeg template from standard trailer.

## Acceptance Criteria
- [ ] 9:16 output renders correctly
- [ ] Avg scene duration 2s (fast-cut)
- [ ] Hook shot appears in first 2 seconds
- [ ] Passes TikTok upload specs (< 500MB, H.264)

## Priority / Complexity
P1 / M" \
"type: feature,priority: P1,domain: rendering,domain: sharing,tech: ffmpeg" "M6: Growth & Viral Systems"

issue "Implement MemoryCinema watermark system (removable on Pro tier)" \
"## Description
Add bottom-right watermark ('Made with MemoryCinema') to all free and plus tier renders. Pro tier: watermark removal option. Track watermark impressions as attribution metric.

## Acceptance Criteria
- [ ] Watermark appears on free/plus renders
- [ ] Pro users can remove watermark
- [ ] Watermark click-through tracked

## Priority / Complexity
P1 / S" \
"type: feature,priority: P1,domain: sharing,domain: billing" "M6: Growth & Viral Systems"

issue "Build Challenge feature: themed memory collection campaigns" \
"## Description
Admin can create themed challenges: '#MyFirstMemory', '#FamilyVacation2024'. Users submit memory renders tagged with challenge. Challenge page shows all submissions. Winner featured on home feed.

## Acceptance Criteria
- [ ] Admin can create challenges with deadline
- [ ] Users can submit to challenge
- [ ] Challenge page shows all submissions
- [ ] Winner can be selected and featured

## Priority / Complexity
P2 / L" \
"type: feature,priority: P2,domain: sharing" "M6: Growth & Viral Systems"

issue "Create shareable emotional score card (infographic)" \
"## Description
Generate a shareable infographic card showing: user's dominant emotion, emotion breakdown chart, memory count, longest streak. Designed for Instagram Stories / TikTok. Generated server-side via @vercel/og.

## Acceptance Criteria
- [ ] Card generates correctly per user
- [ ] Correct data shown
- [ ] Renders at 1080x1920 (9:16)
- [ ] One-tap share to TikTok/Instagram

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: sharing" "M6: Growth & Viral Systems"

issue "Implement TikTok Pixel for attribution tracking" \
"## Description
Add TikTok Pixel to marketing site and web app. Track: page views, sign-ups, first render, subscription conversions. Use Conversions API for server-side events. Connect to TikTok Ads Manager.

## Acceptance Criteria
- [ ] Pixel fires on all tracked events
- [ ] Conversions API sends server-side events
- [ ] Attribution visible in TikTok Ads Manager

## Priority / Complexity
P2 / M" \
"type: feature,priority: P2,domain: analytics" "M6: Growth & Viral Systems"

issue "Build creator program: featured memory on home feed" \
"## Description
Top-rated public memories (by views + completion rate) get featured on the MemoryCinema home feed for non-authenticated visitors. Creator gets 'Featured' badge. Opt-in only.

## Acceptance Criteria
- [ ] Featured algorithm selects top memories by score
- [ ] Creator notified of feature
- [ ] Featured badge shown on creator's profile
- [ ] Opt-in/out works correctly

## Priority / Complexity
P3 / M" \
"type: feature,priority: P3,domain: sharing" "M6: Growth & Viral Systems"

issue "Create TikTok duet-compatible video format export" \
"## Description
Export renders formatted for TikTok Duet: main content in right half (or top half) with left/bottom half reserved for duet partner. Export as 1080x1920 with correct metadata.

## Acceptance Criteria
- [ ] Duet format renders correctly
- [ ] Content positioned in correct half
- [ ] File passes TikTok upload validation

## Priority / Complexity
P3 / M" \
"type: feature,priority: P3,domain: rendering,domain: sharing,tech: ffmpeg" "M6: Growth & Viral Systems"

echo "✓ Epics 8-12 created."
