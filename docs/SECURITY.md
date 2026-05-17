# Security

## Threat Model

| Threat | Mitigation |
|--------|-----------|
| Cross-user data access | Row Level Security on all Supabase tables |
| Unauthorized API access | Supabase JWT validation on every route |
| Insecure file access | Cloudflare R2 signed URLs (1h expiry) |
| Stripe webhook replay | `stripe.webhooks.constructEvent` signature check |
| CSRF | SameSite cookies + origin validation |
| XSS | Next.js CSP headers + no dangerouslySetInnerHTML |
| SQL injection | Supabase parameterized queries only |
| Secret leakage | GitHub secret scanning + pre-commit hooks |
| DDOS | Cloudflare WAF + Upstash rate limiting |
| CSAM | PhotoDNA scanning on all image uploads |

## Data Classification

| Classification | Examples | Controls |
|----------------|---------|---------|
| Public | Share page content, thumbnails | CDN cached, no auth |
| Internal | User profiles, memory metadata | RLS, authenticated only |
| Confidential | Raw memory assets, narration audio | Signed URLs, encrypted at rest |
| Restricted | Payment data, session tokens | Never stored locally, Stripe-managed |

## RLS Policy Pattern

Every table follows this baseline:

```sql
-- Users can only read their own rows
CREATE POLICY "users_read_own" ON memories
  FOR SELECT USING (auth.uid() = user_id);

-- Users can only insert their own rows
CREATE POLICY "users_insert_own" ON memories
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can only update their own rows
CREATE POLICY "users_update_own" ON memories
  FOR UPDATE USING (auth.uid() = user_id);

-- Soft delete only — no hard deletes except via service role
```

## GDPR Compliance

- **Data export**: Users can request full data export via Settings → Privacy → Export My Data. Delivered within 72 hours via email link.
- **Right to deletion**: Users can delete their account and all associated data via Settings → Privacy → Delete Account. Cascades to: memories, scenes, render jobs, R2 assets, subscription (cancelled), AI usage logs.
- **Data residency**: Supabase project in US region (default). EU region available on Pro tier.
- **Privacy policy**: Published at `memorycinema.com/privacy`

## Incident Response

1. **Detect** — Sentry alert or user report
2. **Contain** — Disable affected feature flag or rotate compromised key
3. **Assess** — Determine scope (users affected, data exposed)
4. **Notify** — If PII exposed: notify affected users within 72 hours; notify DPA if >500 users
5. **Remediate** — Fix root cause, deploy patch
6. **Post-mortem** — Written post-mortem within 5 business days
