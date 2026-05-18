# QA Release Checklist

Use this checklist before every production release of Memory Cinema.

## Pre-Release

### Code Quality
- [ ] All CI checks pass (lint, type-check, unit tests)
- [ ] No TypeScript errors (`pnpm typecheck`)
- [ ] No ESLint errors (`pnpm lint`)
- [ ] Bundle size within acceptable limits (checked via `bundle-size.yml`)
- [ ] All new code has appropriate test coverage (>80%)
- [ ] No `console.log` / debug statements left in production code
- [ ] No hardcoded secrets or API keys

### Database
- [ ] All migrations reviewed and tested on staging
- [ ] Migration rollback script prepared
- [ ] Database indexes verified for new queries
- [ ] RLS (Row Level Security) policies reviewed for new tables

### Environment
- [ ] All required environment variables set in production
- [ ] Vercel environment variables match `.env.example`
- [ ] Third-party API keys valid and not expiring within 30 days
- [ ] Supabase project healthy (no high error rates)

## Functional Testing

### Authentication
- [ ] Sign-up with email works
- [ ] Sign-in with email/password works
- [ ] Magic link sign-in works
- [ ] OAuth (Google/Apple) sign-in works
- [ ] Password reset flow works
- [ ] Sign-out works and clears session

### Memories
- [ ] Create new memory (text + photos)
- [ ] Edit existing memory
- [ ] Delete memory
- [ ] Memory search returns relevant results
- [ ] Emotion tagging works correctly
- [ ] Memory timeline displays correctly

### Render Pipeline
- [ ] Trailer render completes successfully
- [ ] Render queue processes jobs without timeout
- [ ] Rendered video downloadable
- [ ] Render credits deducted correctly
- [ ] Render failure handled gracefully with error message

### Sharing
- [ ] Share link generated correctly
- [ ] Share page loads without auth
- [ ] Share page shows correct memory/trailer
- [ ] Collaborative collections work
- [ ] Invite system sends emails

### Billing
- [ ] Subscription upgrade works
- [ ] Subscription downgrade works
- [ ] Credit purchase flow completes
- [ ] Webhook events processed correctly
- [ ] Invoice emails sent

### Mobile (if applicable)
- [ ] iOS build passes
- [ ] Android build passes
- [ ] Offline mode works
- [ ] Background sync resumes on reconnect
- [ ] Push notifications delivered

## Performance

- [ ] Lighthouse score ≥ 90 for performance on home page
- [ ] Core Web Vitals (LCP < 2.5s, FID < 100ms, CLS < 0.1)
- [ ] API response times < 500ms (p95)
- [ ] Render worker processes job in < 3 minutes for standard trailer

## Security

- [ ] Security headers present (CSP, HSTS, X-Frame-Options)
- [ ] No sensitive data in client-side logs
- [ ] Rate limiting active on auth endpoints
- [ ] File upload validates type and size
- [ ] SQL injection protection verified
- [ ] XSS protection verified

## E2E Tests

- [ ] `pnpm playwright test` passes all e2e tests
- [ ] Visual regression screenshots reviewed (`pnpm playwright test --update-snapshots` if intentional change)
- [ ] Load test run on staging (k6 with 100 concurrent users minimum)

## Post-Deployment

- [ ] Deployment preview verified before promoting to production
- [ ] Smoke test on production after deploy (sign-in, create memory, view timeline)
- [ ] Monitor error rates for 30 minutes post-deploy
- [ ] Synthetic monitoring checks green (Checkly)
- [ ] Rollback procedure documented and ready

## Sign-Off

| Role | Name | Date | Approved |
|------|------|------|---------|
| Engineering | | | [ ] |
| QA | | | [ ] |
| Product | | | [ ] |
