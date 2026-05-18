# Incident Response Playbook

This document defines the process for detecting, responding to, and resolving production incidents at MemoryCinema.

## Severity Levels

| Level | Description | Response Time |
|-------|-------------|---------------|
| P0 – Critical | Complete outage; data loss or breach | Immediate (< 15 min) |
| P1 – High | Major feature down; significant user impact | < 1 hour |
| P2 – Medium | Degraded performance; partial feature outage | < 4 hours |
| P3 – Low | Minor bug; cosmetic issue | Next business day |

## On-Call Rotation

Maintain a rotation in PagerDuty / Opsgenie. The on-call engineer is the first responder for P0/P1 alerts.

## Incident Response Steps

### 1. Detect
- Alerts fire from Sentry (error rate spike), Vercel Analytics (latency), or Uptime robot
- On-call engineer acknowledges the alert within the SLA window

### 2. Declare
- Post in **#incidents** Slack channel:
  ```
  🚨 INCIDENT DECLARED – [P0/P1/P2] – [Brief description]
  Started: YYYY-MM-DD HH:MM UTC
  IC: @name
  Status page: https://status.memorycinema.app
  ```
- Update the status page (Betteruptime / Statuspage.io) to reflect the incident

### 3. Triage
- Check Vercel deployment logs: `vercel logs --prod`
- Check Supabase Dashboard → Logs (API, Database)
- Check Sentry for recent exceptions
- Identify whether the issue is code, infrastructure, or a third-party service

### 4. Mitigate
Options in order of preference:
1. **Rollback** to last known-good deployment: `vercel rollback`
2. **Feature flag** to disable the affected feature
3. **Scale** (increase Vercel function concurrency, Supabase connection pooler)
4. **Hotfix** – branch, fix, deploy

### 5. Resolve
- Confirm error rate returns to baseline
- Update status page to **Resolved**
- Post resolution message in **#incidents**

### 6. Post-Mortem
Within 48 hours of a P0/P1 incident, the IC writes a blameless post-mortem covering:
- Timeline of events
- Root cause
- Impact (users affected, data at risk)
- Corrective actions with owners and due dates

Store post-mortems in `docs/post-mortems/YYYY-MM-DD-title.md`.

## Security Incidents

For incidents involving potential data breach or unauthorised access:

1. **Immediately revoke** the affected credentials (Supabase service role key, Stripe keys, etc.)
2. **Notify** the DPO / legal team within 1 hour
3. **Preserve** logs — do NOT delete any logs or data
4. GDPR requires notifying supervisory authorities within **72 hours** if personal data is affected
5. Notify affected users promptly with clear guidance

## Useful Commands

```bash
# View recent Vercel deployment logs
vercel logs --prod --limit 100

# Roll back to previous deployment
vercel rollback

# Check Supabase connection health
curl https://<project>.supabase.co/health

# Force-invalidate Vercel Edge Cache for a path
curl -X PURGE https://memorycinema.app/api/memories
```

## Contacts

| Service | Link |
|---------|------|
| Vercel Dashboard | https://vercel.com/dashboard |
| Supabase Dashboard | https://app.supabase.com |
| Sentry | https://sentry.io |
| Status Page | https://status.memorycinema.app |
| Cloudflare | https://dash.cloudflare.com |
