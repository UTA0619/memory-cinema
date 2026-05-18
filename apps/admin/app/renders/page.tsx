/* eslint-disable */
import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'

export const metadata: Metadata = { title: 'Render Jobs' }

interface RenderJob {
  id: string
  user_id: string
  status: string
  style: string | null
  progress: number | null
  error_message: string | null
  started_at: string | null
  completed_at: string | null
  created_at: string
}

async function getRenderJobs(limit = 100): Promise<RenderJob[]> {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const { data, error } = await db
    .from('render_jobs')
    .select(
      'id, user_id, status, style, progress, error_message, started_at, completed_at, created_at',
    )
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data ?? []) as RenderJob[]
}

const STATUS_STYLE: Record<string, { label: string; color: string }> = {
  queued: { label: 'Queued', color: '#F59E0B' },
  processing: { label: 'Processing', color: '#06B6D4' },
  completed: { label: 'Completed', color: '#10B981' },
  failed: { label: 'Failed', color: '#EF4444' },
  cancelled: { label: 'Cancelled', color: '#6B7280' },
}

const TH = {
  padding: '10px 16px',
  textAlign: 'left' as const,
  fontSize: 12,
  fontWeight: 600,
  color: '#6B7280',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
  borderBottom: '1px solid #2a2a2a',
}
const TD = {
  padding: '12px 16px',
  fontSize: 13,
  borderBottom: '1px solid #1a1a1a',
  color: '#D1D5DB',
}

export default async function RendersPage() {
  const jobs = await getRenderJobs()

  const counts = jobs.reduce<Record<string, number>>((acc, job) => {
    acc[job.status] = (acc[job.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700 }}>Render Job Queue</h1>
      <p style={{ margin: '0 0 24px', color: '#6B7280', fontSize: 14 }}>
        Most recent {jobs.length} render jobs
      </p>

      {/* Status summary */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {Object.entries(STATUS_STYLE).map(([key, style]) => (
          <div
            key={key}
            style={{
              background: '#111',
              border: '1px solid #2a2a2a',
              borderRadius: 8,
              padding: '12px 20px',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: style.color,
                fontWeight: 600,
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {style.label}
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#F9FAFB' }}>
              {counts[key] ?? 0}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          background: '#111',
          border: '1px solid #2a2a2a',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={TH}>ID</th>
              <th style={TH}>Status</th>
              <th style={TH}>Style</th>
              <th style={TH}>Progress</th>
              <th style={TH}>Created</th>
              <th style={TH}>Duration</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => {
              const statusStyle = STATUS_STYLE[job.status] ?? {
                label: job.status,
                color: '#6B7280',
              }
              const duration =
                job.completed_at && job.started_at
                  ? Math.round(
                      (new Date(job.completed_at).getTime() - new Date(job.started_at).getTime()) /
                        1000,
                    )
                  : null

              return (
                <tr key={job.id}>
                  <td style={{ ...TD, fontFamily: 'monospace', fontSize: 11, color: '#4B5563' }}>
                    {job.id.slice(0, 8)}…
                  </td>
                  <td style={TD}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 600,
                        background: statusStyle.color + '22',
                        color: statusStyle.color,
                      }}
                    >
                      {statusStyle.label}
                    </span>
                  </td>
                  <td style={TD}>{job.style ?? '—'}</td>
                  <td style={TD}>
                    {job.status === 'processing' && job.progress != null ? (
                      `${job.progress}%`
                    ) : job.status === 'failed' ? (
                      <span style={{ color: '#EF4444', fontSize: 11 }}>
                        {job.error_message?.slice(0, 40) ?? 'Error'}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td style={TD}>
                    {new Date(job.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td style={TD}>{duration != null ? `${duration}s` : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
