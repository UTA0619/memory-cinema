# API Specification

## Base URL

```
Production: https://memorycinema.com/api
Local:      http://localhost:3000/api
```

## Authentication

All authenticated endpoints require a Supabase JWT in the `Authorization` header:

```
Authorization: Bearer <supabase-jwt>
```

Obtain a JWT via Supabase Auth client:
```ts
const { data: { session } } = await supabase.auth.getSession()
const jwt = session?.access_token
```

## Error Response Format

```json
{
  "error": {
    "code": "RENDER_JOB_NOT_FOUND",
    "message": "Render job not found or does not belong to you",
    "status": 404
  }
}
```

## Rate Limits

| Tier | Limit |
|------|-------|
| Free | 60 req/min per user |
| Plus | 120 req/min per user |
| Pro | 300 req/min per user |

Rate limit headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## Endpoints

### Memories

#### `POST /api/memories`
Create a new memory.

**Request** (multipart/form-data):
```
title:       string (required)
description: string
date:        ISO 8601 date string
location:    string
assets:      File[] (images, audio, video — max 10 files, 50MB each)
```

**Response** `201`:
```json
{
  "id": "mem_abc123",
  "status": "pending",
  "createdAt": "2026-05-17T10:00:00Z"
}
```

#### `GET /api/memories`
List user's memories. Supports `?limit=20&cursor=<id>&emotion=joy`

#### `GET /api/memories/[id]`
Get a single memory with scenes.

#### `DELETE /api/memories/[id]`
Delete a memory and all associated renders and assets.

---

### Render Jobs

#### `POST /api/render`
Start a render job.

**Request**:
```json
{
  "memoryId": "mem_abc123",
  "format": "trailer",
  "style": "cinematic-epic"
}
```

**Response** `202`:
```json
{
  "jobId": "job_xyz789",
  "status": "queued",
  "estimatedCostCents": 59
}
```

#### `GET /api/render/[jobId]`
Get render job status and progress.

#### `DELETE /api/render/[jobId]`
Cancel a queued render job.

#### `GET /api/render/[jobId]/download`
Get a signed download URL (expires 24h).

---

### Share

#### `GET /api/share/[token]`
Public endpoint — get share page data. No auth required.

---

### Subscriptions

#### `POST /api/billing/checkout`
Create a Stripe Checkout session.

#### `POST /api/billing/portal`
Create a Stripe Customer Portal session.

#### `POST /api/webhooks/stripe`
Stripe webhook endpoint. Validates signature.
