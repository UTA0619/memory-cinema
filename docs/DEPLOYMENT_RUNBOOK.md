# Deployment Runbook — Memory Cinema

## Overview

This runbook covers production deployments, rollback procedures, and smoke tests for the Memory Cinema platform hosted on Vercel with Supabase (Postgres), Cloudflare R2 (storage), and ElevenLabs (AI voice).

---

## Pre-Deploy Checklist

Complete every item before triggering a production deployment.

### Code & CI
- [ ] All CI checks pass on the release branch (`lint`, `type-check`, `test`, `build`)
- [ ] No open `P0` or `P1` incidents on the [status page](https://status.memory-cinema.com)
- [ ] PR has been reviewed and approved by at least one other engineer
- [ ] `CHANGELOG.md` updated with the changes being deployed
- [ ] Feature flags reviewed — confirm any new flags default to `off` in production

### Database
- [ ] All pending migrations reviewed and tested in staging (`pnpm db:push --env staging`)
- [ ] Migration is backward-compatible (no destructive column drops without a transition period)
- [ ] Supabase PITR backup confirmed healthy (see [Backup Runbook](./BACKUP_RUNBOOK.md))
- [ ] `packages/database/migrations/` migration count matches staging

### Environment Variables
- [ ] All required env vars for this release are set in Vercel dashboard (Production environment)
- [ ] No secrets committed to the repository
- [ ] Run `vercel env pull .env.production.local` and verify against `.env.example`

### Third-Party Services
- [ ] ElevenLabs API quota reviewed (check dashboard for current usage vs. limit)
- [ ] Cloudflare R2 bucket permissions verified
- [ ] Upstash Redis rate-limit keys checked for stale data

---

## Deployment Steps

### 1. Merge to Main
```bash
# On GitHub: merge the release PR to `main`
# Vercel automatically deploys main to production
```

### 2. Monitor the Build
```bash
# Watch the build in Vercel dashboard, or:
vercel logs --follow --prod
```

### 3. Run Database Migrations (if any)
```bash
# After deployment is live, run any pending migrations:
pnpm --filter @memory-cinema/database db:push

# Verify migration applied:
psql $DATABASE_URL -c "SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 5;"
```

### 4. Smoke Tests
Run these immediately after every production deployment:

```bash
# 1. Health endpoint
curl -sf https://memory-cinema.com/api/health | jq .

# 2. Status endpoint
curl -sf https://memory-cinema.com/api/status | jq .

# 3. Auth flow — should return 200 with valid token
curl -sf -H "Authorization: Bearer $TEST_TOKEN" https://memory-cinema.com/api/memories | jq '.data | length'

# 4. Public render share page (replace TOKEN with a known share token)
curl -sf https://memory-cinema.com/share/$SMOKE_TEST_SHARE_TOKEN | grep -i "memory-cinema"

# 5. Rate-limit headers present
curl -sI https://memory-cinema.com/api/memories | grep -i "x-ratelimit"
```

All responses must return `2xx`. Any `5xx` triggers immediate rollback.

### 5. Post-Deploy Verification
- [ ] Vercel deployment marked as "Production" in dashboard
- [ ] No error spike in observability dashboard (Vercel Analytics / Sentry)
- [ ] `GET /api/health` returns `{ "status": "ok" }` with all sub-checks green
- [ ] Notify `#deployments` Slack channel: `✅ vX.Y.Z deployed to production at HH:MM UTC`

---

## Rollback Procedure

### Option A — Instant Vercel Rollback (preferred, < 2 min)
```bash
# List recent deployments
vercel ls --prod

# Roll back to the last known-good deployment
vercel rollback <deployment-url-or-id>
```

Then verify with smoke tests.

### Option B — Git Revert
```bash
# Revert the release commit and push
git revert <commit-sha> --no-edit
git push origin main
# Wait for Vercel build to complete (~3 min)
```

### Option C — Database Rollback (only if migration was destructive)
```bash
# Restore from Supabase PITR to a point before the migration
# See BACKUP_RUNBOOK.md § Point-In-Time Recovery
```

> **Rule:** If smoke tests fail and the cause is not immediately obvious, roll back first, investigate second.

---

## Smoke Test Reference Commands

| Check | Command | Expected |
|-------|---------|----------|
| Health | `curl -sf /api/health` | `{"status":"ok"}` |
| Status | `curl -sf /api/status` | all services `"healthy"` |
| DB read | `psql $DB -c "SELECT count(*) FROM render_jobs;"` | returns a number |
| R2 storage | `curl -sf /api/health \| jq .storage` | `"ok"` |
| Rate limit | `curl -sI /api/memories` | `x-ratelimit-limit` header present |
| Auth 401 | `curl -sf /api/memories` | `401 Unauthorized` |

---

## Deployment Frequency & Freeze Windows

| Period | Policy |
|--------|--------|
| Monday–Thursday | Normal deployments allowed |
| Friday after 16:00 UTC | No deployments without VP Engineering approval |
| Saturday–Sunday | Emergency fixes only |
| 72 h around major product launches | Full freeze, requires CTO sign-off |

---

## Contacts

| Role | Name | Slack | PagerDuty |
|------|------|-------|-----------|
| On-call engineer | Rotation | `#on-call` | PD rotation |
| Database | DBA lead | `#platform` | — |
| Vercel support | — | — | support.vercel.com |
