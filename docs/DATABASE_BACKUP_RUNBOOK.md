# Database Backup Runbook

This document describes the backup and recovery strategy for the MemoryCinema Supabase PostgreSQL database.

## Point-in-Time Recovery (PITR)

Supabase Pro and Enterprise plans include PITR, allowing restoration to any second within the retention window.

### Enabling PITR

1. Go to **Supabase Dashboard → Project → Database → Backups**
2. Enable **Point in Time Recovery**
3. Set retention period to **7 days** (minimum for production; 30 days recommended)
4. Confirm billing impact (charged per GB stored)

### Recovery Procedure

1. **Assess the incident** – determine the target recovery timestamp (UTC)
2. **Open Supabase Dashboard** → **Database → Backups → PITR**
3. Select the target timestamp and click **Restore**
4. Supabase spins up a new database instance at that point in time
5. **Validate** the restored data via the Table Editor or `psql`
6. **Swap connection strings** in Vercel environment variables to point at the restored instance
7. **Redeploy** the web app to pick up the new connection string
8. Notify the team via the incident response channel

### Estimated RTO / RPO

| Metric | Target |
|--------|--------|
| RPO (data loss) | < 1 second (WAL streaming) |
| RTO (restoration time) | ~15–30 minutes for typical DB size |

## Daily Logical Backups

In addition to PITR, export a logical backup nightly:

```bash
# Run via cron or GitHub Actions
pg_dump "$DATABASE_URL" \
  --format=custom \
  --no-owner \
  --no-acl \
  -f "backups/memory-cinema-$(date +%Y%m%d).dump"

# Upload to R2
rclone copy "backups/memory-cinema-$(date +%Y%m%d).dump" \
  r2:memory-cinema-backups/
```

Keep 30 daily dumps. Automate deletion of dumps older than 30 days.

## Testing Backups

Perform a test restore on the **first Monday of each month**:

1. Restore the most recent logical dump into a staging database
2. Run the smoke-test suite (`pnpm test:e2e --project=staging`)
3. Record the result in the incident log

## Contacts

| Role | Contact |
|------|---------|
| Database owner | DBA / on-call engineer |
| Supabase support | support@supabase.io |
| Incident channel | #incidents (Slack) |
