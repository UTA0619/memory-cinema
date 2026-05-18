# Cloudflare WAF Configuration

Recommended Web Application Firewall rules for MemoryCinema.

## Zone Setup

1. Add `memorycinema.app` to Cloudflare (Free or Pro plan)
2. Update nameservers at your registrar to point to Cloudflare's
3. Enable **Full (strict)** SSL/TLS encryption mode
4. Enable **Always Use HTTPS**
5. Enable **HSTS** (max-age 31536000, include sub-domains)

## Managed Rulesets

Enable the following in **Security → WAF → Managed Rules**:

| Ruleset | Action |
|---------|--------|
| Cloudflare Managed Rules | Block |
| Cloudflare OWASP Core Ruleset | Block (paranoia level 2) |
| Cloudflare Exposed Credentials Check | Block |

## Custom WAF Rules

### Rule 1 – Block SQL Injection in Query Params
```
(http.request.uri.query contains "UNION SELECT" or
 http.request.uri.query contains "' OR '1'='1" or
 http.request.uri.query contains "--")
→ Block
```

### Rule 2 – Block Known Bad Bots
```
(cf.client.bot) and not (cf.verified_bot_category in {"Search Engine Crawler" "Monitoring & Analytics"})
→ Block
```

### Rule 3 – Rate Limit Unauthenticated API Requests
```
Path: /api/*
Characteristic: IP address
Rate: 100 requests per 60 seconds
Action: Block for 10 minutes
```

### Rule 4 – Rate Limit Authentication Endpoints
```
Path: /api/auth/*  or  /auth/*
Characteristic: IP address
Rate: 10 requests per 60 seconds
Action: Block for 30 minutes
```

### Rule 5 – Block SSRF Attempts
```
(http.request.uri.query contains "127.0.0.1" or
 http.request.uri.query contains "169.254." or
 http.request.uri.query contains "metadata.google" or
 http.request.uri.query contains "localhost")
→ Block
```

### Rule 6 – Challenge Suspicious Countries (optional)
Adjust country list based on business requirements.
```
(ip.geoip.country in {"XX" "YY"}) and http.request.method eq "POST"
→ Managed Challenge
```

## Bot Fight Mode

Enable **Bot Fight Mode** (Free) or **Super Bot Fight Mode** (Pro+) under **Security → Bots**.

## DDoS Protection

Cloudflare's automatic DDoS mitigation is enabled by default. Additionally:

- Enable **Under Attack Mode** during active DDoS events via the dashboard or API:
  ```bash
  curl -X PATCH "https://api.cloudflare.com/client/v4/zones/{ZONE_ID}/settings/security_level" \
    -H "Authorization: Bearer $CF_API_TOKEN" \
    -H "Content-Type: application/json" \
    --data '{"value":"under_attack"}'
  ```

## Page Rules / Transform Rules

### Cache API Responses (read-only)
```
URL: memorycinema.app/api/share/*
Cache Level: Cache Everything
Edge Cache TTL: 5 minutes
```

### Security Headers (via Transform Rules → Modify Response Headers)
| Header | Value |
|--------|-------|
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |

## Monitoring

- Set up **Cloudflare Email Alerts** for WAF block spikes
- Export Cloudflare Logpush to R2 / Splunk for audit trail
- Review WAF analytics weekly in **Security → Overview**
