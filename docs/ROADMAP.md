# Roadmap

## V1 — Launch (Weeks 1-18)

### M1: Foundation & Architecture (Week 2)
- Turborepo monorepo, pnpm workspaces
- Supabase project + RLS policies + Auth
- Cloudflare R2 storage adapter
- Vercel deployment pipeline
- CI/CD (GitHub Actions)
- Design system foundation

### M2: AI Memory Engine Alpha (Week 5)
- Memory ingestion API (multi-modal)
- Emotion classification (GPT-4o)
- Scene decomposition engine
- AI narration (ElevenLabs)
- Async render job queue

### M3: Cinematic Rendering Beta (Week 8)
- Movie trailer renderer (FFmpeg)
- Documentary renderer
- 8 cinematography style presets
- Render preview system
- Emotional timeline engine

### M4: Subscription & Monetization (Week 10)
- Stripe checkout (Free/Plus/Pro)
- Feature gates
- Subscription management portal
- Payment failure recovery

### M5: Mobile MVP (Week 13)
- Expo React Native app
- Native memory capture
- RevenueCat IAP
- Push notifications
- Offline support

### M6: Growth & Viral Systems (Week 15)
- Public share links
- TikTok export
- Referral program
- Viral loop mechanics
- Analytics (PostHog)

### M7: App Store Launch (Week 18)
- iOS App Store submission
- Google Play submission
- Admin dashboard
- Security audit
- Status page

---

## V2 — Expansion (Months 6-12)

- AI voice cloning (narrate in your own voice via ElevenLabs)
- Collaborative family cinema (shared family vault)
- Google Photos + iCloud import integration
- "Today in Your Memories" iOS widget
- Physical output: print-on-demand photo book upsell
- Emotional insights AI coaching
- Advanced creator tools (custom music, transitions)
- Web Monetization: family plan ($19.99/mo for 5 users)

---

## V3 — Platform (Year 2)

- MemoryCinema API (developers can build on top)
- Enterprise: brand / team memory cinema
- Live event capture (create memory trailers at weddings, concerts)
- AI life coaching from long-term memory pattern analysis
- Real-time collaborative memory creation
- AR/VR memory experiences

---

## Technical Debt Tracking

Technical debt is tracked via GitHub Issues with label `type: chore` + milestone target. A debt review happens at the start of each milestone.

Priority technical debt items are promoted to P1 and included in the current sprint. No feature work ships while a P0 debt item is open.
