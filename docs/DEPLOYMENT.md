# Deployment

## Environments

| Environment | Branch | URL |
|-------------|--------|-----|
| Production | `main` | memorycinema.com |
| Preview | PR branches | `*.vercel.app` |
| Local | — | localhost:3000 |

## Deploy Pipeline

### Web (Vercel)
1. Push to `main` triggers `deploy-production.yml`
2. Turborepo builds only changed packages
3. `vercel deploy --prod` deploys web + admin apps
4. Vercel propagates to edge (~2 min)

### Mobile (EAS)
1. Tag `release/v*` triggers `mobile-build.yml`
2. EAS builds iOS (App Store) + Android (Google Play)
3. Auto-submits to TestFlight + Play Internal Track
4. Manual review step before public release

## Rollback

### Web
```bash
# List recent deployments
vercel ls --prod

# Roll back to a specific deployment
vercel rollback [deployment-url] --prod
```

### Database
```bash
# Roll back last migration
supabase db reset  # dev only — uses seed
# Production: restore from point-in-time backup via Supabase dashboard
```

## Secrets Management

All secrets stored in Vercel Environment Variables and pulled locally with `vercel env pull`.

Never commit secrets. The `.env` pattern in `.gitignore` prevents accidental commits.

### Required Secrets (GitHub Actions)
```
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_WEB_PROJECT_ID
VERCEL_ADMIN_PROJECT_ID
EXPO_TOKEN
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
TURBO_TOKEN
TURBO_TEAM
```

## Zero-Downtime Deployments

- Database migrations run before code deploys (backwards-compatible only)
- New columns: always nullable or with defaults
- Removed columns: two-step (stop reading → deploy → drop column)
- Vercel deployment atomically swaps traffic to new deployment

## Monitoring

| System | Dashboard |
|--------|-----------|
| Errors | Sentry.io |
| Performance | Vercel Speed Insights |
| Uptime | status.memorycinema.com |
| DB | Supabase dashboard |
| AI costs | Admin dashboard → AI Cost Monitor |
