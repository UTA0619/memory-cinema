/* eslint-disable */
import { describe, it, expect } from 'vitest'

// Schema validation helpers (uses zod-style validation inline for portability)
function assertShape<T>(value: unknown, validator: (v: unknown) => v is T, label: string): void {
  if (!validator(value)) {
    throw new Error(`Contract violation: ${label} failed shape validation`)
  }
}

// --- Type guards ---

function isMemory(v: unknown): v is Memory {
  if (typeof v !== 'object' || v === null) return false
  const m = v as Record<string, unknown>
  return (
    typeof m.id === 'string' &&
    typeof m.userId === 'string' &&
    typeof m.title === 'string' &&
    typeof m.content === 'string' &&
    typeof m.createdAt === 'string' &&
    (m.emotion === undefined || typeof m.emotion === 'string')
  )
}

function isRenderJob(v: unknown): v is RenderJob {
  if (typeof v !== 'object' || v === null) return false
  const r = v as Record<string, unknown>
  return (
    typeof r.id === 'string' &&
    typeof r.userId === 'string' &&
    Array.isArray(r.memoryIds) &&
    ['pending', 'processing', 'completed', 'failed'].includes(r.status as string) &&
    typeof r.createdAt === 'string'
  )
}

function isShareLink(v: unknown): v is ShareLink {
  if (typeof v !== 'object' || v === null) return false
  const s = v as Record<string, unknown>
  return (
    typeof s.id === 'string' &&
    typeof s.token === 'string' &&
    typeof s.resourceId === 'string' &&
    typeof s.resourceType === 'string' &&
    typeof s.createdAt === 'string'
  )
}

function isUserProfile(v: unknown): v is UserProfile {
  if (typeof v !== 'object' || v === null) return false
  const u = v as Record<string, unknown>
  return (
    typeof u.id === 'string' &&
    typeof u.email === 'string' &&
    typeof u.createdAt === 'string' &&
    (u.displayName === undefined || typeof u.displayName === 'string')
  )
}

function isApiError(v: unknown): v is ApiError {
  if (typeof v !== 'object' || v === null) return false
  const e = v as Record<string, unknown>
  return typeof e.error === 'string' && (e.code === undefined || typeof e.code === 'string')
}

// --- Tests ---

describe('Memory API Contracts', () => {
  it('Memory object satisfies contract', () => {
    const memory: Memory = {
      id: 'mem_123',
      userId: 'user_abc',
      title: 'Summer vacation 2024',
      content: 'We went to the beach and had a wonderful time',
      createdAt: new Date().toISOString(),
      emotion: 'joy',
    }
    assertShape(memory, isMemory, 'Memory')
    expect(isMemory(memory)).toBe(true)
  })

  it('Memory without optional emotion satisfies contract', () => {
    const memory: Memory = {
      id: 'mem_456',
      userId: 'user_abc',
      title: 'Work meeting',
      content: 'Discussed Q4 goals',
      createdAt: new Date().toISOString(),
    }
    expect(isMemory(memory)).toBe(true)
  })

  it('rejects Memory missing required fields', () => {
    const invalid = { id: 'mem_789', title: 'Missing userId' }
    expect(isMemory(invalid)).toBe(false)
  })

  it('rejects Memory with wrong field types', () => {
    const invalid = {
      id: 123, // should be string
      userId: 'user_abc',
      title: 'Test',
      content: 'Content',
      createdAt: new Date().toISOString(),
    }
    expect(isMemory(invalid)).toBe(false)
  })
})

describe('RenderJob API Contracts', () => {
  it('RenderJob object satisfies contract', () => {
    const job: RenderJob = {
      id: 'job_123',
      userId: 'user_abc',
      memoryIds: ['mem_1', 'mem_2', 'mem_3'],
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    expect(isRenderJob(job)).toBe(true)
  })

  it('accepts all valid status values', () => {
    const statuses: RenderJob['status'][] = ['pending', 'processing', 'completed', 'failed']
    statuses.forEach((status) => {
      const job: RenderJob = {
        id: `job_${status}`,
        userId: 'user_abc',
        memoryIds: ['mem_1'],
        status,
        createdAt: new Date().toISOString(),
      }
      expect(isRenderJob(job)).toBe(true)
    })
  })

  it('rejects invalid status value', () => {
    const invalid = {
      id: 'job_123',
      userId: 'user_abc',
      memoryIds: ['mem_1'],
      status: 'unknown',
      createdAt: new Date().toISOString(),
    }
    expect(isRenderJob(invalid)).toBe(false)
  })

  it('rejects RenderJob with non-array memoryIds', () => {
    const invalid = {
      id: 'job_123',
      userId: 'user_abc',
      memoryIds: 'mem_1',
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    expect(isRenderJob(invalid)).toBe(false)
  })
})

describe('ShareLink API Contracts', () => {
  it('ShareLink object satisfies contract', () => {
    const link: ShareLink = {
      id: 'share_123',
      token: 'abc123xyz',
      resourceId: 'job_456',
      resourceType: 'render',
      createdAt: new Date().toISOString(),
    }
    expect(isShareLink(link)).toBe(true)
  })
})

describe('UserProfile API Contracts', () => {
  it('UserProfile with optional fields satisfies contract', () => {
    const profile: UserProfile = {
      id: 'user_123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date().toISOString(),
    }
    expect(isUserProfile(profile)).toBe(true)
  })

  it('UserProfile without optional displayName satisfies contract', () => {
    const profile: UserProfile = {
      id: 'user_123',
      email: 'test@example.com',
      createdAt: new Date().toISOString(),
    }
    expect(isUserProfile(profile)).toBe(true)
  })
})

describe('ApiError Contract', () => {
  it('ApiError with message satisfies contract', () => {
    const err: ApiError = { error: 'Not found', code: 'NOT_FOUND' }
    expect(isApiError(err)).toBe(true)
  })

  it('ApiError without code satisfies contract', () => {
    const err: ApiError = { error: 'Internal server error' }
    expect(isApiError(err)).toBe(true)
  })
})

// --- Type definitions (should match packages/types/src/index.ts) ---

interface Memory {
  id: string
  userId: string
  title: string
  content: string
  createdAt: string
  emotion?: string
  mediaUrls?: string[]
  tags?: string[]
}

interface RenderJob {
  id: string
  userId: string
  memoryIds: string[]
  status: 'pending' | 'processing' | 'completed' | 'failed'
  createdAt: string
  completedAt?: string
  outputUrl?: string
  error?: string
}

interface ShareLink {
  id: string
  token: string
  resourceId: string
  resourceType: string
  createdAt: string
  expiresAt?: string
}

interface UserProfile {
  id: string
  email: string
  createdAt: string
  displayName?: string
  avatarUrl?: string
}

interface ApiError {
  error: string
  code?: string
}
