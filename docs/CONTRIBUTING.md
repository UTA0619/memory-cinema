# Contributing to MemoryCinema

## Branch Naming

```
feat/EPIC-XXX-short-description
fix/EPIC-XXX-short-description
chore/short-description
release/v1.0.0
```

## Commit Conventions

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(rendering): add Ken Burns effect to FFmpeg pipeline
fix(auth): resolve Apple Sign-In token refresh race condition
chore(deps): upgrade ElevenLabs SDK to v3.1.0
```

Valid scopes: `core`, `web`, `mobile`, `admin`, `marketing`, `ai-engine`, `database`, `storage`, `types`, `ui`, `config`, `render-worker`, `auth`, `billing`, `rendering`, `sharing`, `onboarding`, `analytics`, `devops`, `deps`

## Pull Request Process

1. Branch from `main` using the naming convention above
2. Ensure `pnpm lint`, `pnpm type-check`, and `pnpm test` pass locally
3. Fill out the PR template completely
4. Request review from at least one team member
5. New Supabase tables/columns require RLS policies — the CI db-migration-check job validates this

## Branch Protection

The `main` branch requires:
- 1 approving review (stale reviews dismissed on new commits)
- CODEOWNERS review for owned paths
- CI status checks: `lint`, `type-check`, `test`, `build`
- No force pushes allowed

## Code Owners

| Path | Owner |
|------|-------|
| `packages/ai-engine/` | Core team |
| `packages/database/` | DBA review |
| `services/render-worker/` | Core team |
| `apps/web/app/api/auth/` | Security review |
| `apps/web/app/api/stripe/` | Security review |
| `.github/` | Infra review |
