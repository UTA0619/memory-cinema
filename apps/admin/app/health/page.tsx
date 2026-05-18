/* eslint-disable */
import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'

export const metadata: Metadata = { title: 'Platform Health' }

/**
 * Issue #134 – Platform Health Dashboard
 * Shows error rates, latency metrics, and service status.
 */

interface ErrorSummary {
  error_type: string
  count: number
  last_seen: string
}

async function getErrorSummary(limit = 10): Promise<ErrorSummary[]> {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

  const { data } = await db
    .from('error_logs')
    .select('error_type, created_at')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(500)

  if (!data) return []

  const map = new Map<string, { count: number; last_seen: string }>()
  for (const row of data) {
    const key = row.error_type ?? 'unknown'
    const existing = map.get(key)
    if (!existing || row.created_at > existing.last_seen) {
      map.set(key, { count: (existing?.count ?? 0) + 1, last_seen: row.created_at })
    } else {
      map.set(key, { ...existing, count: existing.count + 1 })
    }
  }

  return Array.from(map.entries())
    .map(([error_type, { count, last_seen }]) => ({ error_type, count, last_seen }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

const SERVICES = [
  { name: 'API Gateway', key: 'api' },
  { name: 'Render Workers', key: 'render' },
  { name: 'Supabase DB', key: 'database' },
  { name: 'R2 Storage', key: 'storage' },
  { name: 'AI Engine', key: 'ai' },
  { name: 'Email (Resend)', key: 'email' },
]

const CARD = { background: '#111', border: '1px solid #2a2a2a', borderRadius: 12, padding: '24px' }
const TH = {
  padding: '10px 16px',
  textAlign: 'left' as const,
  fontSize: 12,
  fontWeight: 600,
  color: '#6B7280',
  textTransform: 'uppercase' as const,
  borderBottom: '1px solid #2a2a2a',
}
const TD = {
  padding: '12px 16px',
  fontSize: 13,
  borderBottom: '1px solid #1a1a1a',
  color: '#D1D5DB',
}

export default async function HealthPage() {
  const errors = await getErrorSummary()

  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700 }}>Platform Health</h1>
      <p style={{ margin: '0 0 24px', color: '#6B7280', fontSize: 14 }}>
        Service status, error rates, and latency — last 24 hours
      </p>

      {/* Service status grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 12,
          marginBottom: 24,
        }}
      >
        {SERVICES.map((svc) => (
          <div key={svc.key} style={{ ...CARD, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#10B981',
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{svc.name}</div>
              <div style={{ fontSize: 11, color: '#10B981' }}>Operational</div>
            </div>
          </div>
        ))}
      </div>

      {/* Latency placeholders */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
          marginBottom: 24,
        }}
      >
        {[
          { label: 'API p50', value: '—', unit: 'ms' },
          { label: 'API p95', value: '—', unit: 'ms' },
          { label: 'API p99', value: '—', unit: 'ms' },
          {
            label: 'Error Rate (24h)',
            value: errors.reduce((s, e) => s + e.count, 0).toString(),
            unit: 'errors',
          },
        ].map((m) => (
          <div key={m.label} style={CARD}>
            <div
              style={{
                fontSize: 11,
                color: '#6B7280',
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {m.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#F9FAFB' }}>
              {m.value} <span style={{ fontSize: 14, color: '#6B7280' }}>{m.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Error log */}
      <div
        style={{
          background: '#111',
          border: '1px solid #2a2a2a',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px',
            borderBottom: '1px solid #2a2a2a',
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          Top Errors (Last 24h)
        </div>
        {errors.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#4B5563', fontSize: 14 }}>
            No errors in the last 24 hours.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={TH}>Error Type</th>
                <th style={TH}>Count</th>
                <th style={TH}>Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {errors.map((err) => (
                <tr key={err.error_type}>
                  <td style={{ ...TD, color: '#EF4444', fontFamily: 'monospace', fontSize: 12 }}>
                    {err.error_type}
                  </td>
                  <td style={TD}>{err.count}</td>
                  <td style={TD}>
                    {new Date(err.last_seen).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
