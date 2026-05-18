# Security Audit Checklist

OWASP Top 10 checklist for MemoryCinema production readiness.

## A01 – Broken Access Control
- [ ] Row Level Security enabled on all Supabase tables
- [ ] API routes verify `x-user-id` header from middleware
- [ ] Admin routes restricted to `admin` role
- [ ] Shared-memory tokens are scoped (no cross-user access)
- [ ] IDOR checks in all resource-fetch endpoints

## A02 – Cryptographic Failures
- [ ] All secrets stored as environment variables (never in code)
- [ ] AES-256-GCM used for sensitive file encryption at rest
- [ ] TLS 1.2+ enforced (Vercel/Cloudflare handles this)
- [ ] JWT secrets are at least 256-bit random
- [ ] Stripe webhook signatures verified before processing

## A03 – Injection
- [ ] All DB queries use parameterized statements (Supabase client)
- [ ] File upload filenames sanitized before storage
- [ ] No `eval()` or `new Function()` in server-side code
- [ ] HTML rendered via React (XSS safe by default) — no `dangerouslySetInnerHTML` with user input

## A04 – Insecure Design
- [ ] Threat model documented for memory upload pipeline
- [ ] Rate limiting active on public API endpoints
- [ ] Content moderation applied before AI processing
- [ ] CSAM detection integrated (PhotoDNA or equivalent)

## A05 – Security Misconfiguration
- [ ] No default credentials in production
- [ ] `.env.example` committed; `.env` in `.gitignore`
- [ ] Supabase service role key not exposed client-side
- [ ] CORS restricted to `memorycinema.app` domains
- [ ] Security headers set (CSP, X-Frame-Options, HSTS)

## A06 – Vulnerable and Outdated Components
- [ ] `pnpm audit` runs in CI (`security-scan.yml`)
- [ ] Dependabot / Renovate configured for dependency updates
- [ ] Node.js version pinned in `.nvmrc` / `package.json`

## A07 – Identification and Authentication Failures
- [ ] Supabase Auth used (no custom password storage)
- [ ] OAuth providers (Google, Apple) configured with verified redirect URIs
- [ ] Session tokens expire appropriately
- [ ] Magic-link / OTP rate-limited

## A08 – Software and Data Integrity Failures
- [ ] CI/CD pipeline protected from untrusted inputs
- [ ] Webhook payloads verified with HMAC signatures
- [ ] AI model outputs validated before persisting
- [ ] No untrusted `npm install` scripts in `postinstall`

## A09 – Security Logging and Monitoring Failures
- [ ] Audit log table captures sensitive data-access events
- [ ] Sentry captures unhandled exceptions
- [ ] Failed auth attempts logged and alerted
- [ ] Incident response playbook in place (`INCIDENT_RESPONSE.md`)

## A10 – Server-Side Request Forgery (SSRF)
- [ ] URL inputs from users not directly fetched server-side
- [ ] Allow-list for external service domains (OpenAI, ElevenLabs, etc.)
- [ ] Cloudflare WAF blocks common SSRF payloads

---

*Last reviewed: —*
*Reviewer: —*
