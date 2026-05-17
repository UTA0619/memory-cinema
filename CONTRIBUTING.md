# Contributing to MemoryCinema

## Branch Naming

```
feat/EPIC-XXX-short-description     # New features
fix/EPIC-XXX-short-description      # Bug fixes
chore/short-description             # Maintenance
release/v1.0.0                      # Release branches
```

## Commit Convention (Conventional Commits)

```
feat(rendering): add Ken Burns effect to FFmpeg pipeline
fix(auth): resolve Apple Sign-In token refresh race condition
chore(deps): upgrade ElevenLabs SDK to v3.1.0
docs(api): document render job status codes
test(ai-engine): add emotion classifier unit tests
```

**Scopes:** `web`, `mobile`, `admin`, `ai-engine`, `rendering`, `auth`, `billing`, `database`, `storage`, `devops`

## Pull Requests

1. Create a branch from `main`
2. Make your changes with focused commits
3. Open a PR using the PR template
4. Request review from CODEOWNERS
5. All CI checks must pass before merge
6. Squash merge into `main`

## Code Review Standards

- **Be kind** — review the code, not the person
- **Be specific** — link to docs, suggest alternatives
- **Speed** — aim to review within 24 hours
- **Blocking** — only block on correctness / security; use "nit" prefix for style

## Code Standards

- TypeScript strict mode — no `any`
- All Supabase tables must have RLS policies
- New env vars must be added to `.env.example`
- Validate all external inputs with Zod at system boundaries
- No secrets in code or comments

## Testing Requirements

- Unit tests for all pure functions in `packages/`
- Integration tests for all API routes
- E2E tests for critical user flows (sign up → create memory → first render)
- Minimum 70% coverage on new code

## Running Tests

```bash
pnpm test              # All unit tests
pnpm test:e2e          # Playwright E2E
pnpm --filter web test # Single package
```
